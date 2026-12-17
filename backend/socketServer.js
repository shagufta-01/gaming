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


    io.on('connection', (socket) => {
        loginUsers.set(socket.id);
        socket.emit('loginUsers', {
            size: loginUsers.size
        })

        // Pre-register authenticated socket synchronously on handshake so immediate refresh emits don't race joinUser
        const handshakeToken = socket.handshake?.query?.token;
        if (handshakeToken && handshakeToken !== 'null' && handshakeToken !== 'undefined') {
            try {
                const rawToken = handshakeToken.startsWith('Bearer ') ? handshakeToken.slice(7) : handshakeToken;
                const decoded = jwt.verify(rawToken, 'soyal');
                if (decoded?._id) {
                    liveUsers.set(decoded._id, socket.id);
                    auth.set(decoded._id, decoded.role);
                }
            } catch (err) {
                // ignore invalid/expired handshake token; joinUser handles explicit auth errors
            }
        }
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

       

            verifyOfflineKycAadhar(socket, io, liveUsers,auth);
            agentActivityDetail(socket, io, liveUsers,auth);
            userDepositeTrxn(socket, io, liveUsers,auth);
            cancelBattleAdmin(socket, io, liveUsers,auth);
            updateUserByAdmin(socket, io, liveUsers,auth);
            addBonusByAdmin(socket, io, liveUsers,auth);
            gameTypeList(socket, io, liveUsers); //user
            userProfile(socket, io, liveUsers); //user
            updateUserProfile(socket, io, liveUsers); //user
            userTotalGames(socket, io, liveUsers); //user
            createBattle(socket, io, liveUsers); //user
            acceptBattle(socket, io, liveUsers); // user
            deleteBattle(socket, io, liveUsers); // user
            updateBattle(socket, io, liveUsers); // user
            rejectBattle(socket, io, liveUsers); // user
            requestBattle(socket, io, liveUsers); // user
            allUserList(socket, io, liveUsers,auth);
            allKycList(socket, io, liveUsers,auth);
            allAgentList(socket, io, liveUsers,auth);
            allDepositeHistory(socket, io, liveUsers,auth);
            allWithdrwaHistory(socket, io, liveUsers,auth);
            allGameList(socket, io, liveUsers);
            allBonusReoprtList(socket, io, liveUsers,auth);
            allPenaltyReoprtList(socket, io, liveUsers,auth);
            allDepositeReportList(socket, io, liveUsers,auth);
            allWithdrawReportList(socket, io, liveUsers,auth);
            adminEarningReport(socket, io, liveUsers,auth);
            getUserBattle(socket, io, liveUsers); //user
            generateRoomCode(socket, io, liveUsers); //user
            allReferralReport(socket, io, liveUsers,auth);
            allBlockUserReportList(socket, io, liveUsers,auth);
            allUnBlockUserReportList(socket, io, liveUsers,auth);
            userDataById(socket, io, liveUsers,auth);
            txnHistory(socket, io, liveUsers);
            runningBattles(socket, io, liveUsers);
            userGameHistory(socket, io, liveUsers); //user
            userGameHistoryAdmin(socket, io, liveUsers,auth,auth);
            userDepositeHistory(socket, io, liveUsers,auth);
            userWithdrawlHistory(socket, io, liveUsers,auth);
            userReferralHistory(socket, io, liveUsers);
            userBonusHistory(socket, io, liveUsers);
            reciveNotification(socket, io, liveUsers);
            sendNotification(socket, io, liveUsers);
            readNotification(socket, io, liveUsers);
            sendNotificationToAll(socket, io, liveUsers);
            getGameList(socket, io, liveUsers);
            requestGameTypeBattle(socket, io, liveUsers);
            settingList(socket, io, liveUsers);
            adminUpdateAgentPermission(socket, io, liveUsers);
            userOverviewAdmin(socket, io, liveUsers,auth);
            comissionOverviewAdmin(socket, io, liveUsers);
            depositOverviewAdmin(socket, io, liveUsers);
            deleteGameType(socket, io, liveUsers);
            referalRedeem(socket, io, liveUsers);
            variantList(socket, io, liveUsers);
            requestOwnGameType(socket, io, liveUsers);
            // battleResultAdmin(socket, io, liveUsers)
            blockAndUnblockUserByAdmin(socket, io, liveUsers,auth);
            addPenaltyByAdmin(socket, io, liveUsers);
            userPenaltyHistory(socket, io, liveUsers);
        //    getChallengeById(socket, io, liveUsers);

           allAdminList(socket, io, liveUsers);

           cancelBattleAdmin(socket, io, liveUsers);

           agentById(socket, io, liveUsers);

           givePermissionToAgent(socket, io, liveUsers);

           gateWaySettingList(socket, io, liveUsers);

           allWithdrawRequestList(socket, io, liveUsers);

           userRefHistory(socket, io, liveUsers);

           allReferralRedeemReport(socket, io, liveUsers);

        //    withdrawRequestApprove(socket, io, liveUsers);

           panKycList(socket, io, liveUsers);

           adminTdsReport(socket, io, liveUsers);

           approvePanKyc(socket, io, liveUsers);

           rejectPanKyc(socket, io, liveUsers);

           updatePageSetting(socket, io, liveUsers);

           withdrawOverviewAdmin(socket, io, liveUsers);

           inactiveUserReport(socket,io,liveUsers);

           allUserBlockHistory(socket,io,liveUsers);

           unlockOtp(socket,io,liveUsers);

           fetchUserGameHistory(socket,io,liveUsers);

           balanceOverview(socket,io,liveUsers , auth);

           gameOverview(socket,io,liveUsers , auth);

           allUserOtpBlockedReport(socket,io,liveUsers , auth);

           allUserOtpUnBlockedReport(socket,io,liveUsers , auth);

           lockOtp(socket,io,liveUsers , auth);

           editAgent(socket,io,liveUsers , auth);

           adminUpdateAdminPermission(socket,io,liveUsers , auth);

           activeInactivedata(socket,io,liveUsers , auth);

           adminEarningOverview(socket,io,liveUsers , auth);
           gameHoldBalance(socket,io,liveUsers , auth);

           frndTransferAmount(socket,io,liveUsers);
           
           
           selfTransferAmount(socket,io,liveUsers);

           allDepositeTransferReportList(socket,io,liveUsers,auth);

           userDepositeTransferHistory(socket,io,liveUsers,auth);

            depositMannualReqAdmin(socket,io,liveUsers,auth);

            depositMannualHistory(socket,io,liveUsers,auth);

            depositMannualHistoryUser(socket,io,liveUsers,auth);

            autoRummyBattle(socket,io,liveUsers,auth);

            getCaromById(socket,io,liveUsers);

            gamesPermission(socket,io,liveUsers,auth);

            gamePermissionToUser(socket,io,liveUsers,auth);
            
            depositMannualPaymentPending(socket,io,liveUsers,auth);

            depositMannualDelete(socket,io,liveUsers,auth);

            withdrawMannualHistory(socket,io,liveUsers,auth);

            withdrawMannualHistoryUser(socket,io,liveUsers,auth);

            withdrawMannualPaymentPending(socket,io,liveUsers,auth);

            newAllUserList(socket,io,liveUsers,auth);

            allConflictGameList(socket,io,liveUsers,auth);

            allRunningGameList(socket,io,liveUsers,auth);

            allPendingGameList(socket,io,liveUsers,auth);

            allNewGameList(socket,io,liveUsers,auth);

            allCancelledGameList(socket,io,liveUsers,auth);

            allCompletedGameList(socket,io,liveUsers,auth);
            autoCaromBatles(socket,io,liveUsers);

            requestToPlay(socket,io,liveUsers);

            reDepositeHistory(socket,io,liveUsers,auth);

            withdrawlAmountAdmin(socket,io,liveUsers);

            userWalletToWalletTransfer(socket,io,liveUsers,auth);

            allGstBonusReport(socket,io,liveUsers,auth);

            allGstDepositReport(socket,io,liveUsers,auth);

            casualRender(socket,io,liveUsers);

            holdBalanceOverview(socket,io,liveUsers,auth);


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
