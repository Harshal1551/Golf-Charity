const express = require("express");
const router = express.Router();
const Draw = require("../models/Draw");
const User = require("../models/User");
const PrizePool = require("../models/PrizePool");
const { DrawService } = require("../services/drawService");
const protect = require("../middleware/authMiddleware");

// Create a new draw (admin only)
router.post("/create", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const { name, drawDate, registrationEndDate, drawType } = req.body;
    
    if (!name) {
      return res.status(400).json({ msg: "Draw name is required" });
    }
    if (!drawDate) {
      return res.status(400).json({ msg: "Draw date is required" });
    }
    if (!registrationEndDate) {
      return res.status(400).json({ msg: "Registration end date is required" });
    }
    
    const parsedDrawDate = new Date(drawDate);
    const parsedRegistrationEndDate = new Date(registrationEndDate);
    
    if (isNaN(parsedDrawDate.getTime())) {
      return res.status(400).json({ msg: "Invalid draw date format" });
    }
    if (isNaN(parsedRegistrationEndDate.getTime())) {
      return res.status(400).json({ msg: "Invalid registration end date format" });
    }
    
    if (parsedRegistrationEndDate >= parsedDrawDate) {
      return res.status(400).json({ msg: "Registration end date must be before draw date" });
    }
    
    const draw = new Draw({
      name,
      month: parsedDrawDate.toLocaleString('default', { month: 'long' }),
      year: parsedDrawDate.getFullYear(),
      drawDate: parsedDrawDate,
      registrationEndDate: parsedRegistrationEndDate,
      drawType: drawType || "random",
      status: "upcoming",
      numbers: [],
      participants: [],
      winners: [],
      prizePool: {
        total: 0,
        tier3: 0,
        tier4: 0,
        tier5: 0,
      },
    });
    
    await draw.save();
    
    res.json({ success: true, draw });
  } catch (err) {
    console.error("Error creating draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get all draws
router.get("/", async (req, res) => {
  try {
    const draws = await Draw.find()
      .sort({ drawDate: -1 })
      .populate("winners.userId", "name email");
    res.json(draws);
  } catch (err) {
    console.error("Error fetching draws:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get upcoming draws
router.get("/upcoming", async (req, res) => {
  try {
    const draws = await Draw.find({
      status: { $in: ["upcoming", "open"] },
      drawDate: { $gt: new Date() }
    }).sort({ drawDate: 1 });
    res.json(draws);
  } catch (err) {
    console.error("Error fetching upcoming draws:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get latest draw
router.get("/latest", async (req, res) => {
  try {
    const draw = await Draw.findOne({ status: "published" })
      .sort({ drawDate: -1 })
      .populate("winners.userId", "name email");
    res.json(draw);
  } catch (err) {
    console.error("Error fetching latest draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get single draw
router.get("/:id", async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id)
      .populate("winners.userId", "name email")
      .populate("participants.userId", "name email");
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    res.json(draw);
  } catch (err) {
    console.error("Error fetching draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Open draw for registrations (admin only)
router.post("/:id/open", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const draw = await Draw.findById(req.params.id);
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    draw.status = "open";
    await draw.save();
    
    res.json({ success: true, draw });
  } catch (err) {
    console.error("Error opening draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Execute draw simulation (admin only)
router.post("/:id/simulate", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const draw = await Draw.findById(req.params.id);
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    if (draw.status !== "closed") {
      return res.status(400).json({ msg: "Draw must be closed before simulation" });
    }
    
    const executedDraw = await DrawService.executeDraw(draw._id);
    
    res.json({ success: true, draw: executedDraw });
  } catch (err) {
    console.error("Error simulating draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Publish draw results (admin only)
router.post("/:id/publish", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const draw = await Draw.findById(req.params.id);
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    if (draw.status !== "simulated") {
      return res.status(400).json({ msg: "Draw must be simulated before publishing" });
    }
    
    draw.status = "published";
    draw.publishedAt = new Date();
    await draw.save();
    
    for (const winner of draw.winners) {
      await User.findByIdAndUpdate(winner.userId, {
        $push: {
          drawsEntered: {
            drawId: draw._id,
            date: new Date(),
          },
        },
        $inc: {
          winnings: winner.prizeAmount,
          totalWinnings: winner.prizeAmount,
        },
      });
    }
    
    res.json({ success: true, draw });
  } catch (err) {
    console.error("Error publishing draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update draw settings (admin only)
router.put("/:id", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const draw = await Draw.findById(req.params.id);
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    if (draw.status !== "upcoming") {
      return res.status(400).json({ msg: "Only upcoming draws can be edited" });
    }
    
    const { name, drawDate, registrationEndDate, drawType } = req.body;
    
    if (name) draw.name = name;
    if (drawDate) {
      draw.drawDate = new Date(drawDate);
      draw.month = new Date(drawDate).toLocaleString('default', { month: 'long' });
      draw.year = new Date(drawDate).getFullYear();
    }
    if (registrationEndDate) draw.registrationEndDate = new Date(registrationEndDate);
    if (drawType) draw.drawType = drawType;
    
    await draw.save();
    
    res.json({ success: true, draw });
  } catch (err) {
    console.error("Error updating draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Delete draw (admin only)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const draw = await Draw.findById(req.params.id);
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    await draw.deleteOne();
    
    res.json({ success: true, msg: "Draw deleted" });
  } catch (err) {
    console.error("Error deleting draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Verify winner (admin only)
router.put("/verify/:drawId/:userId", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const { proofUrl } = req.body;
    const draw = await Draw.findById(req.params.drawId);
    
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    const winner = draw.winners.find(
      w => w.userId && w.userId.toString() === req.params.userId
    );
    
    if (!winner) {
      return res.status(404).json({ msg: "Winner not found" });
    }
    
    winner.verified = true;
    winner.verificationProof = proofUrl;
    winner.verificationDate = new Date();
    
    await draw.save();
    
    res.json({ success: true, winner });
  } catch (err) {
    console.error("Error verifying winner:", err);
    res.status(500).json({ error: err.message });
  }
});

// Mark payout (admin only)
router.put("/payout/:drawId/:userId", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const draw = await Draw.findById(req.params.drawId);
    
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    const winner = draw.winners.find(
      w => w.userId && w.userId.toString() === req.params.userId
    );
    
    if (!winner) {
      return res.status(404).json({ msg: "Winner not found" });
    }
    
    winner.paid = true;
    winner.paidDate = new Date();
    
    await draw.save();
    
    res.json({ success: true, winner });
  } catch (err) {
    console.error("Error marking payout:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get draw statistics overview (admin only)
router.get("/stats/overview", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const totalDraws = await Draw.countDocuments();
    const upcomingDraws = await Draw.countDocuments({ 
      status: "upcoming", 
      drawDate: { $gt: new Date() } 
    });
    const openDraws = await Draw.countDocuments({ status: "open" });
    const completedDraws = await Draw.countDocuments({ status: "published" });
    
    const totalWinners = await Draw.aggregate([
      { $unwind: "$winners" },
      { $count: "total" }
    ]);
    
    res.json({
      totalDraws,
      upcomingDraws,
      openDraws,
      completedDraws,
      totalWinners: totalWinners[0]?.total || 0,
    });
  } catch (err) {
    console.error("Error fetching stats overview:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get reports and statistics (admin only)
router.get("/reports/stats", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const totalUsers = await User.countDocuments();
    const activeSubscribers = await User.countDocuments({ 
      subscription: "active",
      subscriptionEndDate: { $gt: new Date() }
    });
    
    const prizePoolStats = await Draw.aggregate([
      { $match: { status: "published" } },
      { $group: {
        _id: null,
        totalPrizePool: { $sum: "$prizePool.total" },
        totalCharity: { $sum: { $multiply: ["$prizePool.total", 0.10] } }
      }}
    ]);
    
    const drawStats = await Draw.aggregate([
      { $match: { status: "published" } },
      { $unwind: "$winners" },
      { $group: {
        _id: "$winners.matchCount",
        count: { $sum: 1 },
        totalPrize: { $sum: "$winners.prizeAmount" }
      }},
      { $sort: { _id: -1 } }
    ]);
    
    res.json({
      totalUsers,
      activeSubscribers,
      totalPrizePool: prizePoolStats[0]?.totalPrizePool || 0,
      totalCharityContributions: prizePoolStats[0]?.totalCharity || 0,
      drawStats: drawStats.map(stat => ({
        _id: stat._id,
        count: stat.count,
        totalPrize: stat.totalPrize
      }))
    });
  } catch (err) {
    console.error("Error fetching reports stats:", err);
    res.status(500).json({ error: err.message });
  }
});

// Run a one-time draw (legacy - for quick testing)
router.post("/run", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const { type = "random" } = req.body;
    const now = new Date();
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();
    
    const draw = new Draw({
      name: `${month} ${year} Draw`,
      month,
      year,
      drawDate: now,
      registrationEndDate: now,
      drawType: type,
      status: "closed",
      participants: [],
    });
    
    await draw.save();
    
    const executedDraw = await DrawService.executeDraw(draw._id);
    
    res.json({ 
      success: true, 
      draw: executedDraw,
      message: "Draw simulation completed. Please publish if you want to make it official."
    });
  } catch (err) {
    console.error("Error running draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Register for a draw (user)
router.post("/:id/register", protect, async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id);
    
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    if (draw.status !== "open") {
      return res.status(400).json({ msg: "Draw is not open for registration" });
    }
    
    const now = new Date();
    const regEnd = new Date(draw.registrationEndDate);
    if (now > regEnd) {
      return res.status(400).json({ msg: "Registration period has ended" });
    }
    
    if (!draw.participants) {
      draw.participants = [];
    }
    
    const alreadyRegistered = draw.participants.some(p => {
      if (!p.userId) return false;
      return p.userId.toString() === req.user._id.toString();
    });
    
    if (alreadyRegistered) {
      return res.status(400).json({ msg: "You are already registered for this draw" });
    }
    
    const user = await User.findById(req.user._id);
    if (!user.isSubscriptionActive()) {
      return res.status(400).json({ msg: "Active subscription required to participate in draws" });
    }
    
    if (!user.scores || user.scores.length < 5) {
      return res.status(400).json({ 
        msg: "You need at least 5 scores to participate. Please add more scores." 
      });
    }
    
    const userScores = user.scores.slice(0, 5).map(s => s.value);
    
    draw.participants.push({
      userId: req.user._id,
      registeredAt: new Date(),
      scores: userScores,
    });
    
    await draw.save();
    
    res.json({ 
      success: true, 
      message: "Successfully registered for the draw!",
      draw: {
        id: draw._id,
        name: draw.name,
        drawDate: draw.drawDate,
      }
    });
  } catch (err) {
    console.error("Error registering for draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Unregister from a draw (user)
router.post("/:id/unregister", protect, async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id);
    
    if (!draw) {
      return res.status(404).json({ msg: "Draw not found" });
    }
    
    if (draw.status !== "open") {
      return res.status(400).json({ msg: "Cannot unregister after registration period has ended" });
    }
    
    if (!draw.participants) {
      draw.participants = [];
    }
    
    draw.participants = draw.participants.filter(p => {
      if (!p.userId) return true;
      return p.userId.toString() !== req.user._id.toString();
    });
    
    await draw.save();
    
    res.json({ 
      success: true, 
      message: "Successfully unregistered from the draw" 
    });
  } catch (err) {
    console.error("Error unregistering from draw:", err);
    res.status(500).json({ error: err.message });
  }
});

// Check if user is registered for a draw
router.get("/:id/registered", protect, async (req, res) => {
  try {
    // Make sure we have a valid draw ID
    if (!req.params.id || req.params.id === "user") {
      return res.json({ isRegistered: false, participantCount: 0 });
    }
    
    const draw = await Draw.findById(req.params.id);
    
    if (!draw) {
      return res.json({ isRegistered: false, participantCount: 0 });
    }
    
    const isRegistered = draw.participants && draw.participants.some(p => {
      if (!p.userId) return false;
      return p.userId.toString() === req.user._id.toString();
    });
    
    res.json({ 
      isRegistered: isRegistered || false,
      participantCount: draw.participants?.length || 0
    });
  } catch (err) {
    console.error("Error checking registration:", err);
    res.json({ isRegistered: false, participantCount: 0 });
  }
});

// Get all draws user is registered for
router.get("/user/registered", protect, async (req, res) => {
  try {
    console.log("Fetching registered draws for user:", req.user._id);
    
    const allDraws = await Draw.find({})
      .sort({ drawDate: -1 })
      .select("name drawDate registrationEndDate status drawType participants winners");
    
    const registeredDraws = allDraws.filter(draw => {
      if (!draw.participants || draw.participants.length === 0) {
        return false;
      }
      return draw.participants.some(participant => {
        if (!participant.userId) return false;
        return participant.userId.toString() === req.user._id.toString();
      });
    });
    
    console.log(`Found ${registeredDraws.length} registered draws for user`);
    
    const formattedDraws = registeredDraws.map(draw => ({
      _id: draw._id,
      name: draw.name,
      drawDate: draw.drawDate,
      registrationEndDate: draw.registrationEndDate,
      status: draw.status,
      drawType: draw.drawType,
      participants: draw.participants || [],
      winners: draw.winners || []
    }));
    
    res.json(formattedDraws);
  } catch (err) {
    console.error("Error in /user/registered:", err);
    res.json([]);
  }
});

module.exports = router;