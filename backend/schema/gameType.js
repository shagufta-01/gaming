const mongoose = require("mongoose")


const gameTypeSchema = new mongoose.Schema({
    Game: {
        type: String,
        required: true
    },
    variant:  [{
        variant_type: {
            type:String,
            required:true,
        },
        file: {
            type: String,
            required: true
        },
        lock:{
            type:Boolean,
            default:false
        },
        coming_soon:{
            type:Boolean,
            default:false
        }
    }],
}, { timestamps: true })

const GameType = mongoose.model("Game_Type", gameTypeSchema)

module.exports = GameType