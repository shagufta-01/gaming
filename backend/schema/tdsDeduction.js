const mongoose = require("mongoose")

const TdsEarning = new mongoose.Schema({
   
    Earned_Form: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    Ammount: {
        type: Number,
        required: true
    },
    deduction: {
        type: Number,
        required: true
    },
    redeemId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "transaction"
    },
    type:{
        type:String,
        required:true
    }
}, { timestamps: true })

const TdsEarn = mongoose.model("TdsEarning", TdsEarning)
module.exports = TdsEarn