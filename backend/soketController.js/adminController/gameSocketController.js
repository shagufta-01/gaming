const game = require('./../../schema/games');
const runningGame = require('./../../schema/runningGame');
const User = require('../../schema/user');
const activity = require('../../schema/activity')
const Global_t_data = require('../../schema/transaction/globalTempData');
const User_t_data = require('../../schema/transaction/userTempData')
const mongoose = require('mongoose');
const { responseCb, checkBothValues, removeData, todayDate } = require('../../utils/commonService');
const Temp = require('../../schema/temp/temp');
const RunningGame = require('./../../schema/runningGame');

function currdate() {
    let currentDate = new Date();
    let newDate = new Date(
        currentDate.getTime() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000
    );
    let formattedDate = newDate.toISOString();
    return formattedDate;
}


//All Game List By Game Status.. 
exports.allGameList = (socket, io, liveUsers) => {
    if (socket.listenerCount('allGameList') > 0) {
        return;
    }
    socket.on('allGameList', async ({ id, _limit, page, _q, status }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            if (status) {
                if (status === 'cancelled' || status === "completed") {
                    if (searchq) {
                        const stringFields = Object.keys(game.schema.paths).filter(key => {
                            const field = game.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await game.countDocuments({
                        $and: [{ Status: status }],
                    });

                    const data = await game.find({ Status: status })
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

                }
                else if (status === 'conflict' || status === "running" || status === "pending" || status === "new") {
                    if (searchq) {
                        const stringFields = Object.keys(runningGame.schema.paths).filter(key => {
                            const field = runningGame.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await runningGame.countDocuments({ $and: [{ Status: status }] });
                    const data = await runningGame.find({ $and: [{ Status: status }] })
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)
                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

                } else {
                    io.to(socketId).emit('setallGameList', {
                        Status: false,
                        msg: "Data Not Found",

                    });
                    return;

                }

            } else {
                const [totalGame, totalRunningGame, dataGame, dataRunningGame] = await Promise.all([
                    game.countDocuments({}),
                    runningGame.countDocuments({}),
                    game.find()
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ updatedAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean(),
                    runningGame.find()
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                ]);

                const combinedData = [...dataGame, ...dataRunningGame];

                const statusOrder = {
                    new: 1,
                    conflict: 2,
                    pending: 3
                };

                const sortedData = combinedData.sort((a, b) => {
                    const statusA = statusOrder[a.Status] || 4; // default to 4 if status is not in statusOrder
                    const statusB = statusOrder[b.Status] || 4;

                    if (statusA !== statusB) {
                        return statusA - statusB;
                    }
                    return new Date(b.createdAt) - new Date(a.createdAt);
                });

                const totalPages = Math.ceil((totalGame + totalRunningGame) / PAGE_SIZE) > 0 ? Math.ceil((totalGame + totalRunningGame) / PAGE_SIZE) : 0;

                io.to(socketId).emit('setallGameList', {
                    status: true,
                    msg: "success",
                    totalPages: totalPages,
                    currentPage: page,
                    data: sortedData,
                });
                return;
            }
        } catch (error) {
            socket.emit('allGameListError', { message: 'Error fetching all Game list' });
            return;

        }

    })


}

//Game History By User Id
exports.userGameHistoryAdmin = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('userGameHistoryAdmin') > 0) {
        return;
    }

    socket.on('userGameHistoryAdmin', async ({ adminId, id, _limit, page, _q }) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null });
                return;
            }

            let query = {
                $or: [{ Created_by: id }, { Accepetd_By: id }]
            };

            if (searchq) {
                const stringFields = Object.keys(game.schema.paths).filter(key => {
                    const field = game.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }

            const [totalGame, totalRunningGame, dataGame, dataRunningGame] = await Promise.all([
                game.countDocuments(query),
                runningGame.countDocuments(query),
                game.find(query)
                    .populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id")
                    .populate("Winner", "Name avatar _id")
                    .sort({ updatedAt: -1 })
                    .limit(PAGE_SIZE)
                    .skip(PAGE_SIZE * (page - 1))
                    .lean(),
                runningGame.find(query)
                    .populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id")
                    .populate("Winner", "Name avatar _id")
                    .sort({ createdAt: -1 })
                    .limit(PAGE_SIZE)
                    .skip(PAGE_SIZE * (page - 1))
            ]);

            const combinedData = [...dataGame, ...dataRunningGame];
           
            const statusOrder = {
                new: 1,
                conflict: 2,
                pending: 3
            };

            const sortedData = combinedData.sort((a, b) => {
                const statusA = statusOrder[a.Status] || 4; // default to 4 if status is not in statusOrder
                const statusB = statusOrder[b.Status] || 4;

                if (statusA !== statusB) {
                    return statusA - statusB;
                }
                return new Date(b.createdAt) - new Date(a.createdAt);
            });

            const totalPages = Math.ceil((totalGame + totalRunningGame) / PAGE_SIZE) > 0 ? Math.ceil((totalGame + totalRunningGame) / PAGE_SIZE) : 0;
            
            io.to(socketId).emit('setuserGameHistoryAdmin', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                data: sortedData,
            });
        } catch (error) {
            console.error('Error fetching User Game History:', error);
            io.emit('setuserGameHistoryAdmin', { message: 'Error fetching User Game History' });
        }
        });
   
};


