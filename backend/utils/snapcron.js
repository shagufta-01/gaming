const cron = require("node-cron");
const User = require("../schema/user");
const WalletSnapshot = require("../schema/walletSnap");
const Transaction = require("../schema/transaction/transaction");
const RunningGame = require("../schema/runningGame");
const AdminEarning = require("../schema/adminEarnings")

const walletCron = () => {
  // Every day at 00:00 server time
  cron.schedule("0 */6 * * *", async () => {
    try {
      /* --------------------------------------------------------- *
       * 1)  Aggregate user-side totals
       * --------------------------------------------------------- */
      const [userAgg = {}] = await User.aggregate([
        { $match: { user_type: "User" } },
        {
          $group: {
            _id: null,
            totalWalletBalance:         { $sum: "$Wallet_balance" },
            totalReferralWalletBalance: { $sum: "$referral_wallet" },
            totalWithdrawl:             { $sum: "$totalWithdrawl" },
            totalDeposit:               { $sum: "$totalDeposit" },
            totalReferralEarning:       { $sum: "$referral_earning" },
            totalBonus:                 { $sum: "$totalBonus" },
            totalPenalty:               { $sum: "$totalPenalty" },
            wonAmount:                  { $sum: "$wonAmount" },
            loseAmount:                 { $sum: "$loseAmount" },
            hold_balance:               { $sum: "$hold_balance" },
            withdraw_holdbalance:       { $sum: "$withdraw_holdbalance" },
          },
        },
      ]);

      /* --------------------------------------------------------- *
       * 2)  Aggregate admin earnings (sum of `Ammount`)
       * --------------------------------------------------------- */
      const [adminAgg = {}] = await AdminEarning.aggregate([
        { $group: { _id: null, totalAdminEarning: { $sum: "$Ammount" } } },
      ]);

      /* --------------------------------------------------------- *
       * 3)  Persist snapshot
       * --------------------------------------------------------- */
      await WalletSnapshot.create({
        date:                     new Date(),

        // gameplay totals
        wonAmount:                userAgg.wonAmount                || 0,
        loseAmount:               userAgg.loseAmount               || 0,

        // wallet-side balances
        hold_balance:             userAgg.hold_balance             || 0,
        withdraw_holdbalance:     userAgg.withdraw_holdbalance     || 0,
        totalWalletBalance:       userAgg.totalWalletBalance       || 0,
        totalReferralWalletBalance:userAgg.totalReferralWalletBalance || 0,

        // cash flow totals
        totalWithdrawl:           userAgg.totalWithdrawl           || 0,
        totalDeposit:             userAgg.totalDeposit             || 0,

        // referral / bonus
        totalReferralEarning:     userAgg.totalReferralEarning     || 0,
        totalBonus:               userAgg.totalBonus               || 0,
        totalPenalty:             userAgg.totalPenalty             || 0,

        // NEW: admin earnings
        totalAdminEarning:        adminAgg.totalAdminEarning       || 0,
      });
    } catch (err) {
      console.error("Error running wallet snapshot cron:", err);
    }
  });
};




async function deleteOldPendingDeposits() {
    try {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  
      const result = await Transaction.deleteMany({
        Req_type: "deposit",
        status: "pending",
        payment_gatway: "IMBPG",
        createdAt: { $lte: oneHourAgo },
      });
  
    } catch (error) {
      console.error("Error deleting old pending deposits:", error);
    }
  }
  
  cron.schedule("*/1 * * * *", () => {
    deleteOldPendingDeposits();
  });


async function updateGameStatuses() {
  try {
    const now = new Date();

    const oneHourAgo = new Date(now - 60 * 60 * 1000); // 1 hour ago
    const fifteenMinutesAgo = new Date(now - 15 * 60 * 1000); // 15 minutes ago

    const runningGamesResult = await RunningGame.updateMany(
      { Status: "running", updatedAt: { $lte: oneHourAgo } },
      { $set: { Status: "conflict" } }
    );

    const pendingGamesResult = await RunningGame.updateMany(
      { Status: "pending", updatedAt: { $lte: fifteenMinutesAgo } },
      { $set: { Status: "conflict" } }
    );

  } catch (error) {
    console.error("Error updating game statuses:", error);
  }
}

// Schedule the cron job to run every 15 minutes
cron.schedule("*/15 * * * *", () => {
//   console.log("Running the cron job to update game statuses...");
  updateGameStatuses();
});


module.exports = {walletCron,deleteOldPendingDeposits,updateGameStatuses};