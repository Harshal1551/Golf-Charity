const mongoose = require("mongoose");

const charitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  shortDescription: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    default: "/placeholder-charity.jpg",
  },
  coverImage: {
    type: String,
    default: "/placeholder-cover.jpg",
  },
  website: {
    type: String,
    default: null,
  },
  email: {
    type: String,
    default: null,
  },
  phone: {
    type: String,
    default: null,
  },
  location: {
    type: String,
    default: null,
  },
  category: {
    type: String,
    enum: ["environment", "education", "health", "poverty", "animals", "other"],
    default: "other",
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  totalRaised: {
    type: Number,
    default: 0,
  },
  events: [
    {
      title: String,
      description: String,
      date: Date,
      location: String,
      image: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Charity", charitySchema);