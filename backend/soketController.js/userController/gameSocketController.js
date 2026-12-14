const Game = require('../../schema/games');
const User = require('../../schema/user');
const RunningGame = require('../../schema/runningGame');
const Activity = require('../../schema/activity');
const SiteSettings = require('../../schema/settings')
const mongoose = require('mongoose');
const AdminEaring = require('../../schema/adminEarnings');
const myTransaction = require('../../schema/myTransaction');
const GlobalTemporayData = require('../../schema/transaction/globalTempData');
const User_t_data = require('../../schema/transaction/userTempData')
const { responseCb ,prevCreated,removeData,prevRequested,checkBothValues} = require('../../utils/commonService');
const axios = require('axios');
const ReferralHis = require('./../../schema/referral')
const Temp = require('../../schema/temp/temp')
const NotificationToken  = require("../../schema/NotificationToken")
const admin = require("../../firebaseAdmin")

function currdate() {
    let currentDate = new Date();
    let newDate = new Date(
      currentDate.getTime() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000
    );
    let formattedDate = newDate.toISOString();
    return formattedDate;
}

function todayDate(datetime = new Date()) {
    var now = new Date();
    let newDate = new Date(now.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
    newDate.setUTCHours(0, 0, 0, 0);
    let formattedDate = newDate.toISOString();
    return formattedDate;
}

const createUniqueNumberGenerator = () => {
    const generatedNumbers = new Set();

    return () => {
        let uniqueNumber;
        do {
            // Generate a random 8-digit number
            uniqueNumber = Math.floor(10000000 + Math.random() * 90000000);
        } while (generatedNumbers.has(uniqueNumber));

        generatedNumbers.add(uniqueNumber);
        return uniqueNumber;
    };
};
// user total games
exports.userTotalGames = (socket, io, liveUsers) => {
    socket.on('userTotalBattles', async (id) => {
        const totalBattles = await Game.countDocuments({ $or: [{ Created_by: id }, { Accepetd_By: id }] });
        const socketId = liveUsers.get(id);
        if (socketId) {
            io.to(socketId).emit("setUserTotalBattles", responseCb(true, 'success', totalBattles));
        }
    });
};
// get game list
exports.getGameList = (socket, io, liveUsers) => {
  if (socket.listenerCount('getGameList') > 0) {
    return;
  }
  socket.on('getgamelist', async (id) => {
    try {
      const openBattleQuery = {
        $or: [
          { Status: { $in: ["new", "requested"] } },
          { Status: "running", Accepetd_By: id, Acceptor_seen: false }
        ]
      };
      const runningBattleQuery = {
        $or: [
          { Status: { $in: ["running", "pending", "conflict"] }, $or: [{ Accepetd_By: id }, { Created_by: id }] }
        ]
      };

      const openBattlePromise = RunningGame.find(openBattleQuery)
        .select("Acceptor_seen Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount")
        .populate("Created_by", "Name avatar _id").populate("Accepetd_By", "Name avatar _id").populate("Winner", "Name avatar _id");

      const runningBattlePromise = RunningGame.find(runningBattleQuery)
        .select("Acceptor_seen Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount")
        .populate("Created_by", "Name avatar _id").populate("Accepetd_By", "Name avatar _id").populate("Winner", "Name avatar _id").limit(200);

      const [openBattle, runningBattle] = await Promise.all([openBattlePromise, runningBattlePromise]);

      const data = { openBattle, runningBattle };
      socket.emit('setGamelist', data);
    } catch (error) {
      console.error('Error fetching game list:', error);
    }
  });
};

// create battle ==============
exports.createBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('createBattle') > 0) {
        return;
    }

    socket.on('createBattle', async (id, body) => {
        const { Game_type, Game_Ammount } = body;
        const socketId = liveUsers.get(id);

        if (!socketId) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, 'Unauthorized', null));
            return;
        }

        const user = await User.findById(id).select("Wallet_balance wonAmount loseAmount totalDeposit referral_earning totalBonus totalWithdrawl referral_wallet withdraw_holdbalance hold_balance totalPenalty -_id misc_amount");
        if (!user) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, 'User not found', null));
            return;
        }
        const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
        if(mismatchValue){
          io.to(socketId).emit("setCreateBattle", responseCb(false, 'Mismatch exist,please contact support', null));
          return;
        }

        const minAmount = Game_type === "ludoClassicManual" ? 50 : Game_type === "ludoClassicRich" ? 550 : 50;
        const maxAmount = 200000;

        if (Game_Ammount < minAmount || Game_Ammount > maxAmount) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, `Game amount should be between ${minAmount} and ${maxAmount}`, null));
            return;
        }

        if (Game_Ammount % 50 !== 0) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, "Set Battle in denomination of 50", null));
            return;
        }

        if (user.Wallet_balance < Game_Ammount) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, "Insufficient balance", null));
            return;
        }

        const [prevGameCount, sameGameCount, newGameCount,acceptorGame,creatorGame] = await Promise.all([
          RunningGame.countDocuments({
          $or: [
              { 
                  Status: { $in: ["requested", "running"] }, 
                  $or: [{ Created_by: id }, { Accepetd_By: id }] 
              },
          ]
      }),
      RunningGame.countDocuments({ Status: "new", Created_by: id, Game_Ammount }),
      RunningGame.countDocuments({ Status: "new", Created_by: id }),
      RunningGame.countDocuments({Status: "pending",Accepetd_By: id,Acceptor_status: null }),
      RunningGame.countDocuments({Status: "pending",Created_by: id,Creator_Status: null })
  ]);
  
          if(acceptorGame > 0){
            io.to(socketId).emit("setCreateBattle", responseCb(false, "You are already enrolled", null));
              return;
          }
          if(creatorGame > 0){
            io.to(socketId).emit("setCreateBattle", responseCb(false, "You are already enrolled", null));
              return;
          }



        if (prevGameCount >= 1) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, "You are already enrolled", null));
            return;
        }

        if (sameGameCount > 0) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, "You cannot create a challenge with the same amount.", null));
            return;
        }

        if (newGameCount >= 2) {
            io.to(socketId).emit("setCreateBattle", responseCb(false, "You can set max two battles.", null));
            return;
        }

        const game = new RunningGame({
            Game_type,
            Game_Ammount,
            Created_by: id,
        });

        await game.save();

        const gameData = await RunningGame.findById(game._id)
            .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
            .populate("Created_by", "Name avatar _id")
            .populate("Accepetd_By", "Name avatar _id")
      setTimeout(async (ID) => {
        const game = await RunningGame.findById(ID);
    if (game && game.Status === "new") {
        await RunningGame.deleteOne({ _id: ID });
        io.emit('setDeleteBattle', responseCb(false, "deleted successfully", ID));
    }
      }, 240000, game._id,game.Status);
        io.emit("setCreateBattle", responseCb(true, 'success', gameData));
        const data = await RunningGame.find({})
        io.emit("setallGameList", responseCb(true, 'success', data));
        io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
        return;
    });
};



// exports.createBattle = (socket, io, liveUsers) => {
//   // Avoid duplicate listeners
//   if (socket.listenerCount('createBattle') > 0) {
//     return;
//   }

