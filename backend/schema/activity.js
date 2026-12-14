const mongoose = require("mongoose")

let currentDate = new Date();
        let newDate = new Date(currentDate.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
        let formattedDate = newDate.toISOString();
        
const activitySchema = new mongoose.Schema({
  
    order_id: {
        type: String,
         default:null
    },
    User_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    amount: {
        type: Number,
        default:0
    },
   
    Req_type: {
        type: String,
        default:null
    },
    txn_msg:{
          type:String,
        default:null
    },
    ip:{
        type:String,
        default:null
    },
    ip:{
        type:String,
        default:null
    },
    actionBy:{
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    createdAt: {
        type: Date,
        required: true,
        default: formattedDate
     },
    updatedAt: {
        type: Date,
        required: true,
        default: formattedDate
     }
}, { timestamps: false })

const Transaction = mongoose.model("activity", activitySchema)
module.exports = Transaction