const socketIO = require('socket.io');
const jwt = require("jsonwebtoken");
const RunningGame = require('./schema/runningGame');
const Game = require('./schema/games')
const User = require('./schema/user');
const axios = require("axios");
const Battle = require('./schema/botBattleSchema')
const {
    allBonusReoprtList,
    allPenaltyReoprtList,
    allDepositeReportList,
    allWithdrawReportList,
    adminEarningReport,
    allReferralReport,
    allBlockUserReportList,
    allUnBlockUserReportList,
    allReferralRedeemReport,
    adminTdsReport,
    inactiveUserReport,
    allUserOtpBlockedReport,
    allUserOtpUnBlockedReport,
    allDepositeTransferReportList,
    userWalletToWalletTransfer,
    allGstBonusReport,
    allGstDepositReport
} = require('./soketController.js/adminController/reportSocketController')
const {
    allGameList,
    allConflictGameList,
    allRunningGameList,
    allPendingGameList,
    allNewGameList,
    allCancelledGameList,
    allCompletedGameList,
    userGameHistoryAdmin,
 	// getChallengeById,
    cancelBattleAdmin,
    fetchUserGameHistory
} = require('./soketController.js/adminController/gameSocketController')
const {
    allWithdrawRequestList
} = require('./soketController.js/adminController/tempSocketController')
const {
    deleteGameType
} = require('./soketController.js/adminController/gameTypeSocketController')
const {
    allDepositeHistory,
    allWithdrwaHistory,
    userDepositeHistory,
    userWithdrawlHistory,
  	userDepositeTrxn,
    userDepositeTransferHistory,
    reDepositeHistory,
    // withdrawRequestApprove
} = require('./soketController.js/adminController/transactionSocketController')
const {
    allAdminList,
    allUserList,
    allKycList,
    allAgentList,
    userDataById,
    userReferralHistory,
    userBonusHistory,
    adminUpdateAgentPermission,
    userOverviewAdmin,
    comissionOverviewAdmin,
    depositOverviewAdmin,
    blockAndUnblockUserByAdmin,
    addPenaltyByAdmin,
    userPenaltyHistory,
    agentById,
    givePermissionToAgent,
  	addBonusByAdmin,
    updateUserByAdmin,
    agentActivityDetail,
    withdrawOverviewAdmin,
    allUserBlockHistory,
    unlockOtp,
    lockOtp,
    balanceOverview,
    gameOverview,
    adminUpdateAdminPermission,
    activeInactivedata,
    adminEarningOverview,
    gameHoldBalance,
    depositMannualReqAdmin,
    depositMannualHistory,
    depositMannualHistoryUser,
    gamesPermission,
    gamePermissionToUser,
    depositMannualPaymentPending,
    depositMannualDelete,
    withdrawMannualHistory,
    withdrawMannualHistoryUser,
    withdrawMannualPaymentPending,
    newAllUserList,
    withdrawlAmountAdmin,
    holdBalanceOverview
} = require('./soketController.js/adminController/userScoketController')
const {
    gameTypeList,
    variantList
} = require('./soketController.js/userController/gameTypeSocketController')
const {
    userProfile,
    updateUserProfile,
    txnHistory,
    userRefHistory,
    referalRedeem,
    frndTransferAmount,
    selfTransferAmount
} = require('./soketController.js/userController/userSocketController');
const {
    userTotalGames,
    createBattle,
    deleteBattle,
    updateBattle,
    rejectBattle,
    requestBattle,
    acceptBattle,
    getUserBattle,
    generateRoomCode,
    runningBattles,
    userGameHistory,
    getGameList,
    requestGameTypeBattle,
    requestOwnGameType,
    casualRender
    // battleResultAdmin,
} = require('./soketController.js/userController/gameSocketController');
const {
    reciveNotification,
    sendNotification,
    readNotification,
    sendNotificationToAll
} = require('./soketController.js/adminController/notificationSocketController');
const {
    settingList,
    gateWaySettingList
} = require('./soketController.js/userController/settingSocketController')
const {panKycList,approvePanKyc,rejectPanKyc} = require('./soketController.js/userController/panSocketController')
const {updatePageSetting} = require('./soketController.js/adminController/pageSettingSocketController')
const {verifyOfflineKycAadhar} = require('./soketController.js/adminController/aadharSocketController')
const {editAgent} = require('./soketController.js/adminController/agentSocketController')
const {autoRummyBattle,autoCaromBatles,requestToPlay,getCaromById} = require('./soketController.js/userController/rummySocketsController')
const liveUsers = new Map();
const loginUsers = new Map();
const auth = new Map();
let io;