//   socket.on('createBattle', async (id, body) => {
//     try {
//       const { Game_type, Game_Ammount } = body;
//       const socketId = liveUsers.get(id);

//       if (!socketId) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, 'Unauthorized', null));
//         return;
//       }

//       const user = await User.findById(id).select("Wallet_balance wonAmount loseAmount totalDeposit referral_earning totalBonus totalWithdrawl referral_wallet withdraw_holdbalance hold_balance totalPenalty -_id misc_amount");
//       if (!user) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, 'User not found', null));
//         return;
//       }

//       const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
//       if(mismatchValue){
//         io.to(socketId).emit("setCreateBattle", responseCb(false, 'Mismatch exist, please contact support', null));
//         return;
//       }

//       const minAmount = Game_type === "ludoClassicManual" ? 50 : Game_type === "ludoClassicRich" ? 550 : 50;
//       const maxAmount = 200000;

//       if (Game_Ammount < minAmount || Game_Ammount > maxAmount) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, `Game amount should be between ${minAmount} and ${maxAmount}`, null));
//         return;
//       }

//       if (Game_Ammount % 50 !== 0) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, "Set Battle in denomination of 60", null));
//         return;
//       }

//       if (user.Wallet_balance < Game_Ammount) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, "Insufficient balance", null));
//         return;
//       }

//       const [prevGameCount, sameGameCount, newGameCount, acceptorGame, creatorGame] = await Promise.all([
//         RunningGame.countDocuments({
//           $or: [
//             { Status: { $in: ["requested", "running"] }, $or: [{ Created_by: id }, { Accepetd_By: id }] },
//           ]
//         }),
//         RunningGame.countDocuments({ Status: "new", Created_by: id, Game_Ammount }),
//         RunningGame.countDocuments({ Status: "new", Created_by: id }),
//         RunningGame.countDocuments({ Status: "pending", Accepetd_By: id, Acceptor_status: null }),
//         RunningGame.countDocuments({ Status: "pending", Created_by: id, Creator_Status: null })
//       ]);

//       if (acceptorGame > 0 || creatorGame > 0) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, "You are already enrolled", null));
//         return;
//       }

//       if (prevGameCount >= 1) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, "You are already enrolled", null));
//         return;
//       }

//       if (sameGameCount > 0) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, "You cannot create a challenge with the same amount.", null));
//         return;
//       }

//       if (newGameCount >= 2) {
//         io.to(socketId).emit("setCreateBattle", responseCb(false, "You can set max two battles.", null));
//         return;
//       }

//       const game = new RunningGame({
//         Game_type,
//         Game_Ammount,
//         Created_by: id,
//       });

//       await game.save();

//       const gameData = await RunningGame.findById(game._id)
//         .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
//         .populate("Created_by", "Name avatar _id")
//         .populate("Accepetd_By", "Name avatar _id");

//       // Auto-delete battle if not accepted after 2 minutes
//       setTimeout(async (ID) => {
//         const game = await RunningGame.findById(ID);
//         if (game && game.Status === "new") {
//           await RunningGame.deleteOne({ _id: ID });
//           io.emit('setDeleteBattle', responseCb(false, "deleted successfully", ID));
//         }
//       }, 120000, game._id);

//       io.emit("setCreateBattle", responseCb(true, 'success', gameData));
//       const data = await RunningGame.find({});
//       io.emit("setallGameList", responseCb(true, 'success', data));
//       io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

//       // ----------------- FCM Notification -----------------
   
//       try {
//         const allTokens = await NotificationToken.find().select('token -_id');
//         const tokens = allTokens.map(t => t.token);

//         if (tokens.length > 0) {
//           const message = {
//             notification: {
//               title: 'New Battle Created!',
//               body: `A new battle for ${Game_type} with amount ${Game_Ammount} is live. Join now!`,
//             },
//             tokens: tokens, // multiple device tokens
//           };


//           const response = await admin.messaging().sendEachForMulticast(message);

          
          
//           if (response.failureCount > 0) {
//             response.responses.forEach((resp, idx) => {
//               if (!resp.success) {
//                 console.error(`Failed token: ${tokens[idx]}, error: ${resp.error}`);
//               }
//             });
//           }
//         }
//       } catch (error) {
//         console.error("Error sending FCM notifications", error);
//       }

//     } catch (err) {
//       console.error('Error in createBattle:', err);
//       io.to(liveUsers.get(id)).emit("setCreateBattle", responseCb(false, 'Server error', null));
//     }
//   });
// };

// delete battle socket
exports.deleteBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('deleteBattle') > 0) {
        return;
    }
    socket.on('deleteBattle', async (id, gameId) => {
        const socketId = liveUsers.get(id);
        const game = await RunningGame.findById(gameId);
        if (!game) {
            io.to(socketId).emit("setDeleteBattle", responseCb(false, "Game not found", null));
            return
        }
        if (game.Status === "requested") {
            io.to(socketId).emit("setDeleteBattle", responseCb(false, "Other user requested for this game. Please refresh.", null));
            return
        }

        await RunningGame.findByIdAndDelete({_id:gameId,Status:'new'});

        io.emit("setDeleteBattle", responseCb(false, "deleted successfully", gameId));
        const data = await RunningGame.find({})
        // io.emit("setallGameList", responseCb(true, 'success', data));
        return
    });
};

