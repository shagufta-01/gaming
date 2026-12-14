const Admindata = require("../schema/adminData");
const User = require('../schema/user');
const Transaction = require('../schema/transaction/transaction');
const Temp = require('../schema/temp/temp');
const cron = require('node-cron');
const axios = require('axios')
const SiteSettings = require('../schema/settings')

function todayDate(datetime = new Date()) {
  var now = new Date();
  let newDate = new Date(now.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
  newDate.setUTCHours(0, 0, 0, 0);
  let formattedDate = newDate.toISOString();
  return formattedDate;
}

exports.walletBallanceChron = (io) => {
  cron.schedule('* * * * *', async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const srt = await User.findOne({});
      // Calculate totalWallet balance
      const totalWalletDocs = await User.find({}).select("Wallet_balance");
      const totalWallet = totalWalletDocs.reduce((sum, doc) => sum + doc.Wallet_balance, 0);
      // Calculate todayWallet balance
      const todayWalletDocs = await User.find({ createdAt: { $gte: today } }).select("Wallet_balance");
      const todayWallet = todayWalletDocs.reduce((sum, doc) => sum + doc.Wallet_balance, 0);
      
      let wallet = await Admindata.findOne({ createdAt: { $gte: todayDate() } });
      if (wallet) {
        wallet.totalWalletBallance = totalWallet;
        wallet.todayWalletBallance = todayWallet;
        await wallet.save();
      } else {
        const wallet = new Admindata({
          totalWalletBallance: totalWallet,
          todayWalletBallance: todayWallet,
        });
        await wallet.save();
      }

      // return { totalWallet, todayWallet };
    } catch (error) {
      console.error('Error calculating wallet balances:', error);
      throw error;
    }
  });
};


exports.payOutStatusBingPay = (io) => {
  cron.schedule('*/3 * * * *', async () => {
    console.log("Cron job running");
    try {
      const updatesetting = await SiteSettings.findOne()
      // Fetch all pending transactions
      const transactions = await Transaction.find({ status: "pending", Req_type: "withdraw", payment_gatway: "BINGPAY" });
      console.log(`Found ${transactions.length} pending transactions`);
      
      // Iterate over each transaction
      for (const txn of transactions) {
        let config = {
          method: "get",
          url: `https://bingepay.in/UpiStatus/statuscheck/UpiStatuscheck?Token=eKn8veyRzKvnKfZbukNS&upiqrid=&ReqTxnid=${txn.order_token}&type=PayOut`,
          headers: {
            "Content-Type": "application/json",
          }
        };
        
        try {
          const response = await axios.request(config);
          // console.log(response.data, "Transaction response");

          const requestData = response.data;
          const user = await User.findOne({ _id: txn.User_id });

          if (requestData.Status === '1' || requestData.status === '1') {
            txn.status = "success";
            txn.payment_gatway = "BINGPAY";
            txn.order_id = requestData.UTR;
            if (user.withdraw_holdbalance >= txn.amount) {
              user.totalWithdrawl += txn.amount;
              user.withdraw_holdbalance -= txn.amount;
            }
            user.lastWitdrawl = Date.now();
            await user.save();
            await txn.save();

            const temps = await Temp.findOne({ txn_id: txn._id });
            temps.status = "success";
            await temps.save();

          } else if (requestData.Status === '3' || requestData.status === '3') {
            txn.status = "failed";
            txn.order_id = requestData.UTR;
            txn.payment_gatway = "BINGPAY";
            if (user.withdraw_holdbalance >= txn.amount) {
              user.Wallet_balance += txn.amount;
              user.withdrawAmount += txn.amount;
              user.withdraw_holdbalance -= txn.amount;
            }
            txn.closing_balance = user.Wallet_balance;
            user.lastWitdrawl = updatesetting.withdrawTime ? updatesetting.withdrawTime : 0;
            await user.save();
            await txn.save();

            const withdraw = await Temp.findOne({ txn_id: txn._id });
            withdraw.closing_balance = user.Wallet_balance;
            withdraw.status = "failed";
            await withdraw.save();
          }else{
            console.log("processing")
          }
        } catch (error) {
          console.error(`Error processing transaction ${txn._id}`, error);
        }
      }
    } catch (error) {
      console.error('Error calculating wallet balances:', error);
      throw error;
    }
  });
};