exports.fetchUserGameHistory = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('fetchUserGameHistory') > 0) {
        return;
    }
    socket.on('fetchUserGameHistory', async () => {
        io.emit('setFetchUserGameHistory', responseCb(true, 'fetchGameHistory', 'hit client socket'))
    })
};

//Get Challenge By Id 
// exports.getChallengeById = (socket, io, liveUsers) => {
//     if (socket.listenerCount('getChallengeById') > 0) {
//         console.log('Event listener for getChallengeById is already attached.');
//         return;
//     }
//     try {
//         socket.on('getChallengeById', async ({ adminId, id }) => {

//             const socketId = liveUsers.get(adminId);
//             let data;
//             data = await runningGame.findById(id)
//                 .populate("Created_by", "Name avatar _id hold_balance")
//                 .populate("Accepetd_By", "Name avatar _id hold_balance")
//                 .populate("Winner", "Name avatar _id")
//                 .populate("action_by");

//             if (!data) {
//                 data = await game.findById(id)
//                     .populate("Created_by", "Name avatar _id hold_balance")
//                     .populate("Accepetd_By", "Name avatar _id hold_balance")
//                     .populate("Winner", "Name avatar _id")
//                     .populate("action_by");
//             }

//             if (data) {
//                 io.to(socketId).emit('setgetChallengeById', {
//                     status: true,
//                     msg: "success",
//                     data: data,
//                 });
//                 return;
//             }
//             io.to(socketId).emit('getChallengeByIdError', {
//                 status: false,
//                 msg: "No Game Found",

//             });
//             return;
//         });
//     } catch (error) {
//         console.error('Error fetching User Game History:', error);
//         socket.emit('getChallengeByIdError', { status: false, message: 'Error fetching  Game Challenge' });
//         return;
//     };

// };

