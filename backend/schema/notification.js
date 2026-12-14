const mongoose = require("mongoose")

const notify = new mongoose.Schema({

    user: {
         type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    title:{
        type:String,
        default:null
    },
    body: {
        type: String,
        default: null
    },
    isRead:{
        type:Boolean,
        default:false
    }

},{timestamps:true})

const Notification = mongoose.model("Notification", notify)

module.exports = Notification