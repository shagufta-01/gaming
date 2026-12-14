const mongoose = require("mongoose");

const loginAttemptSchema = new mongoose.Schema({
  phone: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 60 }, // Auto delete after 60 sec
});

module.exports = mongoose.model("LoginAttempt", loginAttemptSchema);