function initializeSocket(server) {
    io = socketIO(server, {
        cors: {
            origin: "*",
        }
    });


    io.on('connection', async socket => {
        loginUsers.set(socket.id);
        socket.emit('loginUsers', {
            size: loginUsers.size
        })
        socket.on('joinUser', async (payload) => {
    try {
      // payload can be string OR object { token: '...' }
      let token = null;

      if (typeof payload === 'string') {
        token = payload;
      } else if (payload && typeof payload === 'object' && payload.token) {
        token = payload.token;
      }

      if (!token) {
        console.log('joinUser: no token received');
        return;
      }

      // If token comes like "Bearer xxx"
      if (token.startsWith('Bearer ')) {
        token = token.slice(7);
      }

      // Optional: log length only (never full token)
      // console.log('joinUser token length:', token.length);

      const decoded = jwt.verify(token, 'soyal'); // same secret as genAuthToken

      const existingSocketId = liveUsers.get(decoded._id);
      const role = auth.get(decoded._id);

      // If you want to force single session per user:
      // if (existingSocketId && existingSocketId !== socket.id) {
      //   io.to(existingSocketId).emit('logout', { message: role });
      //   io.sockets.sockets.get(existingSocketId)?.disconnect();
      // }

      liveUsers.set(decoded._id, socket.id);
      auth.set(decoded._id, decoded.role);

      socket.emit('liveUsers', {
        size: liveUsers.size,
      });
    } catch (err) {
      console.error('Error in joinUser:', err.message);
      socket.emit('auth_error', { msg: 'Invalid token' });
    }
  });

       

            await verifyOfflineKycAadhar(socket, io, liveUsers,auth);
            await agentActivityDetail(socket, io, liveUsers,auth);
      	    await userDepositeTrxn(socket, io, liveUsers,auth);
            await cancelBattleAdmin(socket, io, liveUsers,auth);
            await updateUserByAdmin(socket, io, liveUsers,auth);
      		await addBonusByAdmin(socket, io, liveUsers,auth);
            await gameTypeList(socket, io, liveUsers); //user
            await  userProfile(socket, io, liveUsers); //user
            await updateUserProfile(socket, io, liveUsers); //user
            await userTotalGames(socket, io, liveUsers); //user
            await createBattle(socket, io, liveUsers); //user
            await acceptBattle(socket, io, liveUsers); // user
            await deleteBattle(socket, io, liveUsers); // user
            await updateBattle(socket, io, liveUsers); // user
            await rejectBattle(socket, io, liveUsers); // user
            await requestBattle(socket, io, liveUsers); // user
            await allUserList(socket, io, liveUsers,auth);
            await allKycList(socket, io, liveUsers,auth);
            await allAgentList(socket, io, liveUsers,auth);
            await allDepositeHistory(socket, io, liveUsers,auth);
            await allWithdrwaHistory(socket, io, liveUsers,auth);
            await allGameList(socket, io, liveUsers);
            await allBonusReoprtList(socket, io, liveUsers,auth);
            await allPenaltyReoprtList(socket, io, liveUsers,auth);
            await allDepositeReportList(socket, io, liveUsers,auth);
            await allWithdrawReportList(socket, io, liveUsers,auth);
            await adminEarningReport(socket, io, liveUsers,auth);
            await getUserBattle(socket, io, liveUsers); //user
            await generateRoomCode(socket, io, liveUsers); //user
            await allReferralReport(socket, io, liveUsers,auth);
            await allBlockUserReportList(socket, io, liveUsers,auth);
            await allUnBlockUserReportList(socket, io, liveUsers,auth);
            await userDataById(socket, io, liveUsers,auth);
            await txnHistory(socket, io, liveUsers);
            await runningBattles(socket, io, liveUsers);
            await userGameHistory(socket, io, liveUsers); //user
            await userGameHistoryAdmin(socket, io, liveUsers,auth,auth);
            await userDepositeHistory(socket, io, liveUsers,auth);
            await userWithdrawlHistory(socket, io, liveUsers,auth);
            await userReferralHistory(socket, io, liveUsers);
            await userBonusHistory(socket, io, liveUsers);
            await reciveNotification(socket, io, liveUsers);
            await sendNotification(socket, io, liveUsers);
            await readNotification(socket, io, liveUsers);
            await sendNotificationToAll(socket, io, liveUsers)
            await getGameList(socket, io, liveUsers);
            await requestGameTypeBattle(socket, io, liveUsers);
            await settingList(socket, io, liveUsers)
            await adminUpdateAgentPermission(socket, io, liveUsers);
            await userOverviewAdmin(socket, io, liveUsers,auth);
            await comissionOverviewAdmin(socket, io, liveUsers);
            await depositOverviewAdmin(socket, io, liveUsers);
            await deleteGameType(socket, io, liveUsers);
            await referalRedeem(socket, io, liveUsers);
            await variantList(socket, io, liveUsers);
            await requestOwnGameType(socket, io, liveUsers);
            // await battleResultAdmin(socket, io, liveUsers)
            await blockAndUnblockUserByAdmin(socket, io, liveUsers,auth);
            await addPenaltyByAdmin(socket, io, liveUsers);
            await userPenaltyHistory(socket, io, liveUsers);
        //    await getChallengeById(socket, io, liveUsers);

           await allAdminList(socket, io, liveUsers);

           await cancelBattleAdmin(socket, io, liveUsers);

           await agentById(socket, io, liveUsers);

           await givePermissionToAgent(socket, io, liveUsers)

           await gateWaySettingList(socket, io, liveUsers);

           await allWithdrawRequestList(socket, io, liveUsers);

           await userRefHistory(socket, io, liveUsers);

           await allReferralRedeemReport(socket, io, liveUsers);

        //    await withdrawRequestApprove(socket, io, liveUsers);

           await panKycList(socket, io, liveUsers);

           await adminTdsReport(socket, io, liveUsers);

           await approvePanKyc(socket, io, liveUsers);

           await rejectPanKyc(socket, io, liveUsers);

           await updatePageSetting(socket, io, liveUsers);

           await withdrawOverviewAdmin(socket, io, liveUsers);

           await inactiveUserReport(socket,io,liveUsers);

           await allUserBlockHistory(socket,io,liveUsers);

           await unlockOtp(socket,io,liveUsers);

           await fetchUserGameHistory(socket,io,liveUsers);

           await balanceOverview(socket,io,liveUsers , auth)

           await gameOverview(socket,io,liveUsers , auth)

           await allUserOtpBlockedReport(socket,io,liveUsers , auth)

           await allUserOtpUnBlockedReport(socket,io,liveUsers , auth)

           await lockOtp(socket,io,liveUsers , auth);

           await editAgent(socket,io,liveUsers , auth);

           await adminUpdateAdminPermission(socket,io,liveUsers , auth);

           await activeInactivedata(socket,io,liveUsers , auth);

           await adminEarningOverview(socket,io,liveUsers , auth);
           await gameHoldBalance(socket,io,liveUsers , auth);

           await frndTransferAmount(socket,io,liveUsers);
           
           
           await selfTransferAmount(socket,io,liveUsers)

           await allDepositeTransferReportList(socket,io,liveUsers,auth);

           await userDepositeTransferHistory(socket,io,liveUsers,auth);

            await depositMannualReqAdmin(socket,io,liveUsers,auth);

            await depositMannualHistory(socket,io,liveUsers,auth);

            await depositMannualHistoryUser(socket,io,liveUsers,auth);

            await autoRummyBattle(socket,io,liveUsers,auth);

            await getCaromById(socket,io,liveUsers)

            await gamesPermission(socket,io,liveUsers,auth);

            await gamePermissionToUser(socket,io,liveUsers,auth);
            
            await depositMannualPaymentPending(socket,io,liveUsers,auth);

            await depositMannualDelete(socket,io,liveUsers,auth);

            await withdrawMannualHistory(socket,io,liveUsers,auth);

            await withdrawMannualHistoryUser(socket,io,liveUsers,auth);

            await withdrawMannualPaymentPending(socket,io,liveUsers,auth);

            await newAllUserList(socket,io,liveUsers,auth);

            await allConflictGameList(socket,io,liveUsers,auth);

            await allRunningGameList(socket,io,liveUsers,auth);

            await allPendingGameList(socket,io,liveUsers,auth);

            await allNewGameList(socket,io,liveUsers,auth);

            await allCancelledGameList(socket,io,liveUsers,auth);

            await allCompletedGameList(socket,io,liveUsers,auth);
            await autoCaromBatles(socket,io,liveUsers)

            await requestToPlay(socket,io,liveUsers)

            await reDepositeHistory(socket,io,liveUsers,auth);

            await withdrawlAmountAdmin(socket,io,liveUsers);

            await userWalletToWalletTransfer(socket,io,liveUsers,auth);

            await allGstBonusReport(socket,io,liveUsers,auth);

            await allGstDepositReport(socket,io,liveUsers,auth);

            await casualRender(socket,io,liveUsers);

            await holdBalanceOverview(socket,io,liveUsers,auth)


        // socket.on('rollDice', (res) => {
        //     console.log(res);
        //     socket.emit("diceRolled", res);
        // })

        // update result socket************
        try {
            socket.on('resultAPIdata', async (id) => {
                var RunningGamedata = {};
                RunningGamedata = await RunningGame.findOne({
                    _id: id
                }).populate("Created_by", "Name avatar _id")
                .populate("Accepetd_By", "Name avatar _id");

                if (!RunningGamedata || RunningGamedata.length == 0) {
                    RunningGamedata = await Game.findOne({
                        _id: id
                    }).populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id");

                }
                // if(RunningGamedata.Status != "pending"){
                io.sockets.emit('resultUpdateReq1', RunningGamedata)
                // }

            })
        } catch (error) {
            console.log(error);
        }
        // disconnect socket ****************
        try {
            socket.on('disconnect', async () => {
                for (const [user, socketId] of liveUsers.entries()) {

                    if (socketId === socket.id) {
                        liveUsers.delete(user);
                        auth.delete(user);
                    }
                }
            })
        } catch (error) {
            console.log('error in disconnect socket');
        }
    });
}


const emitUpdatedBattles = async () => {
    const allBattles = await Battle.find({});
    io.emit("battlesUpdated", { message: "Updated battles list", battles: allBattles });
};

function getSocketInstance() {
    if (!io) {
        throw new Error('Socket instance has not been initialized.');
    }
    return io;
}
module.exports = {
    initializeSocket,
    getSocketInstance,
    liveUsers,
    loginUsers,
    emitUpdatedBattles
};