// accept battle
exports.acceptBattle = (socket, io, liveUsers) => {
  if (socket.listenerCount('acceptBattle') > 0) {
      return;
  }

  socket.on('acceptBattle', async (id, gameId) => {
      const socketId = liveUsers.get(id);
      const game = await RunningGame.findOneAndUpdate(
          { _id: gameId, lock: false },
          { $set: { lock: true } },
          { new: true }
      );

      if (!game) {
          io.to(socketId).emit("setAcceptBattle", responseCb(false, "Game not found", null));
          return;
      }

      const user = await User.findById(id);
      if (!user) {
          io.to(socketId).emit("setAcceptBattle", responseCb(false, 'Invalid request. Please login.', null));
          return;
      }

      const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
      
      if (mismatchValue !== 0) {
        game.lock = false;
        await game.save()
          io.to(socketId).emit("setAcceptBattle", responseCb(false, 'Game Mismatch Exist. Please connect with support.', null));
          return;
      } else if (user.hold_balance < 0) {
        game.lock = false;
        await game.save()
          io.to(socketId).emit("setAcceptBattle", responseCb(false, 'Wallet balance on hold. Please complete your game or connect with support', null));
          return;
      }

      const prevGameCount = await RunningGame.countDocuments({
          $or: [
              { Status: "running", $or: [{ Created_by: user.id }, { Accepetd_By: user.id }] },
          ],
      });

      const anyNewGame = await RunningGame.findOne({
        $or: [
            { Status: "new", $or: [{ Created_by: user.id }, { Accepetd_By: user.id }] },
        ],
    });
    if(anyNewGame){
      await RunningGame.deleteMany({
    Status: "new",
    $or: [{ Created_by: user.id }, { Accepetd_By: user.id }],
});

    }

      if (prevGameCount > 0) {
          game.lock = false;
          await game.save();
          io.to(socketId).emit("setAcceptBattle", responseCb(false, "You already playing a game", null));
          return;
      }

      if (
          !["new", "cancelled", "completed", "running"].includes(game.Status) ||
          game.Accepetd_By ||
          game.Status === "cancelled" ||
          game.Status === "completed" ||
          game.Status === "running"
      ) {
          io.to(socketId).emit("setAcceptBattle", responseCb(false, "Battle assigned to another player", null));
          game.lock = false;
          await game.save();
          return;
      }

      if (user.Wallet_balance < game.Game_Ammount) {
          game.lock = false;
          await game.save();
          io.to(socketId).emit("setAcceptBattle", responseCb(false, "Insufficient balance", null));
          return;
      }

      const existingGameCount = await RunningGame.countDocuments({
          $or: [
              { Status: "conflict", $or: [{ Created_by: user.id, Creator_Status: null }, { Accepetd_By: user.id, Acceptor_status: null }] },
              { $or: [{ Accepetd_By: user.id, Status: "running" }, { Created_by: user.id, Status: "running" }] },
              { $or: [{ Created_by: user.id, Status: "pending", Creator_Status: null }, { Accepetd_By: user.id, Status: "pending", Acceptor_status: null }] },
              { $or: [{ Created_by: user.id, Status: "requested" }, { Accepetd_By: user.id, Status: "requested" }] },
          ],
      });

      if (existingGameCount === 0 && game.Created_by !== user.id) {
          game.Accepetd_By = user.id;
          game.Acceptor_by_Creator_at = Date.now();
          game.Status = "requested";
          game.lock = false;
          await game.save();

          const challengeAccept = await RunningGame.findById(game._id)
              .select("Accepetd_By Created_by Status Game_type Game_Ammount Acceptor_seen")
              .populate("Created_by", "Name avatar _id")
              .populate("Accepetd_By", "Name avatar _id")
              .populate("Winner", "Name avatar _id");
               io.emit("setAcceptBattle", responseCb(true, "Challenge accepted", challengeAccept));
               io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
               return;
        } else {
          game.lock = false;
          await game.save();
          io.to(socketId).emit("setAcceptBattle", responseCb(false, "You have already enrolled", null));
          return;
      }
  });
};

// update battle
exports.updateBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('updateBattle') > 0) {
        return;
    }
    socket.on('updateBattle', async (id, gameId,body) => {
        const socketId = liveUsers.get(id);
        const game = await RunningGame.findByIdAndUpdate(gameId, body, {
            new: true,
          })
            .populate("Created_by", "Name avatar _id")
            .populate("Accepetd_By", "Name avatar _id")
            .populate("Winner", "Name avatar _id");
        
          io.emit("setUpdateBattle", responseCb(true, "success", game));
          io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
          return
    });
};

// reject battle
exports.rejectBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('rejectBattle') > 0) {
        return;
    }
    socket.on('rejectBattle', async (id, gameId) => {
        const socketId = liveUsers.get(id);
        const game = await RunningGame.findById(gameId);
        if (game && game.Status === "requested") {
            const user = await User.findById(id);
            if (user.id == game.Created_by || user.id == game.Accepetd_By) {
                const updatedGame = await RunningGame.findByIdAndUpdate(gameId,
                    {
                        Accepetd_By: null,
                        Status: "new",
                        Acceptor_by_Creator_at: null,
                    },
                    {
                        new: true,
                    }
                )
                    .where("Status")
                    .equals("requested")
                    .select(
                        "Acceptor_by_Creator_at Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen"
                    )
                    .populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id")
                    .populate("Winner", "Name avatar _id");


                setTimeout(
                    async (ID) => {
                        const battle = await RunningGame.findById(ID);
                        if (battle && battle.Status === "new") {
                            await RunningGame.findByIdAndDelete({_id:ID,Status:'new'});
                            io.emit("setDeleteBattle", responseCb(false, "deleted successfully", ID));
                        }
                    },
                    240000,
                    gameId
                );
                io.emit("setRejectBattle", responseCb(true, "success", updatedGame));
                io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
                return
            } else {
                io.to(socketId).emit("setRejectBattle", responseCb(false, "Forbidden", null));
                return;
            }
        } else {
            io.to(socketId).emit("setRejectBattle", responseCb(false, "Invalid status or no game found", null));
            return;
        }
    });
};

// request running battle
exports.requestBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('requestBattle') > 0) {
        return;
    }

    socket.on('requestBattle', async (userId, gameId) => {
        try {
            const [userData, game] = await Promise.all([
                User.findById(userId),
                RunningGame.findOneAndUpdate(
                    { _id: gameId, lock: false },
                    { $set: { lock: true } },
                    { returnOriginal: false }
                )
            ]);

            if (!game) {
              game.lock = false;
                await game.save()
                const socketId = liveUsers.get(userId);
                io.to(socketId).emit("setRequestBattle", responseCb(false, "Conflict detected - please try again.", null));
                return;
            }

            setTimeout(async () => {
                await RunningGame.findOneAndUpdate(
                    { _id: gameId, lock: true },
                    { $set: { lock: false } }
                );
            }, 2000);

            const mismatchValue = userData.Wallet_balance - (((userData.wonAmount - userData.loseAmount) + userData.totalDeposit + userData.referral_earning + userData.totalBonus) - (userData.totalWithdrawl + userData.referral_wallet + userData.withdraw_holdbalance + userData.hold_balance + userData.totalPenalty));

            if (mismatchValue !== 0 || userData.hold_balance < 0) {
                const socketId = liveUsers.get(userId);
                const errorMessage = mismatchValue !== 0 ? "Game Mismatch Exist. Please connect with support" : "Wallet balance on hold. Please complete your game or connect with support";
                io.to(socketId).emit("setRequestBattle", responseCb(false, errorMessage, null));
                return;
            }

            if (game.Created_by == userId && game.Status == "requested") {
                await(game.Created_by, game.Accepetd_By);
                await prevCreated(game.Created_by, game.Accepetd_By);
            
                if (userData.Wallet_balance < game.Game_Ammount) {
                    const socketId = liveUsers.get(userId);
                    io.to(socketId).emit("setRequestBattle", responseCb(false, "low wallet balance.", null));
                    return;
                }
                  setTimeout(async (GameID) => {
                    const game = await RunningGame.findById(GameID);
                    if(game){
                    if(game.Status === 'running'){
                      game.Status = 'conflict';
                      await game.save()
                      io.emit('setGetUserBattle',{status:true,msg:"success",data:game})
                    }
                    }
                  }, 3600000,game._id);

                const updatedGame = await RunningGame.findByIdAndUpdate(gameId, { Status: "running" })
                    .where("Status")
                    .equals("requested")
                    .where("Accepetd_By")
                    .ne(null)
                    .populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id")
                    .populate("Winner", "Name avatar _id");
                if (updatedGame) {
                    updatedGame.Room_code = 0;
                    const { Winner_closingbalance, Loser_closingbalance } = await deduct_wallet(updatedGame.Accepetd_By, updatedGame.Created_by, updatedGame.Game_Ammount, updatedGame, io,liveUsers);
                    updatedGame.Winner_closingbalance = Winner_closingbalance;
                    updatedGame.Loser_closingbalance = Loser_closingbalance;
                    await updatedGame.save();

                    const gameUpdate = await RunningGame.findById(gameId)
                        .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
                        .populate({ path: "Created_by", select: "Name avatar _id", options: { lean: true } })
                        .populate({ path: "Accepetd_By", select: "Name avatar _id", options: { lean: true } })
                        .populate({ path: "Winner", select: "Name avatar _id", options: { lean: true } })
                        .lean();

                    removeData(game.Created_by.toString());
                    removeData(game.Accepetd_By.toString());
                    const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id");
                    io.emit('setallGameList',responseCb(true,'sucess',newGames))
                    io.emit("setRequestBattle", responseCb(true, "Match Started", gameUpdate));
                    io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
                    return;
                } else {
                    removeData(game.Created_by.toString());
                    removeData(game.Accepetd_By.toString());
                    const socketId = liveUsers.get(userId);
                    io.to(socketId).emit("setRequestBattle", responseCb(false, "No game found", null));
                    return;
                }
            } else {
                await RunningGame.findOneAndUpdate(
                    { _id: gameId, lock: true },
                    { $set: { lock: false } }
                );
                removeData(game.Created_by.toString());
                removeData(game.Accepetd_By.toString());
                const socketId = liveUsers.get(userId);
                io.to(socketId).emit("setRequestBattle", responseCb(false, "No game found", null));
                return;
            }
        } catch (error) {
            console.error("Error in requestBattle:", error);
            // Handle error
        }
    });
};

