const User = require("../models/User");
const bcrypt = require("bcryptjs");

const createAdminIfNotExists = async () => {
  try {
    // Check if any admin exists
    const adminExists = await User.findOne({ isAdmin: true });
    
    if (!adminExists) {
      
      // Create default admin user
      const hashedPassword = await bcrypt.hash("Admin@123", 10);
      
      const adminUser = await User.create({
        name: "Administrator",
        email: "admin@impactgolf.com",
        password: hashedPassword,
        isAdmin: true,
        subscription: "active",
        subscriptionType: "yearly",
        subscriptionStartDate: new Date(),
        subscriptionEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        paymentStatus: "completed",
        charityPercentage: 10,
      });
      
     
    } else {
      console.log(`✅ Admin user already exists: ${adminExists.email}`);
    }
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
  }
};

module.exports = createAdminIfNotExists;