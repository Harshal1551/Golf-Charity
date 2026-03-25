const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const PaymentService = require("../services/paymentService");
const protect = require("../middleware/authMiddleware");

// Create subscription (with payment)
router.post("/create-subscription", protect, async (req, res) => {
  try {
    const { type } = req.body; // monthly or yearly
    
    if (!type || !["monthly", "yearly"].includes(type)) {
      return res.status(400).json({ msg: "Invalid subscription type" });
    }

    const user = await User.findById(req.user._id);
    
    // Check if already has active subscription
    if (user.isSubscriptionActive()) {
      return res.status(400).json({ 
        msg: "You already have an active subscription. Please cancel it first." 
      });
    }

    const amount = PaymentService.getSubscriptionPrice(type);
    
    // Simulate payment processing
    const paymentResult = await PaymentService.processPayment(user._id, amount, type);
    
    if (!paymentResult.success) {
      return res.status(400).json({ 
        msg: paymentResult.error,
        paymentFailed: true 
      });
    }

    // Calculate dates
    const startDate = new Date();
    const durationDays = PaymentService.getSubscriptionDuration(type);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    // Update user subscription
    user.subscription = "active";
    user.subscriptionType = type;
    user.subscriptionStartDate = startDate;
    user.subscriptionEndDate = endDate;
    user.paymentStatus = "completed";
    user.lastPaymentDate = new Date();

    await user.save();

    // Create transaction record
    await Transaction.create({
      user: user._id,
      type: "subscription",
      amount: amount,
      status: "completed",
      description: `${type} subscription payment`,
      metadata: {
        transactionId: paymentResult.transactionId,
        subscriptionType: type,
        startDate: startDate,
        endDate: endDate,
      }
    });

    res.json({ 
      success: true, 
      message: "Subscription activated successfully!",
      subscription: {
        status: user.subscription,
        type: user.subscriptionType,
        startDate: user.subscriptionStartDate,
        endDate: user.subscriptionEndDate,
        daysRemaining: Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24)),
      }
    });
  } catch (err) {
    console.error("Subscription error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Cancel subscription
router.post("/cancel-subscription", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.isSubscriptionActive()) {
      return res.status(400).json({ msg: "No active subscription to cancel" });
    }
    
    user.subscription = "cancelled";
    await user.save();

    await Transaction.create({
      user: user._id,
      type: "refund",
      amount: 0,
      status: "completed",
      description: "Subscription cancelled",
    });

    res.json({ 
      success: true, 
      msg: "Subscription cancelled. You will have access until the end of your billing period." 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check subscription status
router.get("/subscription-status", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Auto-check and expire if needed
    await user.checkAndExpireSubscription();
    
    const isActive = user.isSubscriptionActive();
    
    res.json({
      status: user.subscription,
      type: user.subscriptionType,
      isActive: isActive,
      startDate: user.subscriptionStartDate,
      endDate: user.subscriptionEndDate,
      daysRemaining: isActive && user.subscriptionEndDate 
        ? Math.ceil((user.subscriptionEndDate - new Date()) / (1000 * 60 * 60 * 24))
        : 0,
      paymentStatus: user.paymentStatus,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Simulate manual payment (for testing)
router.post("/simulate-payment/:userId", protect, async (req, res) => {
  try {
    // Only admin can do this
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const { type } = req.body;
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    
    const amount = PaymentService.getSubscriptionPrice(type);
    const durationDays = PaymentService.getSubscriptionDuration(type);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);
    
    user.subscription = "active";
    user.subscriptionType = type;
    user.subscriptionStartDate = startDate;
    user.subscriptionEndDate = endDate;
    user.paymentStatus = "completed";
    user.lastPaymentDate = new Date();
    
    await user.save();
    
    res.json({ 
      success: true, 
      message: "Payment simulated successfully",
      user: {
        name: user.name,
        subscription: user.subscription,
        endDate: user.subscriptionEndDate,
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auto-expire expired subscriptions (cron job)
router.post("/auto-expire", protect, async (req, res) => {
  try {
    // Only admin can trigger this
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const expiredCount = await User.expireExpiredSubscriptions();
    
    res.json({ 
      success: true, 
      expiredCount,
      message: `${expiredCount} subscriptions expired`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all users (admin)
router.get("/all", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const users = await User.find()
      .populate("charity")
      .select("-password")
      .sort({ createdAt: -1 });
    
    // Auto-check and update expired subscriptions for all users
    await User.expireExpiredSubscriptions();
    
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user (admin)
router.put("/:userId", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      req.body,
      { new: true }
    ).select("-password");
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user dashboard data
router.get("/dashboard", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("charity")
      .populate("drawsEntered.drawId");
    
    // Check and expire subscription if needed
    const wasExpired = await user.checkAndExpireSubscription();
    
    const dashboardData = {
      user: {
        name: user.name,
        email: user.email,
      },
      subscription: {
        status: user.subscription,
        type: user.subscriptionType,
        startDate: user.subscriptionStartDate,
        endDate: user.subscriptionEndDate,
        isActive: user.isSubscriptionActive(),
        daysRemaining: user.isSubscriptionActive() && user.subscriptionEndDate
          ? Math.ceil((user.subscriptionEndDate - new Date()) / (1000 * 60 * 60 * 24))
          : 0,
      },
      scores: user.scores.slice(0, 5),
      charity: user.charity,
      charityPercentage: user.charityPercentage,
      winnings: user.winnings,
      totalWinnings: user.totalWinnings,
      drawsEntered: user.drawsEntered,
      wasJustExpired: wasExpired,
    };
    
    res.json(dashboardData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Select charity
router.post("/select-charity", protect, async (req, res) => {
  try {
    const { charityId, percentage } = req.body;
    
    const user = await User.findById(req.user._id);
    
    user.charity = charityId;
    if (percentage && percentage >= 10 && percentage <= 100) {
      user.charityPercentage = percentage;
    }
    
    await user.save();
    
    res.json({ 
      success: true, 
      charity: user.charity,
      percentage: user.charityPercentage,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update charity percentage
router.put("/charity-percentage", protect, async (req, res) => {
  try {
    const { percentage } = req.body;
    
    if (percentage < 10 || percentage > 100) {
      return res.status(400).json({ msg: "Percentage must be between 10 and 100" });
    }
    
    const user = await User.findById(req.user._id);
    user.charityPercentage = percentage;
    await user.save();
    
    res.json({ success: true, percentage });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;