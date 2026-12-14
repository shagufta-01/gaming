const _ = require("lodash");
const moment = require("moment");

const indianNames = [
    "Aarav", "Akash", "Arjun", "Bhavya", "Chirag", "Eshan", "Gaurav", "Harsh", "Ishaan", "Jatin",
    "Kiran", "Manoj", "Naveen", "Omkar", "Pranav", "Ravi", "Rohan", "Tarun", "Uday", "Varun",
    "Vivek", "Yash", "Abhinav", "Chetan", "Dhruv", "Farhan", "Ganesh", "Hiten", "Jayant", "Karthik"
];

const getRandomAmount = () => {
    const values = [];
    for (let i = 1200; i <= 20000; i += 50) {
        values.push(i);
    }
    return _.sample(values);
};
function mismatchValue(user){
    return user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus + user.cashBack) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
};

const generateRandomBattle = (status) => {
    let player1, player2;
    do {
        player1 = _.sample(indianNames);
        player2 = _.sample(indianNames);
    } while (player1 === player2);

    return {
        Created_by: player1,
        Accepetd_By: player2,
        Game_Ammount: getRandomAmount(),
        Status: status,
        Game_type: "ludoClassicManual",
        timestamp: moment().toDate(),
    };
};

module.exports = {mismatchValue,generateRandomBattle};