exports.cancelBattleAdmin = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('cancelBattleAdmin') > 0) {
        return;
    }
    try {
        socket.on('cancelBattleAdmin', async ({ adminId, gameId }) => {
            let socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
            const existNew = await game.countDocuments({ _id: gameId }, { limit: 1 })
            if (existNew != 0) {
                await runningGame.findByIdAndDelete(gameId);
                socketId && io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'Result Already Post.', null,adminId))
                return;
            }


            const game1 = await runningGame.findById(gameId)
            if (await checkBothValues(game1.Created_by.toString(), game1.Accepetd_By.toString())) {
                socketId && io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'mismatch - Another request in process. - please try again.', null,adminId))
                return;
            }
            if (game1.Status === "conflict") {
                game1.Status = 'cancelled';
                game1.Table_id = game1._id;
                const updateResult = new game(game1.toObject());
                if (updateResult != null) {
                    const user1 = await User.findById(game1.Accepetd_By);
                    const user2 = await User.findById(game1.Created_by);
                    user2.Wallet_balance += game1.Game_Ammount;
                    user1.Wallet_balance += game1.Game_Ammount;
                    user2.withdrawAmount += game1.creatorWithdrawDeducted;
                    user1.withdrawAmount += game1.acceptorWithdrawDeducted;

                    if (user1.hold_balance >= game1.Game_Ammount) {
                        user1.hold_balance -= game1.Game_Ammount;
                    }

                    if (user2.hold_balance >= game1.Game_Ammount) {
                        user2.hold_balance -= game1.Game_Ammount;
                    }

                    user2.save();
                    user1.save();
                    updateResult.Winner_closingbalance = user1.Wallet_balance;
                    updateResult.Loser_closingbalance = user2.Wallet_balance;
                    updateResult.creatorClosingBalance = updateResult.creatorClosingBalance + updateResult.Game_Ammount
                    updateResult.acceptorClosingBalance = updateResult.acceptorClosingBalance + updateResult.Game_Ammount
                    updateResult.Cancelled_by = adminId;

                    updateResult.action_by = adminId;
                    updateResult.actionby_Date = Date.now();

                    var status = await updateResult.save();
                    await runningGame.findByIdAndDelete(game1._id);

                    let globalData = await Global_t_data.findOne(
                        { createdAt: { $gte: todayDate() } });

                    if (globalData) {
                        globalData.totalgames += 1;
                        globalData.games_cancel += 1;
                        await globalData.save();
                    } else {
                        const globalData1 = new Global_t_data({
                            totalgames: 1,
                            games_cancel: 1
                        });
                        await globalData1.save();
                    }


                    const temp3 = await Temp.findOne({ user: user1, battleId: updateResult._id })
                    const temp4 = await Temp.findOne({ user: user2, battleId: updateResult._id })

                    if (temp3) {
                        temp3.status = 'cancelled';
                        temp3.closing_balance = user1.Wallet_balance;
                        await temp3.save();
                    } else {
                        const temp = await Temp({
                            amount: updateResult.Game_Ammount,
                            status: 'cancelled',
                            closing_balance: user1.Wallet_balance,
                            Req_type: "game",
                            user: user1._id,
                            battleId: updateResult._id
                        })
                        await temp.save()
                    }
                    if (temp4) {
                        temp3.status = 'cancelled';
                        temp3.closing_balance = user2.Wallet_balance;
                        await temp4.save();
                    } else {
                        const temp = await Temp({
                            amount: updateResult.Game_Ammount,
                            status: 'cancelled',
                            closing_balance: user2.Wallet_balance,
                            Req_type: "game",
                            user: user2._id,
                            battleId: updateResult._id
                        })
                        await temp.save()
                    }
                    removeData(game1.Created_by.toString())
                    removeData(game1.Accepetd_By.toString())
                    for (const [user, socketId] of liveUsers.entries()) {
                        if (user === updateResult.Created_by.toString()) {
                            socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult,adminId))
                        } else if (user === updateResult.Accepetd_By.toString()) {
                            socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult,adminId))
                        }
                    }
                    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
                    const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id");
                    // io.emit('setallGameList', responseCb(true, 'sucess', newGames))
                    io.emit('setBattleResultAdmin', responseCb(true, 'suceess', status,adminId))
                    return;
                }
            }
            else if (game1.Status == "running" || game1.Status == "pending") {
                const user1 = await User.findById(game1.Accepetd_By);
                const user2 = await User.findById(game1.Created_by);
                game1.Status = 'cancelled';
                game1.Table_id = game1._id;
                const updateResult = new game(game1.toObject());

                if (game1.Accepetd_By == game1.Created_by) {

                    user2.Wallet_balance += game1.Game_Ammount;
                    user2.withdrawAmount += game1.creatorWithdrawDeducted;
                    if (user2.hold_balance >= game1.Game_Ammount) {
                        user2.hold_balance -= game1.Game_Ammount;
                    }
                    user2.save();

                    updateResult.Winner_closingbalance = user1.Wallet_balance;
                    updateResult.Loser_closingbalance = user2.Wallet_balance;
                    updateResult.creatorClosingBalance = updateResult.creatorClosingBalance + updateResult.Game_Ammount
                    updateResult.acceptorClosingBalance = updateResult.acceptorClosingBalance + updateResult.Game_Ammount
                    updateResult.Status = "cancelled";
                    updateResult.Cancelled_by = adminId;

                    updateResult.action_by = adminId;
                    updateResult.actionby_Date = Date.now();
                    await runningGame.findByIdAndDelete(game1._id);
                    await updateResult.save();

                    const temp1 = await Temp({
                        amount: updateResult.Game_Ammount,
                        status: 'cancelled',
                        closing_balance: user1.Wallet_balance,
                        Req_type: "game",
                        user: user1._id,
                        battleId: updateResult._id
                    });
                    const temp2 = await Temp({
                        amount: updateResult.Game_Ammount,
                        status: 'cancelled',
                        closing_balance: user2.Wallet_balance,
                        Req_type: "game",
                        user: user2._id,
                        battleId: updateResult._id
                    });
                    await temp1.save();
                    await temp2.save();

                } else {
                    user2.Wallet_balance += game1.Game_Ammount;
                    user1.Wallet_balance += game1.Game_Ammount;
                    user2.withdrawAmount += game1.creatorWithdrawDeducted;
                    user1.withdrawAmount += game1.acceptorWithdrawDeducted;

                    if (user1.hold_balance >= game1.Game_Ammount) {
                        user1.hold_balance -= game1.Game_Ammount;
                    }

                    if (user2.hold_balance >= game1.Game_Ammount) {
                        user2.hold_balance -= game1.Game_Ammount;
                    }

                    user2.save();
                    user1.save();
                    // add wallet end
                    updateResult.Winner_closingbalance = user1.Wallet_balance;
                    updateResult.Loser_closingbalance = user2.Wallet_balance;
                    updateResult.creatorClosingBalance = updateResult.creatorClosingBalance + updateResult.Game_Ammount
                    updateResult.acceptorClosingBalance = updateResult.acceptorClosingBalance + updateResult.Game_Ammount
                    updateResult.Status = "cancelled";
                    updateResult.Cancelled_by = adminId;

                    updateResult.action_by = adminId;  //Added By team
                    updateResult.actionby_Date = Date.now();  //Added By team
                    await runningGame.findByIdAndDelete(game1._id);
                    await updateResult.save();
                    const temp1 = await Temp({
                        amount: updateResult.Game_Ammount,
                        status: 'cancelled',
                        closing_balance: user1.Wallet_balance,
                        Req_type: "game",
                        user: user1._id,
                        battleId: updateResult._id
                    });
                    const temp2 = await Temp({
                        amount: updateResult.Game_Ammount,
                        status: 'cancelled',
                        closing_balance: user2.Wallet_balance,
                        Req_type: "game",
                        user: user2._id,
                        battleId: updateResult._id
                    });
                    await temp1.save();
                    await temp2.save();
                }
                for (const [user, socketId] of liveUsers.entries()) {
                    if (user === updateResult.Created_by.toString()) {
                        socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user2))
                    } else if (user === updateResult.Accepetd_By.toString()) {
                        socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user1))
                    }
                }

                let globalData = await Global_t_data.findOne(
                    { createdAt: { $gte: todayDate() } });

                if (globalData) {
                    globalData.totalgames += 1;
                    globalData.games_cancel += 1;
                    await globalData.save();
                } else {
                    const globalData1 = new Global_t_data({
                        totalgames: 1,
                        games_cancel: 1
                    });
                    await globalData1.save();
                }

                removeData(game1.Created_by.toString())
                removeData(game1.Accepetd_By.toString())
                const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id");
                // io.emit('setallGameList', responseCb(true, 'sucess', newGames))
                io.emit('setBattleResultAdmin', responseCb(true, 'suceess', updateResult,adminId))
                io.emit('fetchUserGameHistory', responseCb(true, 'success', null,adminId));
            }
            else if (game1.Status == "requested") {
                const updateResult = new game(game1.toObject());
                updateResult.Status = "cancelled";
                updateResult.Cancelled_by = adminId;

                updateResult.action_by = adminId;  //Added By team
                updateResult.actionby_Date = Date.now();  //Added By team
                // add wallet end

                await updateResult.save();
                await runningGame.findByIdAndDelete(game1._id);

                let globalData = await Global_t_data.findOne(
                    { createdAt: { $gte: todayDate() } });

                if (globalData) {
                    globalData.totalgames += 1;
                    globalData.games_cancel += 1;
                    await globalData.save();
                } else {
                    const globalData1 = new Global_t_data({
                        totalgames: 1,
                        games_cancel: 1
                    });
                    await globalData1.save();
                }

                for (const [user, socketId] of liveUsers.entries()) {
                    if (user === updateResult.Created_by) {
                        socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult,adminId))
                    } else if (user === updateResult.Accepetd_By) {
                        socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult,adminId))
                    }
                }
                const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id");
                // io.emit('setallGameList', responseCb(true, 'sucess', newGames))
                io.emit('setBattleResultAdmin', responseCb(true, 'success', updateResult,adminId))
                io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
            }
            else if (game1.Status == "new") {
                await runningGame.findByIdAndDelete(game1._id);
                io.to(socketId).emit('setBattleResultAdmin', responseCb(true, 'success', null,adminId))
                return;
            }
            else {
                io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'sorry', null,adminId))
                return;
            }
        })
    } catch (e) {
        let socketId = liveUsers.get(adminId)
        io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'sorry', null))
    }
}

