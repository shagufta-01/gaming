const mongoose = require("mongoose")

const pancardSchema = new mongoose.Schema({
    User: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    Name: {
        type: String,
        required: true
    },
    FatherName: {
        type: String,
        // required: true
    },
    DOB: {
        type: String,
        required: true
    },
    Gender: {
        type: String,
        enum:['male' ,'female']
    },
    Number: {
        type: String,
        required: true
    },
    docs: {
        type: String,
        default: true
    },
    verified:{
        type:String,
        default:''
    },
    action_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null, //Added By team
      },

}, {
    timestamps: true
})

const panCard = mongoose.model("PanCard", pancardSchema)
module.exports = panCard