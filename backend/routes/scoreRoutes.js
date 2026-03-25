const express = require("express");
const router = express.Router();
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

// ADD SCORE
router.post("/", protect, async (req, res) => {
  try {
    const { value, date } = req.body;
    
    if (!value || value < 1 || value > 45) {
      return res.status(400).json({ msg: "Score must be between 1 and 45" });
    }
    
    const user = await User.findById(req.user._id);
    
    // Add new score at the beginning
    user.scores.unshift({
      value: parseInt(value),
      date: date ? new Date(date) : new Date(),
    });
    
    // Keep only last 5 scores
    if (user.scores.length > 5) {
      user.scores = user.scores.slice(0, 5);
    }
    
    await user.save();
    
    // Return scores in reverse chronological order
    res.json(user.scores);
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET SCORES
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.scores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE SCORE
router.put("/:scoreIndex", protect, async (req, res) => {
  try {
    const { value, date } = req.body;
    const { scoreIndex } = req.params;
    
    if (!value || value < 1 || value > 45) {
      return res.status(400).json({ msg: "Score must be between 1 and 45" });
    }
    
    const user = await User.findById(req.user._id);
    
    if (scoreIndex >= user.scores.length) {
      return res.status(404).json({ msg: "Score not found" });
    }
    
    user.scores[scoreIndex] = {
      value: parseInt(value),
      date: date ? new Date(date) : user.scores[scoreIndex].date,
    };
    
    await user.save();
    res.json(user.scores);
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE SCORE
router.delete("/:scoreIndex", protect, async (req, res) => {
  try {
    const { scoreIndex } = req.params;
    const user = await User.findById(req.user._id);
    
    if (scoreIndex >= user.scores.length) {
      return res.status(404).json({ msg: "Score not found" });
    }
    
    user.scores.splice(scoreIndex, 1);
    await user.save();
    
    res.json(user.scores);
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;