// request gameType running battle
exports.requestGameTypeBattle = (socket, io, liveUsers) => {
  if (socket.listenerCount('requestGameTypeBattle') > 0) {
      return;
  }

  socket.on('requestGameTypeBattle', async (userId, gameId,body) => {
      const user = await User.findById(userId);
      const socketId1 = liveUsers.get(userId)
      const game = await RunningGame.findOneAndUpdate(
          { _id: gameId, lock: false },
          { $set: { lock: true } },
          { returnOriginal: false }
      );

      if (!game) {
        socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Conflict detected - please try again.',null));
        return;
      }

      setTimeout(async (GameID) => {
          await RunningGame.findOneAndUpdate(
              { _id: GameID, lock: true },
              { $set: { lock: false } },
              { returnOriginal: false }
          );
      }, 4000, gameId);

      if (await checkBothValues(game.Created_by.toString(), game.Accepetd_By.toString())) {
        socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Mismatch - Another request in process. - please try again.',null));
        return;
      }

      const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));

      if ( user.hold_balance < 0 || mismatchValue != 0) {
          removeData(game.Created_by.toString());
          removeData(game.Accepetd_By.toString());
          socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Game Mismatch Exist. Please connect with support',null));
          return;
      }

      if (game.Created_by == userId && game.Status == "requested") {
          if (user.Wallet_balance < game.Game_Ammount) {
            socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Low wallet balance.',null));
            return;
          }

          let url = "https://api.ludoadda.co.in/api.php?uname=bWFub2o=&key=VjFSS05HRkhUWHBVYmtKYVpIb3dPUT09";
          let method = 'GET';

          const gameType = "LudoPrime";
          // if (gameType == "Ludo Classics") {
          //     url = 'http://64.227.172.251:5004/bot/getcode';
          // } else if (gameType == "Ludo Popular") {
          //     url = 'https://ludo-king-room-code-api2.p.rapidapi.com/rapidapi/popular/';
          // } else if (gameType == "Ludo Host") {
          //     url = 'https://roomcode.rkgames.online/bot/getcode';
          // } else if (gameType == "LudoPrime") {
          //     url = 'http://primeludo.in:3002/create_room_rkludo2player';
          //     method = 'POST';
          // }
          if (gameType == "LudoPrime") {
            url = 'http://primeludo.in:3002/create_room_rkludo2player';
            method = 'POST';
        }
          const options = { method: method, url: url };

          const response = await axios.request(options);
          const Room_code = gameType === "LudoPrime" ? response.data.tableId : response.data.roomcode;

          if (game && Room_code && Room_code != null) {
              const game1 = await RunningGame.findByIdAndUpdate(gameId, { Status: 'running' }).where("Status").equals('requested').where("Accepetd_By").ne(null);
              if (game1) {
                  game1.Room_code = Room_code;
                  const { Winner_closingbalance, Loser_closingbalance } = await deduct_wallet(game1.Accepetd_By, game1.Created_by, game1.Game_Ammount, game1, io, liveUsers);
                  game1.Winner_closingbalance = Winner_closingbalance; 
                  game1.Loser_closingbalance = Loser_closingbalance;
                  await prevRequested(game.Created_by, game.Accepetd_By);
                  await prevCreated(game.Created_by, game.Accepetd_By);
                  game1.lock = false;
                  await game1.save();

                  const gameUpdate = await RunningGame.findById(gameId)
                      .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
                      .populate("Created_by", "Name avatar _id")
                      .populate("Accepetd_By", "Name avatar _id")
                      .populate("Winner", "Name avatar _id");
                  removeData(game.Created_by.toString())
                  removeData(game.Accepetd_By.toString())
                  const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
                  .populate("Accepetd_By", "Name avatar _id");
                  io.emit('setallGameList',responseCb(true,'sucess',newGames))
                  io.emit('setRequestBattle', responseCb(true,'success',gameUpdate));
                  return;
              } else {
                  removeData(game.Created_by.toString())
                  removeData(game.Accepetd_By.toString())
                  socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'No game found',null));
                  return;
              }

          } else {
              removeData(game.Created_by.toString())
              removeData(game.Accepetd_By.toString())
              await RunningGame.findOneAndUpdate({ _id: gameId, lock: true },
                  { $set: { lock: false } },
                  { returnOriginal: false });
                  socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'No game found',null));
                  return;
          }
      } else {
          await RunningGame.findOneAndUpdate({ _id: gameId, lock: true },
              { $set: { lock: false } },
              { returnOriginal: false });
              socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'No game found',null));
              return;
      }
  });
};

