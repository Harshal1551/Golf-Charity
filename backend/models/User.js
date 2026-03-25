const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },

  subscription: {
    type: String,
    enum: ["active", "inactive", "cancelled", "expired", "pending"],
    default: "inactive",
  },

  subscriptionType: {
    type: String,
    enum: ["monthly", "yearly", null],
    default: null,
  },

  subscriptionStartDate: {
    type: Date,
    default: null,
  },

  subscriptionEndDate: {
    type: Date,
    default: null,
  },

  // For payment simulation (in production, use Stripe)
  paymentStatus: {
    type: String,
    enum: ["pending", "completed", "failed", "refunded"],
    default: null,
  },

  paymentMethod: {
    type: String,
    enum: ["card", "paypal", null],
    default: null,
  },

  lastPaymentDate: {
    type: Date,
    default: null,
  },

  charity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Charity",
    default: null,
  },

  charityPercentage: {
    type: Number,
    default: 10,
    min: 10,
    max: 100,
  },

  independentDonation: {
    type: Boolean,
    default: false,
  },

  scores: [
    {
      value: {
        type: Number,
        min: 1,
        max: 45,
      },
      date: {
        type: Date,
        default: Date.now,
      },
    },
  ],

  winnings: {
    type: Number,
    default: 0,
  },

  totalWinnings: {
    type: Number,
    default: 0,
  },

  drawsEntered: [
    {
      drawId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Draw",
      },
      date: {
        type: Date,
        default: Date.now,
      },
    },
  ],

  isAdmin: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Method to check if subscription is active
userSchema.methods.isSubscriptionActive = function() {
  if (this.subscription !== "active") return false;
  if (!this.subscriptionEndDate) return false;
  const now = new Date();
  return now < this.subscriptionEndDate;
};

// Method to auto-expire subscriptions
userSchema.methods.checkAndExpireSubscription = async function() {
  const now = new Date();
  if (this.subscription === "active" && this.subscriptionEndDate && now >= this.subscriptionEndDate) {
    this.subscription = "expired";
    await this.save();
    return true;
  }
  return false;
};

// Method to get latest 5 scores
userSchema.methods.getLatestScores = function() {
  return this.scores.slice(0, 5);
};

// Static method to auto-expire all expired subscriptions
userSchema.statics.expireExpiredSubscriptions = async function() {
  const now = new Date();
  const result = await this.updateMany(
    {
      subscription: "active",
      subscriptionEndDate: { $lt: now }
    },
    {
      subscription: "expired"
    }
  );
  return result.modifiedCount;
};

module.exports = mongoose.model("User", userSchema);