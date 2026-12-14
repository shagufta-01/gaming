const cron = require("node-cron");
const Battle = require("../schema/botBattleSchema");
const moment = require("moment");
const { emitUpdatedBattles } = require("../socketServer");
const { generateRandomBattle } = require("./helper");

// Move 5 new battles to running after staggered times (2 min, 2 min 10 sec, etc.)
const moveNewBattlesToRunning = async () => {
    const newBattles = await Battle.find({ Status: "new" }).limit(5);
    if (newBattles.length > 0) {
        for (let i = 0; i < newBattles.length; i++) {
            setTimeout(async () => {
                await Battle.updateOne(
                    { _id: newBattles[i]._id },
                    { $set: { Status: "running", timestamp: moment().toDate() } }
                );
                await emitUpdatedBattles();
            }, (60000 + i * 5000)); // 1 min, 1 min 5 sec, 1 min 10 sec, etc.
        }
    }
};


// Remove 5 oldest running battles every 10 minutes
const removeExpiredRunningBattles = async () => {
    const expiredBattles = await Battle.find({ Status: "running" })
        .sort({ timestamp: 1 })
        .limit(5);

    if (expiredBattles.length > 0) {
        const idsToDelete = expiredBattles.map(battle => battle._id);
        await Battle.deleteMany({ _id: { $in: idsToDelete } });
        await emitUpdatedBattles();
    }
};

// Refresh 5 permanent running battles every 12 minutes
const refreshPermanentRunningBattles = async () => {
    const runningBattles = await Battle.find({ Status: "running" })
        .sort({ timestamp: 1 })
        .limit(5);

    if (runningBattles.length > 0) {
        const idsToDelete = runningBattles.map(battle => battle._id);
        await Battle.deleteMany({ _id: { $in: idsToDelete } });
    }

    let newRunningBattles = [];
    for (let i = 0; i < 5; i++) {
        newRunningBattles.push(generateRandomBattle("running"));
    }
    await Battle.insertMany(newRunningBattles);
    await emitUpdatedBattles();
};

// 🔹 SCHEDULED CRON JOBS 🔹
// Every 2 minutes, move new battles to running (staggered times)
exports.moveNewBattlesToRunningCron = (io) => {
    cron.schedule("*/1 * * * *", async () => moveNewBattlesToRunning());
}

// Every 10 minutes, remove expired running battles
exports.removeExpiredRunningBattlesCron = (io) => {
    cron.schedule("*/10 * * * *", async () => {
        await removeExpiredRunningBattles();
    });
}

// Every 12 minutes, refresh the 5 permanent running battles
exports.refreshPermanentRunningBattlesCron = (io) => {
    cron.schedule("*/12 * * * *", async () => refreshPermanentRunningBattles());
}