// own ludo
exports.requestOwnGameType = (socket, io, liveUsers) => {
  if (socket.listenerCount('requestOwnGameType') > 0) {
      return;
  }

  socket.on('requestOwnGameType', async (userId, gameId,body) => {
      const user = await User.findById(userId);
      const socketId1 = liveUsers.get(userId)
      const game = await RunningGame.findOneAndUpdate(
          { _id: gameId, lock: false },
          { $set: { lock: true } },
          { returnOriginal: false }
      );

      if (!game) {
        socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Conflict detected - please try again.',null));
        return;
      }

      setTimeout(async (GameID) => {
          await RunningGame.findOneAndUpdate(
              { _id: GameID, lock: true },
              { $set: { lock: false } },
              { returnOriginal: false }
          );
      }, 4000, gameId);

      if (await checkBothValues(game.Created_by.toString(), game.Accepetd_By.toString())) {
        socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Mismatch - Another request in process. - please try again.',null));
        return;
      }

      const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));

      if ( user.hold_balance < 0 || mismatchValue != 0) {
          removeData(game.Created_by.toString());
          removeData(game.Accepetd_By.toString());
          socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Game Mismatch Exist. Please connect with support',null));
          return;
      }

      if (game.Created_by == userId && game.Status == "requested") {
          if (user.Wallet_balance < game.Game_Ammount) {
            socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'Low wallet balance.',null));
            return;
          }
          let genNum = createUniqueNumberGenerator();
          const Room_code = genNum().toString();

          if (game && Room_code && Room_code != null) {
              const game1 = await RunningGame.findByIdAndUpdate(gameId, { Status: 'running' }).where("Status").equals('requested').where("Accepetd_By").ne(null);

              if (game1) {
                  game1.Room_code = Room_code;
                  const { Winner_closingbalance, Loser_closingbalance } = await deduct_wallet(game1.Accepetd_By, game1.Created_by, game1.Game_Ammount, game1, io, liveUsers);
                  game1.Winner_closingbalance = Winner_closingbalance; 
                  game1.Loser_closingbalance = Loser_closingbalance;
                  await prevRequested(game.Created_by, game.Accepetd_By);
                  await prevCreated(game.Created_by, game.Accepetd_By);
                  game1.lock = false;
                  await game1.save();

                  const gameUpdate = await RunningGame.findById(gameId)
                      .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
                      .populate("Created_by", "Name avatar _id")
                      .populate("Accepetd_By", "Name avatar _id")
                      .populate("Winner", "Name avatar _id");
                  removeData(game.Created_by.toString())
                  removeData(game.Accepetd_By.toString())
                  io.emit('setRequestBattle', responseCb(true,'success',gameUpdate));
                  return;
              } else {
                  removeData(game.Created_by.toString())
                  removeData(game.Accepetd_By.toString())
                  socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'No game found',null));
                  return;
              }

          } else {
              removeData(game.Created_by.toString())
              removeData(game.Accepetd_By.toString())
              await RunningGame.findOneAndUpdate({ _id: gameId, lock: true },
                  { $set: { lock: false } },
                  { returnOriginal: false });
                  socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'No game found',null));
                  return;
          }
      } else {
          await RunningGame.findOneAndUpdate({ _id: gameId, lock: true },
              { $set: { lock: false } },
              { returnOriginal: false });
              socketId1 && io.to(socketId1).emit('setRequestBattle',responseCb(false,'No game found',null));
              return;
      }
  });
};

// user battle by id
exports.Battle = async (socket, io, liveUsers) => {
  if (socket.listenerCount('requestBattle') > 0) {
      return;
  }

  socket.on('requestBattle', async (userId, gameId) => {
      try {
          const [userData, game] = await Promise.all([
              User.findById(userId),
              RunningGame.findOneAndUpdate(
                  { _id: gameId, lock: false },
                  { $set: { lock: true } },
                  { returnOriginal: false }
              )
          ]);

          if (!game) {
              emitErrorMessage(userId, "Conflict detected - please try again.",liveUsers,io);
              return;
          }

          setTimeout(async () => {
              await RunningGame.findOneAndUpdate(
                  { _id: gameId, lock: true },
                  { $set: { lock: false } }
              );
          }, 4000);

          const mismatchValue = calculateMismatchValue(userData);

          if (mismatchValue !== 0 || userData.hold_balance < 0) {
              const errorMessage = mismatchValue !== 0 ? "Game Mismatch Exist. Please connect with support" : "Wallet balance on hold. Please complete your game or connect with support";
              emitErrorMessage(userId, errorMessage,liveUsers,io);
              return;
          }

          if (game.Created_by == userId && game.Status == "requested") {
              if (userData.Wallet_balance < game.Game_Ammount) {
                  emitErrorMessage(userId, "low wallet balance.",liveUsers,io);
                  return;
              }

              const updatedGame = await startRunningGame(userId, gameId, game, io, liveUsers);
              if (!updatedGame) {
                  emitErrorMessage(userId, "No game found",liveUsers,io);
                  return;
              }

              return;
          } else {
              await RunningGame.findOneAndUpdate(
                  { _id: gameId, lock: true },
                  { $set: { lock: false } }
              );
              emitErrorMessage(userId, "No game found",liveUsers,io);
              return;
          }
      } catch (error) {
          console.error("Error in requestBattle:", error);
          // Handle error
      }
  });
};

function emitErrorMessage(userId, message,liveUsers,io) {
  const socketId = liveUsers.get(userId);
  io.to(socketId).emit("setRequestBattle", responseCb(false, message, null));
}

function calculateMismatchValue(userData) {
  return userData.Wallet_balance - (((userData.wonAmount - userData.loseAmount) + userData.totalDeposit + userData.referral_earning + userData.totalBonus) - (userData.totalWithdrawl + userData.referral_wallet + userData.withdraw_holdbalance + userData.hold_balance + userData.totalPenalty));
}

async function startRunningGame(userId, gameId, game, io, liveUsers) {
  const updatedGame = await RunningGame.findByIdAndUpdate(gameId, { Status: "running" })
      .where("Status")
      .equals("requested")
      .where("Accepetd_By")
      .ne(null)
      .populate("Created_by", "Name avatar _id")
      .populate("Accepetd_By", "Name avatar _id")
      .populate("Winner", "Name avatar _id");

  if (updatedGame) {
      updatedGame.Room_code = 0;
      const { Winner_closingbalance, Loser_closingbalance } = await deduct_wallet(updatedGame.Accepetd_By, updatedGame.Created_by, updatedGame.Game_Ammount, updatedGame, io, liveUsers);
      updatedGame.Winner_closingbalance = Winner_closingbalance;
      updatedGame.Loser_closingbalance = Loser_closingbalance;
      await updatedGame.save();

      const gameUpdate = await RunningGame.findById(gameId)
          .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
          .populate({ path: "Created_by", select: "Name avatar _id", options: { lean: true } })
          .populate({ path: "Accepetd_By", select: "Name avatar _id", options: { lean: true } })
          .populate({ path: "Winner", select: "Name avatar _id", options: { lean: true } })
          .lean();

      removeData(game.Created_by.toString());
      removeData(game.Accepetd_By.toString());

      io.emit("setRequestBattle", responseCb(true, "Match Started", gameUpdate));
      return updatedGame;
  } else {
      removeData(game.Created_by.toString());
      removeData(game.Accepetd_By.toString());
      return null;
  }
}


exports.getUserBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('getUserBattle') > 0) {
        return;
    }
    socket.on('getUserBattle', async (userId, gameId) => {
        
        let battle;
        battle = await RunningGame.findById(gameId)
          .populate("Created_by", "Name avatar _id hold_balance")
          .populate("Accepetd_By", "Name avatar _id hold_balance")
          .populate("Winner", "Name avatar _id")
          .populate("action_by");
      
        if (!battle) {
          battle = await Game.findById(gameId)
            .populate("Created_by", "Name avatar _id hold_balance")
            .populate("Accepetd_By", "Name avatar _id hold_balance")
            .populate("Winner", "Name avatar _id")
            .populate("action_by");
        }
        const socketId = liveUsers.get(battle?.Created_by?.id);
        const socketId2 = liveUsers.get(battle?.Accepetd_By?.id);
        
        
        if (battle) {
          io.to(socketId).emit("setGetUserBattle", responseCb(true, "success", battle));
          io.to(socketId2).emit("setGetUserBattle", responseCb(true, "success", battle));
          return
        }
        io.to(socketId).emit("setGetUserBattle", responseCb(true, "No Game Found", null));
        return
    });
};

