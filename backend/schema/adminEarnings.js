const mongoose = require("mongoose")
const User = require('./../schema/user')

const UserEarningsSchema = new mongoose.Schema({
   
    Earned_Form: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    Ammount: {
        type: Number,
        required: true
    },
    Game_id: {
        type: mongoose.Schema.Types.ObjectId,
        // required: true,
        ref: "Game_Type"
    },
    txn_id:{
        type: mongoose.Schema.Types.ObjectId,
        // required: true,
        ref: "Game_Type"
    }
    // name: {
    //     type: String,
    //     required: true
    // },
}, { timestamps: true })

// Pre-save hook to populate the name field
// UserEarningsSchema.pre('save', async function(next) {
//     if (this.isModified('Earned_Form')) {
//         const user = await User.findById(this.Earned_Form);
//         if (user) {
//             this.name = user.Name;
//         } else {
//             throw new Error('User not found');
//         }
//     }
//     next();
// });

const AdminEarning = mongoose.model("AdminEarning", UserEarningsSchema)
module.exports = AdminEarning