const mongoose = require("mongoose")

const tempSchema = new mongoose.Schema({

    type:{
      type: String,
        default: null 
     },
   upi_no:{
      type: String,
        default: null 
     },
    amount: {
        type: Number,
        required: true
    },
    front: {
        type: String,
        default: null
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    txn_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction"
    },
    status: {
        type: String,
        default: "pending"
    },
    closing_balance: {
        type: Number,
        default: null
    },
    Req_type:{
        type:String,
        default: null
    },
    battleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Game"
    }

},{
    timestamps:true,
    toJSON: {
        virtuals: true,
      },
      toObject: {
        virtuals: true,
      },
})

// tempSchema.virtual("temps", {
//     ref: "Temp",
//     localField: "_id",
//     foreignField: "User_id",
//   });

const Temp = mongoose.model("Temp", tempSchema)

module.exports = Temp