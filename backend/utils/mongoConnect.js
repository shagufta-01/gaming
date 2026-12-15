const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./../schema/user')
const adminEaring =require('./../schema/adminEarnings');
const transaction = require('./../schema/transaction/transaction');
const game = require('./../schema/games');
const runningGame = require('./../schema/runningGame');
dotenv.config();
dotenv.config({ path: './config.env' });



const uri = process.env.DATABASE_URL || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ncrfun";

async function connectToMongoDB() {
    try {
        await mongoose.connect(uri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        await User.createIndexes({ Name: 1 });
        await User.createIndexes({ Phone: 1 });
        await User.createIndexes({ user_type: 1 });
        await User.createIndexes({ updatedAt: -1 });
        await User.createIndexes({ verified: 1 });
        await adminEaring.createIndexes({Earned_Form :1});
        await adminEaring.createIndexes({Game_id :1});
        await transaction.createIndexes({Req_type : 1});
        await transaction.createIndexes({createdAt : 1});
        await transaction.createIndexes({User_id : 1});
        await game.createIndexes({_id : 1});
        await runningGame.createIndexes({_id : 1});
        await transaction.createIndexes({status:1});
        
      
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }
}

module.exports = connectToMongoDB;
