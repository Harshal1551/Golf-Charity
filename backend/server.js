const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const seedCharitiesIfEmpty = require("./utils/seedData");
const createAdminIfNotExists = require("./utils/createAdmin");
const { startExpiryChecker } = require("./services/cronService");
const { startDrawScheduler } = require("./services/drawService");

dotenv.config();

// Connect to database
connectDB();

// Seed charities if database is empty
seedCharitiesIfEmpty();

// Create admin user if none exists
createAdminIfNotExists();

// Start subscription expiry checker
startExpiryChecker();

// Start draw scheduler
startDrawScheduler();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API Running");
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/scores", require("./routes/scoreRoutes"));
app.use("/api/charity", require("./routes/charityRoutes"));
app.use("/api/draw", require("./routes/drawRoutes"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API URL: http://localhost:${PORT}`);
});