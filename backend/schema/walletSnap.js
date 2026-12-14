const mongoose = require("mongoose");

const walletSnapshotSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  totalWalletBalance: {
    type: Number,
    required: true
  },
  totalReferralWalletBalance: {
    type: Number,
    required: true
  },
  totalWithdrawl: {
    type: Number,
    required: true,
    default: 0
  },
  totalDeposit: {
    type: Number,
    required: true,
    default: 0
  },
  totalReferralEarning: {
    type: Number,
    required: true,
    default: 0
  },
  totalBonus: {
    type: Number,
    required: true,
    default: 0
  },
  totalPenalty: {
    type: Number,
    required: true,
    default: 0
  },
  wonAmount: {
    type: Number,
    required: true,
    default: 0
  },
  loseAmount: {
    type: Number,
    required: true,
    default: 0
  },
  hold_balance: {
    type: Number,
    required: true,
    default: 0
  },
  withdraw_holdbalance: {
    type: Number,
    required: true,
    default: 0
  },
  totalAdminEarning:{
     type: Number,
    required: true,
    default: 0 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("WalletSnapshot", walletSnapshotSchema);
