const express = require("express");
const router = express.Router();
const Charity = require("../models/Charity");
const protect = require("../middleware/authMiddleware");

// GET all charities
router.get("/", async (req, res) => {
  try {
    const charities = await Charity.find().sort({ isFeatured: -1, createdAt: -1 });
    res.json(charities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET featured charities
router.get("/featured", async (req, res) => {
  try {
    const charities = await Charity.find({ isFeatured: true }).limit(3);
    res.json(charities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single charity
router.get("/:id", async (req, res) => {
  try {
    const charity = await Charity.findById(req.params.id);
    if (!charity) {
      return res.status(404).json({ msg: "Charity not found" });
    }
    res.json(charity);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE charity (admin only)
router.post("/", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const charity = await Charity.create(req.body);
    res.json(charity);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE charity (admin only)
router.put("/:id", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const charity = await Charity.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!charity) {
      return res.status(404).json({ msg: "Charity not found" });
    }
    
    res.json(charity);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE charity (admin only)
router.delete("/:id", protect, async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    
    const charity = await Charity.findByIdAndDelete(req.params.id);
    
    if (!charity) {
      return res.status(404).json({ msg: "Charity not found" });
    }
    
    res.json({ msg: "Charity deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;