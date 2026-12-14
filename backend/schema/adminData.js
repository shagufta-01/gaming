const mongoose = require("mongoose")
        
const adminDataSchema = new mongoose.Schema({
    totalgames: {
        type: Number,
        default: 0
    },
    games_success: {
        type: Number,
        default: 0
    },
    games_cancel: {
        type: Number,
        default: 0
    },
    games_total_amount: {
        type: Number,
        default: 0
    },
    admin_commision: {
        type: Number,
        default: 0
    },
     refer_commision: {
        type: Number,
        default: 0
    },
    totalUser: {
        type: Number,
        default: 0
    },
    referralreedem: {
        type: Number,
        default: 0
    },
    totaldeposit: {
        type: Number,
        default: 0
    },
    totaldepositamount: {
        type: Number,
        default:0,
    },
    totalEmergWithdraw: {
        type: Number,
        default: 0
    },
    totalEmergamount: {
        type: Number,
        default:0,
    },
    totalwithdraw: {
        type: Number,
        default: 0
    },
    totalwithdrawamount: {
        type: Number,
        default:0,
    },
    totalbonus: {
        type: Number,
        default: 0
    },
    totalbonusAmount: {
        type: Number,
        default:0,
    },
    totalpenelty: {
        type: Number,
        default: 0
    },
    totalpeneltyAmount: {
        type: Number,
        default:0,
    },
    settledAmount: {
        type: Number,
        default:0,
    },
    pending_games: {
        type: Number,
        default:0,
    },
    pendingWithdraw: {
        type: Number,
        default:0,
    },
     withdrawalRequest: {
        type: Number,
        default:0,
    },
    totalWalletBallance: {
        type: Number,
        default:0,
    },
    todayWalletBallance: {
        type: Number,
        default:0,
    },
    lock: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        required: true,
        default: () => {
            let currentDate = new Date();
            // Adjust for your timezone if necessary
            let newDate = new Date(currentDate.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
            return newDate;
        }
     },
    updatedAt: {
        type: Date,
        required: true,
        default: () => {
            let currentDate = new Date();
            // Adjust for your timezone if necessary
            let newDate = new Date(currentDate.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
            return newDate;
        }
     }
}, { timestamps: false })

const tdata = mongoose.model("AdminData", adminDataSchema)
module.exports = tdata