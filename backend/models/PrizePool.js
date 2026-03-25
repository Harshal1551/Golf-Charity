const mongoose = require("mongoose");

const prizePoolSchema = new mongoose.Schema({
  month: {
    type: String,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  tier5Amount: {
    type: Number,
    required: true,
  },
  tier4Amount: {
    type: Number,
    required: true,
  },
  tier3Amount: {
    type: Number,
    required: true,
  },
  rolloverAmount: {
    type: Number,
    default: 0,
  },
  jackpotAmount: {
    type: Number,
    default: 0,
  },
  activeSubscribers: {
    type: Number,
    required: true,
  },
  charityContributions: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("PrizePool", prizePoolSchema);