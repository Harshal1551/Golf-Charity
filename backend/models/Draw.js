const mongoose = require("mongoose");

const drawSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  month: {
    type: String,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
  drawDate: {
    type: Date,
    required: true,
  },
  registrationEndDate: {
    type: Date,
    required: true,
  },
  numbers: {
    type: [Number],
    default: [],
    validate: {
      validator: function(v) {
        if (v.length === 0) return true;
        return v.length === 5 && v.every(num => num >= 1 && num <= 45);
      },
      message: "Draw must have 5 numbers between 1 and 45",
    },
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
    scores: [Number], // Store the scores used for this draw
  }],
  winners: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      matchCount: {
        type: Number,
        enum: [3, 4, 5],
      },
      prizeAmount: Number,
      verified: {
        type: Boolean,
        default: false,
      },
      paid: {
        type: Boolean,
        default: false,
      },
      verificationProof: {
        type: String,
        default: null,
      },
      verificationDate: Date,
      paidDate: Date,
    },
  ],
  prizePool: {
    total: Number,
    tier3: Number,
    tier4: Number,
    tier5: Number,
  },
  status: {
    type: String,
    enum: ["upcoming", "open", "closed", "simulated", "published", "completed"],
    default: "upcoming",
  },
  drawType: {
    type: String,
    enum: ["random", "algorithmic"],
    default: "random",
  },
  publishedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
drawSchema.index({ drawDate: 1, status: 1 });
drawSchema.index({ registrationEndDate: 1 });

module.exports = mongoose.model("Draw", drawSchema);