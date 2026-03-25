const cron = require("node-cron");
const User = require("../models/User");

// Run every hour to check for expired subscriptions
const startExpiryChecker = () => {
  cron.schedule("0 * * * *", async () => {
    try {
      console.log("Checking for expired subscriptions...");
      const expiredCount = await User.expireExpiredSubscriptions();
      if (expiredCount > 0) {
        console.log(`✅ Expired ${expiredCount} subscriptions`);
      }
    } catch (error) {
      console.error("Error checking expired subscriptions:", error);
    }
  });
  
  console.log("✅ Subscription expiry checker started (runs every hour)");
};

module.exports = { startExpiryChecker };