// models/LoginAttempt.js
const mongoose = require("mongoose");

const loginAttemptSchema = new mongoose.Schema({
  ip: { type: String, index: true },
  phone: String,
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300 // 🔥 1 minute me auto delete
  }
});

module.exports = mongoose.model("LoginAttempt", loginAttemptSchema);
