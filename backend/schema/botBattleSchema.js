const mongoose = require("mongoose")

const battleSchema = new mongoose.Schema({
    Created_by: String,
    Accepetd_By: String,
    Game_Ammount: Number,
    Status: String, // "new" or "running"
    Game_type: String,
    timestamp: Date,
});

const BotBattle = mongoose.model("Battle", battleSchema);

module.exports = BotBattle;