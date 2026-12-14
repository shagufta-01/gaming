const mongoose = require("mongoose")

const aadharSchema = new mongoose.Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    Name: {
        type: String,
        required: true
    },
    // DOB: {
    //     type: String,
    //     required: true
    // },
    Gender: {
        type: String,
        default: null
    },
    Number: {
        type: Number
    },
    Address: {
        type: String,
        default: null
    },
    front: {
        type: String,
        required: true
    },
    back: {
        type: String
    },
    verified: {
        type: String,
        default: "unverified"
    },
    kyctype: {
        type: String,
        default: "auto"
    },
    action_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null, //Added By team
      },
      

}, {
    timestamps: true
})


// Index on the `verified` field for faster queries
aadharSchema.index({ verified: 1 });

const AadharCard = mongoose.model("AadharCard", aadharSchema)
module.exports = AadharCard