// user battle by id
exports.generateRoomCode = (socket, io, liveUsers) => {
    if (socket.listenerCount('generateRoomCode') > 0) {
        return;
    }
    socket.on('generateRoomCode', async (userId,gameId ,body) => {
    
    const updatesetting = await SiteSettings.findOne({});
    const game = await RunningGame.findOne({_id: gameId,Room_code: "0"});
    const socketId = liveUsers.get(game?.Created_by?.toString());
    const socketId2 = liveUsers.get(game?.Accepetd_By?.toString())
  if (game === null) {
    // const addActivityaa = new Activity({
    //   User_id: userId,
    //   Req_type: "fraud",
    //   txn_msg:
    //     body.Room_code +
    //     " not valid. roomcode set again, game Id " +
    //     gameId +
    //     "",
    //   actionBy: gameId,
    //   ip: "192.168.0.0",
    //   createdAt: currdate(),
    // });
    // await addActivityaa.save();
    io.to(socketId).emit("setGenerateRoomCode", responseCb(false, "Roomcode already added. Please reload page", null));
    return
  }

  let invalidRoomcodeMsg = "";

  if (updatesetting?.isLudokingPopularroomcode) {
    const options = {
      method: "GET",
      url: `https://api.ludoadda.co.in/apiv2.php?uname=TWlraQ==&roomtype=${body.Room_code}`,
    };
    const response = await axios.request(options);
    const roomcodeData = response?.data;

    if (
      roomcodeData?.type.trim() == "room not found" &&
      game.Game_type !== "LudoSnake"
    ) {
      invalidRoomcodeMsg = "Invalid roomcode. Check and try again.";
    } else if (
      roomcodeData?.type.trim() === "popular" ||
      roomcodeData?.type.trim() === "voice mode"
    ) {
      // const addActivityaa1 = new Activity({
      //   User_id: userId,
      //   Req_type: "fraud",
      //   txn_msg:
      //     body.Room_code +
      //     " not valid. popular roomcode, game Id " +
      //     userId +
      //     "",
      //   actionBy: userId,
      //   ip: "192.168.0.0",
      //   createdAt: currdate(),
      // });
      // await addActivityaa1.save();
      invalidRoomcodeMsg = `You can't use ${roomcodeData?.type.trim()} roomcode`;
    }
  }

  if (invalidRoomcodeMsg) {
    io.to(socketId).emit("setGenerateRoomCode", responseCb(false, invalidRoomcodeMsg, null));
    return;
  }

  if (
    game.Game_type !== "LudoSnake" &&
    game.Game_type !== "Ludo Popular" &&
    game.Game_type !== "ludoClassicManual" &&
    game.Game_type !== "ludoClassicRich"
  ) {
    io.to(socketId).emit("setGenerateRoomCode", responseCb(false, "Set Roomcode is temporary disabled", null));
    return;
  }

  if (game.Created_by == userId && game.Status == "running") {
    const game1 = await RunningGame.findByIdAndUpdate(
      gameId,
      { Room_code: body.Room_code },
      { new: true }
    )
      .populate("Created_by", "Name avatar _id")
      .populate("Accepetd_By", "Name avatar _id")
      .populate("Winner", "Name avatar _id");

    
      if (userId === game1.Created_by._id.toString() || userId === game1.Accepetd_By._id.toString()) {
        socketId && io.to(`${socketId}`).emit("setGenerateRoomCode", responseCb(true,'success',game1));
        socketId2 && io.to(`${socketId2}`).emit("setGenerateRoomCode",responseCb(true,'success',game1));
        return;
      }
    return 
  } else {
    socketId && io.to(`${socketId}`).emit("setGenerateRoomCode", responseCb(true,"Room status changed. Maybe opponent cancelled the match.",game));
    return;
  }
    });
};
// result api user


// battle result admin
// exports.battleResultAdmin = (socket, io, liveUsers) => {
//   if (socket.listenerCount('battleResultAdmin') > 0) {
//       console.log('Event listener for battleResultAdmin is already attached.');
//       return;
//   }
//   socket.on('battleResultAdmin', async (userId,gameId,body) => {
//   const socketId = liveUsers.get(userId)
//   const socketId2 = liveUsers.get(userId)


//   const session = await mongoose.startSession();
//   session.startTransaction();

//   // Check if the game result is already posted
//   const existNew = await Game.findOne({ _id: gameId });
//   if (existNew) {
//       await RunningGame.findByIdAndDelete(gameId);
//       await session.commitTransaction();
//       session.endSession();
//       socketId && io.to(`${socketId}`).emit('setBattleResultAdmin',(responseCb(false,'Result Already Posted.',null)))
//       return;
//   }

//   // Find the running game by ID and populate creator and acceptor fields
//   const game = await RunningGame.findOne({ _id: gameId })
//       .populate("creator", "Name _id firebaseToken")
//       .populate("acceptor", "Name _id firebaseToken");

//   // Check if both creator and acceptor are in a running game
//   if (await checkBothValues(game.Created_by.toString(), game.Accepetd_By.toString())) {
//     socketId && io.to(`${socketId}`).emit('setBattleResultAdmin',(responseCb(false,'Mismatch - Another request in process. Please try again.',null)))
//     return;
//   }

//   const reqUser = userId;
//   const winner = body.winner;
//   // Determine winner and loser
//   if (game.Created_by.toString() === winner.toString()) {
//       game.Creator_Status = 'winn';
//       game.Acceptor_status = 'lose';
//   } else if (game.Accepetd_By.toString() === winner.toString()) {
//       game.Creator_Status = 'lose';
//       game.Acceptor_status = 'winn';
//   }

//   game.Status_Update_By = reqUser;
//   game.Status = 'completed';
//   game.Table_id = game._id;
//   const updateResult = new Game(game.toObject());

//   if (updateResult !== null) {
//       const isCreatorWinner = updateResult.Creator_Status === 'winn' && updateResult.Acceptor_status === 'lose';

//       // Calculate winning amount and admin earnings
//       const { winnAmount, earnAdmin } = await adminProfit(updateResult.Game_Ammount, isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By,updateResult._id);

//       // Update wallet balances and transactions
//       await update_wallet(updateResult,isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By, isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by, updateResult.Game_Ammount, winnAmount, isCreatorWinner ? updateResult.creatorWithdrawDeducted : updateResult.acceptorWithdrawDeducted, updateResult._id, io, liveUsers);
//       await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, isCreatorWinner ? 'I Win' : 'I Lose');
//       await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, isCreatorWinner ? 'I Lose' : 'I Win');
//       await adminEaring(isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by, earnAdmin, userId);

//       // Update game result details
//       updateResult.Winner = isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By;
//       // const user1 = await User.findById(isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By);
//       // const user2 = await User.findById(isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by)
//       updateResult.winnAmount = winnAmount;
//       // updateResult.Winner_closingbalance = user1.Wallet_balance;
//       // updateResult.Loser_closingbalance = user2.Wallet_balance