//conflict Game List
exports.allConflictGameList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allConflictGameList') > 0) {
        return;
    }
    socket.on('allConflictGameList', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
         
            let query = { $and: [{ Status: "conflict" }] }
                
               
            if (searchq) {
                        const stringFields = Object.keys(runningGame.schema.paths).filter(key => {
                            const field = runningGame.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await runningGame.countDocuments(query);
                    const data = await runningGame.find(query)
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)

                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallConflictGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

           
        } catch (error) {
            socket.emit('setallConflictGameList', { message: 'Error fetching all Game list' });
            return;

        }

    })


}

//Running Game List
exports.allRunningGameList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allRunningGameList') > 0) {
        return;
    }
    socket.on('allRunningGameList', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
         
            let query = { $and: [{ Status: "running" }] }
                
               
            if (searchq) {
                        const stringFields = Object.keys(runningGame.schema.paths).filter(key => {
                            const field = runningGame.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await runningGame.countDocuments(query);
                    const data = await runningGame.find(query)
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)

                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallRunningGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

           
        } catch (error) {
            console.error('Error fetching all Game list:', error);
            socket.emit('setallRunningGameList', { message: 'Error fetching all Game list' });
            return;

        }

    })


}

//pending Game List
exports.allPendingGameList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allPendingGameList') > 0) {
        return;
    }
    socket.on('allPendingGameList', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
         
            let query = { $and: [{ Status: "pending" }] }
                
               
            if (searchq) {
                        const stringFields = Object.keys(runningGame.schema.paths).filter(key => {
                            const field = runningGame.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await runningGame.countDocuments(query);
                    const data = await runningGame.find(query)
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)

                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallPendingGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

           
        } catch (error) {
            console.error('Error fetching all Game list:', error);
            socket.emit('setallPendingGameList', { message: 'Error fetching all Game list' });
            return;

        }

    })


}

//New Game List
exports.allNewGameList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allNewGameList') > 0) {
        return;
    }
    socket.on('allNewGameList', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
         
            let query = { $and: [{ Status: "new" }] }
                
               
            if (searchq) {
                        const stringFields = Object.keys(runningGame.schema.paths).filter(key => {
                            const field = runningGame.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await runningGame.countDocuments(query);
                    const data = await runningGame.find(query)
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)

                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallNewGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

           
        } catch (error) {
            console.error('Error fetching all Game list:', error);
            socket.emit('setallNewGameList', { message: 'Error fetching all Game list' });
            return;

        }

    })


}

//Cancelled Game List
exports.allCancelledGameList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allCancelledGameList') > 0) {
        return;
    }
    socket.on('allCancelledGameList', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
         
            let query = { $and: [{ Status: "cancelled" }] }
                
               
            if (searchq) {
                        const stringFields = Object.keys(game.schema.paths).filter(key => {
                            const field = game.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await game.countDocuments(query);
                    const data = await game.find(query)
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)

          
                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallCancelledGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

           
        } catch (error) {
            console.error('Error fetching all Game list:', error);
            socket.emit('setallCancelledGameList', { message: 'Error fetching all Game list' });
            return;

        }

    })


}

//Complete Game List
exports.allCompletedGameList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allCompletedGameList') > 0) {
        return;
    }
    socket.on('allCompletedGameList', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null })
                return;
            }
         
            let query = { $and: [{ Status: "completed" }] }
                
               
            if (searchq) {
                        const stringFields = Object.keys(game.schema.paths).filter(key => {
                            const field = game.schema.paths[key];
                            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                        });
                        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
                    }
                    const total = await game.countDocuments(query);
                    const data = await game.find(query)
                        .populate("Created_by", "Name avatar _id")
                        .populate("Accepetd_By", "Name avatar _id")
                        .populate("Winner", "Name avatar _id")
                        .sort({ createdAt: -1 })
                        .limit(PAGE_SIZE)
                        .skip(PAGE_SIZE * (page - 1))
                        .lean();
                    //res.status(200).send(status)

                   
                    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
                    io.to(socketId).emit('setallCompletedGameList', {
                        Status: true,
                        msg: "success",
                        totalPages: totalPages,
                        currentPage: page,
                        totalEntries: total,
                        data: data,
                    });
                    return;

           
        } catch (error) {
            console.error('Error fetching all Game list:', error);
            socket.emit('setallCompletedGameList', { message: 'Error fetching all Game list' });
            return;

        }

    })


}