//       updateResult.action_by = userId;
//       updateResult.actionby_Date = Date.now();
      

//       // Save updated game result
//       await updateResult.save();
      

    
//       await RunningGame.findByIdAndDelete(game._id);
//       await session.commitTransaction();

//       const globalTempData = await globalTempDataSuccess(updateResult.Game_Ammount);
//       // await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTempData);
//       // await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTempData);

//       session.endSession();
//       for (const [user, socketId] of liveUsers.entries()) {
//         if (user === updateResult.Created_by.toString()) {

//           socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true,'success',updateResult));
//         } else if (user === updateResult.Accepetd_By.toString()) {

//           socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true,'success',updateResult));
//         }
//         io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//         const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
//         .populate("Accepetd_By", "Name avatar _id");
//         // io.emit('setallGameList',responseCb(true,'sucess',newGames))
//         // io.emit('setBattleResultAdmin', responseCb(true,'success',updateResult))
//         socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true,'success',updateResult));

//       }
//       return;
//   } else {
//       if (session.inTransaction()) {
//           await session.abortTransaction();
//       }
//       session.endSession();
//       socketId && io.to(socketId).emit(responseCb(false, 'Invalid game. Aborted!', null))
//       return;
//   }
  
//   });
// };

// user running battles
exports.runningBattles = (socket, io, liveUsers) => {
  if (socket.listenerCount('runningBattles') > 0) {
      return;
  }
  socket.on('runningBattles', async (userId) => {
    const socketId = liveUsers.get(userId);
      const game = await RunningGame.find({
        Status: { $in: ["running", "pending", "conflict"] },
      })
        .populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id")
        .populate("Winner", "Name avatar _id");
    
      if (game && game.length > 0) {
        socketId && io.to(socketId).emit("setRunningBattles",responseCb(true, "success", game));
        return;
      } else {
        socketId && io.to(socketId).emit("setRunningBattles",responseCb(true, "success", null));
        return;
      }
  });
};

// user game history
exports.userGameHistory = (socket, io, liveUsers) => {
  if (socket.listenerCount('userGameHistory') > 0) {
      return;
  }
  socket.on('userGameHistory', async (userId,que) => {
  const socketId = liveUsers.get(userId)
  const PAGE_SIZE = parseInt(que._limit) || 10;
  const page = parseInt(que.page) || 0;

  const total = await Game.countDocuments({
    $or: [{ Created_by: userId }, { Accepetd_By: userId }],
  });

  const data = await Game.find({
    $or: [{ Created_by: userId }, { Accepetd_By: userId }],
  })
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id")
    .sort({ updatedAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * page);

  let resp = {
    totalEntries: total,
    totalPages: Math.ceil(total / PAGE_SIZE),
    currentPage: page + 1,
    data,
    status: true,
    msg: "success",
  }
  socketId && io.to(socketId).emit('setUserGameHistory',resp)
  });
};
function getRandomMultipleOf50(min = 50, max = 2000) {
  if (min % 50 !== 0 || max % 50 !== 0) {
      throw new Error("Both min and max values must be multiples of 50");
  }

  const minMultiplier = min / 50;
  const maxMultiplier = max / 50;

  const randomMultiplier = Math.floor(Math.random() * (maxMultiplier - minMultiplier + 1)) + minMultiplier;

  return randomMultiplier * 50;
}

function calculateWinPrize(amount) {
  const additionalAmount = (90 / 100) * amount;
  return amount + additionalAmount;
}

function generateRandomString(minLength = 5, maxLength = 8) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const charactersLength = characters.length;

  const length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;

  let result = '';
  for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }

  return result;
}

exports.casualRender = (socket, io, liveUsers) => {
  if (socket.listenerCount('casualRender') > 0) {
      return;
  }

  socket.on('casualRender', async ( numberOfBattles) => {
      const table = [];
      
     
      for (let i = 0; i < numberOfBattles; i++) {
          let gmtAmt = getRandomMultipleOf50();
          let winAmt = calculateWinPrize(gmtAmt);
          
          table.push({
              gameAmt: gmtAmt,
              user1: generateRandomString(),
              user2: generateRandomString(),
              winAmont: winAmt
          });
      }
      io.emit('setCasualRender', { status: true, msg: "success", data: table });
  });
};


async function deduct_wallet(user1_id, user2_id, gameAmount, Game, io, liveUsers) {
  const [user1, user2] = await Promise.all([
    User.findById(user1_id),
    User.findById(user2_id)
  ]);

     const adjustWithdrawAmount = (user, amount) => {
      const availableBalance = user.Wallet_balance - user.withdrawAmount;
      if (availableBalance >= amount) {
        // Deduct from wallet balance
        user.Wallet_balance -= amount;
        return 0; 
      } else {
        // Deduct the deficit from withdrawAmount
        const deficit = amount - availableBalance;
        user.Wallet_balance -= amount;
        user.withdrawAmount -= deficit;
        return deficit; 
      }
    };
    
     user2.hold_balance += gameAmount;
     user1.hold_balance += gameAmount;
  
    const user1WithdrawDeducted = adjustWithdrawAmount(user1, gameAmount);
    const user2WithdrawDeducted = adjustWithdrawAmount(user2, gameAmount);
    
    Game.acceptorWithdrawDeducted = user1WithdrawDeducted;
    Game.creatorWithdrawDeducted = user2WithdrawDeducted;

  
Game.creatorClosingBalance = user2.Wallet_balance;
Game.acceptorClosingBalance = user1.Wallet_balance;
  await Promise.all([
    user1.save(),
    user2.save(),
    Game.save()
  ]);

  for (const [user, socketId] of liveUsers.entries()) {
    if (user === user2_id.toString()) {
      socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user2));
    } else if (user === user1_id.toString()) {
      socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user1));
    }
  }

  // const activityData = {
  //   User_id: user1._id,
  //   Req_type: "game",
  //   txn_msg: `${user1.Name} hold_balance added 2, gameId: ${Game._id}.| withdrawAmount: ${user1.withdrawAmount} current hold balance ${user1.hold_balance} Wallet_balance:${user1.Wallet_balance}`,
  //   actionBy: "63998a90bb964a22ec8b0e11",
  //   ip: '192.168.0.0',
  //   createdAt: currdate()
  // };

  // const activityData2 = {
  //   User_id: user2._id,
  //   Req_type: "game",
  //   txn_msg: `${user2.Name} hold_balance added 2, gameId: ${Game._id}.| withdrawAmount: ${user2.withdrawAmount} current hold balance ${user2.hold_balance} Wallet_balance:${user2.Wallet_balance}`,
  //   actionBy: "63998a90bb964a22ec8b0e11",
  //   ip: '192.168.0.0',
  //   createdAt: currdate()
  // };

  // await Promise.all([
  //   new Activity(activityData).save(),
  //   new Activity(activityData2).save()
  // ]);

  return { Winner_closingbalance: user1.Wallet_balance, Loser_closingbalance: user2.Wallet_balance };
}

// async function handleActivity(user,reqType, txnMsg, session,remoteAdr) {
//     const addActivity = new Activity({
//         User_id: user,
//         Req_type: reqType,
//         txn_msg: txnMsg,
//         actionBy: user,
//         ip: remoteAdr,
//         createdAt: currdate(),
//     });
//     await addActivity.save();
//     if(session){
//       await session.commitTransaction();
//       session.endSession();
//     }
//   }

async function globalTempDataCancel() {
    let globalData = await GlobalTemporayData.findOne(
      { createdAt: { $gte: todayDate() } });
    if (globalData) {
      globalData.totalgames += 1;
      globalData.games_cancel += 1;
      await globalData.save();
    } else {
      const globalData1 = new GlobalTemporayData({
        totalgames: 1,
        games_cancel: 1
      });
      await globalData1.save();
    }
    return globalData;
  }

async function globalTempDataSuccess (gameAmt) {
    let globalData = await GlobalTemporayData.findOne(
      { createdAt: { $gte: todayDate() } });
  
    if (globalData) {
      globalData.totalgames += 1;
      globalData.games_success += 1;
      globalData.games_total_amount += gameAmt;
  
      await globalData.save();
    } else {
      const globalData1 = new GlobalTemporayData({
        totalgames: 1,
        games_success: 1,
        games_total_amount: gameAmt,
      });
      await globalData1.save();
    }
    return globalData;
  }
  
async function useTempDataForSuccess(userId,gameAmt,globalTemp){
    let userTempData = await User_t_data.findOne({
      User_id: userId,
      createdAt: { $gte: todayDate() }
    });
  
    if (userTempData) {
      userTempData.totalgames += 1;
      userTempData.games_success += 1;
      userTempData.games_total_amount += gameAmt;
      await userTempData.save();
    } else {
      const userTempData = new User_t_data({
        User_id: userId,
        GlobalTemporayData_id: globalTemp._id,
        totalgames: 1,
        games_success: 1,
        games_total_amount: gameAmt,
      });
      await userTempData.save();
    }
  }
  
async function userTempDataForCancel(userId,globalTemp){
    let userTempData = await User_t_data.findOne({
      User_id: userId,
      createdAt: { $gte: todayDate() }
    });
  
    if (userTempData) {
      userTempData.totalgames += 1;
      userTempData.games_cancel += 1;
      await userTempData.save();
    } else {
      const userTempData = new User_t_data({
        User_id: userId,
        GlobalTemporayData_id: globalTemp._id,
        totalgames: 1,
        games_cancel: 1
      });
      await userTempData.save();
    }
   }
  
async function update_wallet(updateResult,winID, loseID, gameAmount, winnAmount, deductedWithdrawl, gameId, io, liveUsers) {
    // Update winner's wallet balance, withdraw amount, and hold balance
    const winner = await User.findByIdAndUpdate(winID, {
        $inc: { 'Wallet_balance': winnAmount + gameAmount, 'withdrawAmount': winnAmount + gameAmount, 'hold_balance': -gameAmount }
    }, { new: true });

    const temp1 = await Temp({
      amount: gameAmount,
      status: 'win',
      closing_balance: winner.Wallet_balance,
      Req_type: "game",
      user: winID,
      battleId:gameId
    });

    // Log activity for winner
    // await Activity.create({
    //     User_id: winner._id,
    //     Req_type: "game",
    //     txn_msg: `${winner.Name} hold_balance restore proceed on result 5, gameId: ${gameId}. current hold balance ${winner.hold_balance} Wallet_balance:${winner.Wallet_balance}`,
    //     actionBy: "63998a90bb964a22ec8b0e11",
    //     ip: '192.168.0.0',
    //     createdAt: currdate(),
    // });

    // Update loser's hold balance
    const losser = await User.findByIdAndUpdate(loseID, {
        $inc: { 'loseAmount': gameAmount, 'hold_balance': -gameAmount }
    }, { new: true });

    const temp2 = await Temp({
      amount: gameAmount,
      status: 'loss',
      closing_balance: losser.Wallet_balance,
      Req_type: "game",
      user: loseID,
      battleId:gameId
    });
    updateResult.Winner_closingbalance = winner.Wallet_balance;
    updateResult.Loser_closingbalance = losser.Wallet_balance;
    await updateResult.save()
    await temp1.save()
    await temp2.save()

    // Log activity for loser
    // await Activity.create({
    //     User_id: losser._id,
    //     Req_type: "game",
    //     txn_msg: `${losser.Name} hold_balance restored on result 5, gameId: ${gameId}. current hold balance ${losser.hold_balance} Wallet_balance:${losser.Wallet_balance}`,
    //     actionBy: "63998a90bb964a22ec8b0e11",
    //     ip: '192.168.0.0',
    //     createdAt: currdate(),
    // });

    // Emit updated profiles to live users
    for (const [user, socketId] of liveUsers.entries()) {
        if (user === winID.toString()) {
            socketId && io.to(`${socketId}`).emit('setProfile', winner);
        } else if (user === loseID.toString()) {
            socketId && io.to(`${socketId}`).emit('setProfile', losser);
        }
    }
}

  
async function Transaction(user1, user2, amount, remark) {
    const transac = new myTransaction({
        User_id: user1,
        User2_id: user2,
        amount: amount,
        Remark: remark
    });
    await transac.save()
  }
  
async function adminEaring(loseId, amount, GameId) {
    const admin = new AdminEaring({
        Earned_Form: loseId,
        Ammount: amount,
        Game_id: GameId
    })
  
    await admin.save()
  }
  
async function adminProfit(gameAmount, winID,battle_id) {
    let updatesetting = await SiteSettings.findOne({});
    const winner = await User.findById(winID);
    let referralPer = 0;
    let commissionRange = updatesetting.commissionRangeludo?updatesetting.commissionRangeludo:5
    if (winner.referral && updatesetting.isReferral ) {
  
        referralPer = updatesetting.referralCommission ? updatesetting.referralCommission : 0;
        const referralUser = await User.find({ referral_code: winner.referral });
        const referralTxn = new ReferralHis();
        referralTxn.referral_code = winner.referral;
        referralTxn.earned_from = winID;
        referralTxn.amount = gameAmount * ( referralPer / 100);
        referralUser[0].referral_earning += gameAmount * (referralPer / 100);
        referralUser[0].referral_wallet += gameAmount * (referralPer / 100);
        referralTxn.closing_balance = referralUser[0].referral_wallet;
        referralTxn.battleId = battle_id;
        await referralTxn.save();
        await referralUser[0].save();
    }
    let profit = null;
    profit = gameAmount * commissionRange / 100;
    profit = profit * 2
    winner.wonAmount += (gameAmount - profit);
    await winner.save();
    let referralAmount = gameAmount * (referralPer / 100);
    let winnAmount = gameAmount - profit;
    let earnAdmin = profit - referralAmount;
    
    let globalData = await GlobalTemporayData.findOne(
     {createdAt: { $gte: todayDate()}});
    
    if (globalData) {
    globalData.admin_commision += earnAdmin;
    globalData.refer_commision += referralAmount;
    
    await globalData.save();
  } else {
    const globalData1 = new GlobalTemporayData({
      admin_commision: earnAdmin,
      refer_commision: referralAmount,
      
    });
    await globalData1.save();
  }
    return { winnAmount: winnAmount, earnAdmin: earnAdmin };
  }
