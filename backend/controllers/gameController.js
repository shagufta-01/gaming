const multer = require("multer");
const catchAsync = require("./../utils/catchAsync");
const AppError = require("../utils/appError");
const Game = require("../schema/games");
const User = require("../schema/user");
const RunningGame = require("../schema/runningGame");
const helper = require("../utils/commonService");
const GlobalTemporayData = require('../schema/transaction/globalTempData');
const User_t_data = require('../schema/transaction/userTempData')
const {checkBothValues,removeData} = require('../utils/commonService');
const SiteSettings = require("../schema/settings");
const axios = require("axios");
const { liveUsers } = require("../socketServer");
const Activity = require("../schema/activity");
const ReferralHis = require("../schema/referral");
const myTransaction = require("../schema/myTransaction");
const AdminEaring = require("../schema/adminEarnings");
const {responseCb,prevRequested,prevCreated} = require("./../utils/commonService");
const Temp = require('../schema/temp/temp')
const {uploadFile} = require('../bucket')
const mongoose = require('mongoose')
const roomCode = 'matter21403'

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

exports.createChallange = catchAsync(async (req, res) => {
  const { Game_type, Game_Ammount } = req.body;
  if (!req.user) {
    return res.status(401).send(helper.responseCb(false, "Unauthorized", null));
  }

  const user = await User.findById(req.user.id).select("Wallet_balance -_id");
  if (!user) {
    return res
      .status(404)
      .send(helper.responseCb(false, "User not found", null));
  }

  const minAmount =
    Game_type === "ludoClassicManual"
      ? 50
      : Game_type === "ludoClassicRich"
      ? 550
      : 50;
  const maxAmount = Game_type === "ludoClassicRich" ? 200000 : 200000;

  if (Game_Ammount < minAmount || Game_Ammount > maxAmount) {
    return res
      .status(400)
      .send(
        helper.responseCb(
          false,
          `Game amount should be between ${minAmount} and ${maxAmount}`,
          null
        )
      );
  }
  if (Game_Ammount % 50 !== 0) {
    return res
      .status(400)
      .send(helper.responseCb(false, "Set Battle in denomination of 50", null));
  }
  if (user.Wallet_balance < Game_Ammount) {
    return res
      .status(400)
      .send(helper.responseCb(false, "Insufficient balance", null));
  }

  const prevGameCount = await RunningGame.countDocuments({
    $or: [
      {
        $or: [
          { Status: "requested", Created_by: req.user.id },
          { Status: "requested", Accepetd_By: req.user.id },
        ],
      },
      {
        $or: [
          { Status: "conflict", Created_by: req.user.id, Creator_Status: null },
          {
            Status: "conflict",
            Accepetd_By: req.user.id,
            Acceptor_status: null,
          },
        ],
      },
      {
        $or: [
          { Status: "pending", Created_by: req.user.id, Creator_Status: null },
          {
            Status: "pending",
            Accepetd_By: req.user.id,
            Acceptor_status: null,
          },
        ],
      },
      {
        $or: [
          { Status: "running", Created_by: req.user.id },
          { Status: "running", Accepetd_By: req.user.id },
        ],
      },
    ],
  });

  if (prevGameCount >= 2) {
    return res
      .status(400)
      .send(
        helper.responseCb(false, "You can set a maximum of 2 battles.", null)
      );
  }

  const sameGameCount = await RunningGame.countDocuments({
    $or: [
      {
        $and: [
          { Status: "new" },
          { Created_by: req.user.id },
          { Game_Ammount },
        ],
      },
      {
        $and: [
          { Status: "requested" },
          { Created_by: req.user.id },
          { Game_Ammount },
        ],
      },
      {
        $and: [
          { Status: "running" },
          { Created_by: req.user.id },
          { Game_Ammount },
        ],
      },
    ],
  });

  if (sameGameCount > 0) {
    return res
      .status(400)
      .send(
        helper.responseCb(
          false,
          "You cannot create a challenge with the same amount.",
          null
        )
      );
  }

  const newGameCount = await RunningGame.countDocuments({
    Status: "new",
    Created_by: req.user.id,
  });
  if (newGameCount >= 2) {
    return res
      .status(400)
      .send(helper.responseCb(false, "You have already enrolled.", null));
  }

  const game = new RunningGame({
    Game_type,
    Game_Ammount,
    Created_by: req.user.id,
  });
  await game.save();

  const io = req.app.get("socketio");
  const status1 = await RunningGame.findById(game._id)
    .select(
      "Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen"
    )
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id");

  io.emit("setCreateBattle", {status:true,msg:"success",data:status1});

  res.status(201).send(helper.responseCb(true, "success", game));
});

exports.acceptChallange = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");
  const game = await RunningGame.findOneAndUpdate(
    { _id: req.params.id, lock: false },
    { $set: { lock: true } },
    { new: true }
  );
  if (!game) {
    return res.status(400).send(helper.responseCb(false,'Conflict detected - please try again.',null))
  }

  const user = req.user;
  if (!user) {
    return res.status(400).send(helper.responseCb(false,'Invalid request. Please login.',null))
  }

  const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));

  if (mismatchValue !== 0) {
    return res.status(400).send(helper.responseCb(false,'Game Mismatch Exist. Please connect with support.',null))
  } else if (user.hold_balance < 0) {
      return res.status(400).send(helper.responseCb(false,'Wallet balance on hold. Please complete your game or connect with support',null))
  }

  const prevGameCount = await RunningGame.countDocuments({
    $or: [
      { Status: "running", Created_by: user.id },
      { Status: "running", Accepetd_By: user.id },
    ],
  });
  if (prevGameCount > 0) {
    game.lock = false;
    await game.save();
    return res.status(400).send(
      helper.responseCb(false, "You already playing a game", null)
    );
  }
  if (
    game.Status !== "new" ||
    game.Accepetd_By ||
    game.Status === "cancelled" ||
    game.Status === "completed" ||
    game.Status === "running"
  ) {
    return res
      .status(400)
      .send(
        helper.responseCb(false, "Battle assigned to another player", null)
      );
  }

  // const conditions = { Accepetd_By: game.Created_by, Status: "requested", lock: false };
  // await RunningGame.deleteMany(conditions);
  if (user.Wallet_balance < game.Game_Ammount) {
    game.lock = false;
    await game.save();
    return res
      .status(400)
      .send(helper.responseCb(false, "Insufficient balance", null));
  }

  const existingGameCount = await RunningGame.countDocuments({
    $or: [
      { Status: "conflict", Created_by: user.id, Creator_Status: null },
      { Status: "conflict", Accepetd_By: user.id, Acceptor_status: null },
      { Accepetd_By: user.id, Status: "running" },
      { Created_by: user.id, Status: "running" },
      { Created_by: user.id, Status: "pending", Creator_Status: null },
      { Accepetd_By: user.id, Status: "pending", Acceptor_status: null },
      { Created_by: user.id, Status: "requested" },
      { Accepetd_By: user.id, Status: "requested" },
    ],
  });

  if (existingGameCount === 0 && game.Created_by !== user.id) {
    game.Accepetd_By = user.id;
    game.Acceptor_by_Creator_at = Date.now();
    game.Status = "requested";
    game.lock = false;
    await game.save();

    const challangeAccept = await RunningGame.findById(game._id)
      .select(
        "Accepetd_By Created_by Status Game_type Game_Ammount Acceptor_seen"
      )
      .populate("Created_by", "Name avatar _id")
      .populate("Accepetd_By", "Name avatar _id")
      .populate("Winner", "Name avatar _id");

    io.emit("challangeAccept", challangeAccept);
    return res
      .status(200)
      .send(helper.responseCb(true, "Challenge accepted", null));
  } else {
    game.lock = false;
    await game.save();
    return res
      .status(400)
      .send(helper.responseCb(false, "You have already enrolled", null));
  }
});


exports.updateChallange = catchAsync(async (req, res) => {
  const game = await RunningGame.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  })
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id");

  const io = req.app.get("socketio");
  io.emit("acceptor_seen_game", game);

  res.send(helper.responseCb(true, "success", game));
});

exports.deleteBattle = catchAsync(async (req, res, next) => {
  const game = await RunningGame.findById(req.params.id);
  if (!game) {
    return res
      .status(404)
      .send(responseCb(false, "Game not found", null));
  }

  if (game.Status === "requested") {
    return res
      .status(400)
      .send(
       responseCb(
          false,
          "Other user requested for this game. Please refresh.",
          null
        )
      );
  }

  await RunningGame.findByIdAndDelete(req.params.id);

  const io = req.app.get("socketio");
  io.emit("deletebat", req.params.id);

  res.status(200).send(responseCb(false, "deleted successfully", null));
});

exports.rejectBattle = catchAsync(async (req, res) => {
  const game = await RunningGame.findById(req.params.id);
  if (game && game.Status === "requested") {
    const user = await User.findById(req.user.id);
    if (user.id == game.Created_by || user.id == game.Accepetd_By) {
      const updatedGame = await RunningGame.findByIdAndUpdate(
        req.params.id,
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

      const io = req.app.get("socketio");
      io.emit("gameUpdate", updatedGame);

      setTimeout(
        async (ID) => {
          const battle = await RunningGame.findById(ID);
          if (battle && battle.Status === "new") {
            await RunningGame.findByIdAndDelete(ID);
            io.emit("deletebat", ID);
          }
        },
        120000,
        req.params.id
      );

      res.status(200).send(helper.responseCb(true, "success", updatedGame));
    } else {
      res.status(403).send(helper.responseCb(false, "Forbidden", null));
    }
  } else {
    res
      .status(400)
      .send(helper.responseCb(false, "Invalid status or no game found", null));
  }
});

exports.totalGameUsr = catchAsync(async (req, res) => {
  const userId = req.params.id;

  const data = await Game.find({
    $or: [{ Created_by: userId }, { Accepetd_By: userId }],
  }).countDocuments();
  res.send(helper.responseCb(true, "success", data));
});

exports.userGameHistory = catchAsync(async (req, res) => {
  const userId = req.params.id;
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = parseInt(req.query.page) || 0;
 

   let query = {
                $or: [{ Created_by: userId }, { Accepetd_By: userId }]
            };


    const [totalGame, totalRunningGame, dataGame, dataRunningGame] = await Promise.all([
                Game.countDocuments(query),
                RunningGame.countDocuments(query),
                Game.find(query)
                    .populate("Created_by", "Name avatar _id")
                    .populate("Accepetd_By", "Name avatar _id")
                    .populate("Winner", "Name avatar _id")
                    .sort({ updatedAt: -1 })
                    .limit(PAGE_SIZE)
                    .skip(PAGE_SIZE * (page - 1))
                    .lean(),
                    RunningGame.find(query)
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

  res.send({
    totalPages,
    currentPage: page, // Adding 1 to convert from zero-based to one-based index
    data: sortedData,
    status: true,
    msg: "success",
  });
});


exports.runningBattles = catchAsync(async (req, res) => {
  const game = await RunningGame.find({
    Status: { $in: ["running", "pending", "conflict"] },
  })
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id");

  if (game && game.length > 0) {
    return res.send(helper.responseCb(true, "success", game));
  } else {
    return res.send(helper.responseCb(true, "success", null));
  }
});

exports.requestbattle = catchAsync(async (req, res) => {
  const user = req.user.id;
  const gameId = req.params.id;

  // Lock the game
  const game = await RunningGame.findOneAndUpdate(
    { _id: gameId, lock: false },
    { $set: { lock: true } },
    { returnOriginal: false }
  );
  if (!game) {
    return res.status(200).send(false, "Conflict detected - please try again.");
  }

  // Unlock the game after a timeout
  setTimeout(async () => {
    await RunningGame.findOneAndUpdate(
      { _id: gameId, lock: true },
      { $set: { lock: false } }
    );
  }, 4000);

  // Check for mismatch
  const mismatchValue = req.user.Wallet_balance - (((req.user.wonAmount - req.user.loseAmount) + req.user.totalDeposit + req.user.referral_earning + req.user.totalBonus) - (req.user.totalWithdrawl + req.user.referral_wallet + req.user.withdraw_holdbalance + req.user.hold_balance + req.user.totalPenalty));

  if (mismatchValue !== 0) {
      return res.status(200).send({ status: false, msg: 'Game Mismatch Exist. Please connect with support' });
  } else if (req.user.hold_balance < 0) {
      return res.status(200).send({ status: false, msg: 'Wallet balance on hold. Please complete your game or connect with support' });
  }

  // Check if user is the creator of the game and the status is "requested"
  if (game.Created_by == user && game.Status == "requested") {
    if (req.user.Wallet_balance < game.Game_Ammount) {
      return res
        .status(200)
        .send(helper.responseCb(false, "low wallet balance."));
    }

    // Update game status to "running" if another user accepted the challenge
    const updatedGame = await RunningGame.findByIdAndUpdate(gameId, {
      Status: "running",
    })
      .where("Status")
      .equals("requested")
      .where("Accepetd_By")
      .ne(null);
    if (updatedGame) {
      updatedGame.Room_code = 0;
      const { Winner_closingbalance, Loser_closingbalance } = await deduct_wallet(updatedGame.Accepetd_By, updatedGame.Created_by, updatedGame.Game_Ammount, updatedGame, req);
      updatedGame.Winner_closingbalance = Winner_closingbalance;
      updatedGame.Loser_closingbalance = Loser_closingbalance;
      await helper.prevRequested(game.Created_by, game.Accepetd_By);
      await helper.prevCreated(game.Created_by, game.Accepetd_By);
      updatedGame.lock = false;
      await updatedGame.save();

      const io = req.app.get("socketio");
      const gameUpdate = await RunningGame.findById(gameId)
        .select(
          "Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen"
        )
        .populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id")
        .populate("Winner", "Name avatar _id");
      io.emit("startAccepted", gameUpdate);
      helper.removeData(game.Created_by.toString());
      helper.removeData(game.Accepetd_By.toString());
      return res
        .status(200)
        .send(helper.responseCb(true, "Match Started", updatedGame));
    } else {
      helper.removeData(game.Created_by.toString());
      helper.removeData(game.Accepetd_By.toString());
      return res.status(200).send(helper.responseCb(false, "No game found"));
    }
  } else {
    await RunningGame.findOneAndUpdate(
      { _id: gameId, lock: true },
      { $set: { lock: false } }
    );
    helper.removeData(game.Created_by.toString());
    helper.removeData(game.Accepetd_By.toString());
    return res.status(200).send(helper.responseCb(false, "No game found !"));
  }
});
//
exports.requestGameTypebattle = catchAsync(async (req, res) => {
  const user = req.user.id;
  const io = req.app.get('socketio');

      const game = await RunningGame.findOneAndUpdate(
          { _id: req.params.id, lock: false },
          { $set: { lock: true } },
          { returnOriginal: false }
      );

      if (!game) {
          return res.status(400).send(responseCb(false,'Conflict detected - please try again.',null));
      }

      setTimeout(async (GameID) => {
          await RunningGame.findOneAndUpdate(
              { _id: req.params.id, lock: true },
              { $set: { lock: false } },
              { returnOriginal: false }
          );
      }, 4000, req.params.id);

      if (await checkBothValues(game.Created_by.toString(), game.Accepetd_By.toString())) {
          return res.status(400).send(responseCb(false,'Mismatch - Another request in process. - please try again.',null));
      }

      const mismatchValue = req.user.Wallet_balance - (((req.user.wonAmount - req.user.loseAmount) + req.user.totalDeposit + req.user.referral_earning + req.user.totalBonus) - (req.user.totalWithdrawl + req.user.referral_wallet + req.user.withdraw_holdbalance + req.user.hold_balance + req.user.totalPenalty));

      if ( req.user.hold_balance < 0 || mismatchValue != 0) {
          removeData(game.Created_by.toString());
          removeData(game.Accepetd_By.toString());
          return res.status(400).send(responseCb(false,'Game Mismatch Exist. Please connect with support',null));
      }

      if (game.Created_by == user && game.Status == "requested") {
          if (req.user.Wallet_balance < game.Game_Ammount) {
              return res.status(400).send(responseCb(false,'Low wallet balance.',null));
          }

          let url = "https://api.ludoadda.co.in/api.php?uname=bWFub2o=&key=VjFSS05HRkhUWHBVYmtKYVpIb3dPUT09";
          let method = 'GET';

          const gameType = req.params.gameType;
          if (gameType == "Ludo Classics") {
              url = 'http://64.227.172.251:5004/bot/getcode';
          } else if (gameType == "Ludo Popular") {
              url = 'https://ludo-king-room-code-api2.p.rapidapi.com/rapidapi/popular/';
          } else if (gameType == "Ludo Host") {
              url = 'https://roomcode.rkgames.online/bot/getcode';
          } else if (gameType == "LudoPrime") {
              url = 'http://primeludo.in:3002/create_room_rkludo2player';
              method = 'POST';
          }

          const options = { method: method, url: url };

          const response = await axios.request(options);
          const Room_code = gameType === "LudoPrime" ? response.data.tableId : response.data.roomcode;

          if (game && Room_code && Room_code != null) {
              const game1 = await RunningGame.findByIdAndUpdate(req.params.id, { Status: 'running' }).where("Status").equals('requested').where("Accepetd_By").ne(null);

              if (game1) {
                  game1.Room_code = Room_code;
                  const { Winner_closingbalance, Loser_closingbalance } = await deduct_wallet(game1.Accepetd_By, game1.Created_by, game1.Game_Ammount, game1, req)
                  game1.Winner_closingbalance = Winner_closingbalance; 
                  game1.Loser_closingbalance = Loser_closingbalance;
                  await prevRequested(game.Created_by, game.Accepetd_By);
                  await prevCreated(game.Created_by, game.Accepetd_By);
                  game1.lock = false;
                  await game1.save();

                  const gameUpdate = await RunningGame.findById(req.params.id)
                      .select("Accepetd_By Created_by lock Status Room_code Game_type Game_Ammount Acceptor_seen")
                      .populate("Created_by", "Name avatar _id")
                      .populate("Accepetd_By", "Name avatar _id")
                      .populate("Winner", "Name avatar _id");

                  io.emit('startAccepted', gameUpdate);

                  removeData(game.Created_by.toString())
                  removeData(game.Accepetd_By.toString())
                  return res.status(200).send(responseCb(true,'Match Started',[]));
              } else {
                  removeData(game.Created_by.toString())
                  removeData(game.Accepetd_By.toString())
                  return res.status(400).send(responseCb(false,'No game found',null));
              }

          } else {
              removeData(game.Created_by.toString())
              removeData(game.Accepetd_By.toString())
              await RunningGame.findOneAndUpdate({ _id: req.params.id, lock: true },
                  { $set: { lock: false } },
                  { returnOriginal: false });
              return res.status(400).send(responseCb(false,'No game found',null));
          }
      } else {
          await RunningGame.findOneAndUpdate({ _id: req.params.id, lock: true },
              { $set: { lock: false } },
              { returnOriginal: false });
          return res.status(400).send(responseCb(false,'No game found',null));
      }
});


// exports.generateRoomCode = catchAsync(async (req, res) => {
//   const updatesetting = await SiteSettings.findOne({});
//   const user = req.user.id;
//   const game = await RunningGame.findOne({
//     _id: req.params.id,
//     Room_code: "0",
//   });

//   if (game === null) {
  
//     await addActivityaa.save();
//     return res.send(
//       helper.responseCb(
//         false,
//         "Roomcode already added. Please reload page",
//         null
//       )
//     );
//   }

//   let invalidRoomcodeMsg = "";

//   if (updatesetting?.isLudokingPopularroomcode) {
//     const options = {
//       method: "GET",
//       url: `https://api.ludoadda.co.in/apiv2.php?uname=TWlraQ==&roomtype=${req.body.Room_code}`,
//     };
//     const response = await axios.request(options);
//     const roomcodeData = response?.data;

//     if (
//       roomcodeData?.type.trim() == "room not found" &&
//       game.Game_type !== "LudoSnake"
//     ) {
//       invalidRoomcodeMsg = "Invalid roomcode. Check and try again.";
//     } else if (
//       roomcodeData?.type.trim() === "popular" ||
//       roomcodeData?.type.trim() === "voice mode"
//     ) {
//       const addActivityaa1 = new Activity({
//         User_id: req.user.id,
//         Req_type: "fraud",
//         txn_msg:
//           req.body.Room_code +
//           " not valid. popular roomcode, game Id " +
//           req.params.id +
//           "",
//         actionBy: req.params.id,
//         ip: "192.168.0.0",
//         createdAt: currdate(),
//       });
//       await addActivityaa1.save();
//       invalidRoomcodeMsg = `You can't use ${roomcodeData?.type.trim()} roomcode`;
//     }
//   }

//   if (invalidRoomcodeMsg) {
//     return res.send(helper.responseCb(false, invalidRoomcodeMsg, null));
//   }

//   if (
//     game.Game_type !== "LudoSnake" &&
//     game.Game_type !== "Ludo Popular" &&
//     game.Game_type !== "ludoClassicManual" &&
//     game.Game_type !== "ludoClassicRich"
//   ) {
//     return res.send(
//       helper.responseCb(false, "Set Roomcode is temporary disabled", null)
//     );
//   }

//   if (game.Created_by == user && game.Status == "running") {
//     const game1 = await RunningGame.findByIdAndUpdate(
//       req.params.id,
//       { Room_code: req.body.Room_code },
//       { new: true }
//     )
//       .populate("Created_by", "Name avatar _id")
//       .populate("Accepetd_By", "Name avatar _id")
//       .populate("Winner", "Name avatar _id");

//     const io = req.app.get("socketio");
//     for (const [user, socketId] of liveUsers.entries()) {
//       if (
//         user === game1.Created_by._id.toString() ||
//         user === game1.Accepetd_By._id.toString()
//       ) {
//         socketId && io.to(`${socketId}`).emit("updateroomcode", game1);
//       }
//     }
//     return res.send(helper.responseCb(true, "success", game1));
//   } else {
//     return res.send(
//       helper.responseCb(
//         false,
//         "Room status changed. Maybe opponent cancelled the match.",
//         null
//       )
//     );
//   }
// });


// exports.checkGameStatusLudoKing = catchAsync(async (req, res) => {
//   const gameId = req.params.gameId;

//   // Try RunningGame first...
//   let game = await RunningGame.findById(gameId);

//   // ...otherwise try Games
//   if (!game) {
//     game = await Game.findById(gameId);
//     if (!game) {
//       return res
//         .status(400)
//         .json({ status: false, msg: 'Game not found in either collection' });
//     }
//   }

//   // Now you have a game (from either collection)
//   const kingId = game.kingId;
//   const roomCode = 'ak52791';  // or pull this dynamically if needed

//   const config = {
//     method: 'get',
//     maxBodyLength: Infinity,
//     url: `https://onlinebanner.in/api/ludoking/roomcode-check/${kingId}/${roomCode}`,
//     headers: {}
//   };

//   try {
//     const response = await axios.request(config);
//     return res.json({
//       status: true,
//       msg: 'success',
//       data: response.data
//     });
//   } catch (error) {
//     console.error('Room‑code check failed:', error.message);
//     return res
//       .status(400)
//       .json({ status: false, msg: error.message || 'Did not get response' });
//   }
// });

//ye karni h
// exports.generateRoomCode = catchAsync(async (req, res) => {
//   try {
//     const updatesetting = await SiteSettings.findOne({});
//     const user = req.user.id;
//     const game = await RunningGame.findOne({
//       _id: req.params.id,
//       Room_code: "0",
//     });

//     if (!game) {
//       return res.send(
//         helper.responseCb(false, "Roomcode already added. Please reload page", null)
//       );
//     }

//     const options = {
//       method: "GET",
//       url: `https://onlinebanner.in/api/ludoking/roomcode/${req.body.Room_code}/mank1101`,
//     };

//     const response = await axios.request(options);
//     const roomcodeData = response?.data;

//     // console.log("Axios response:", roomcodeData);

//     if (roomcodeData.type === 'classic' && roomcodeData.valid == true) {
//       if (game.Created_by == user && game.Status == "running") {
//         const game1 = await RunningGame.findByIdAndUpdate(
//           req.params.id,
//         //   { Room_code: req.body.Room_code, kingId: roomcodeData.game_id },
//         { Room_code: req.body.Room_code },
//           { new: true }
//         )
//           .populate("Created_by", "Name avatar _id")
//           .populate("Accepetd_By", "Name avatar _id")
//           .populate("Winner", "Name avatar _id");

   

//         const io = req.app.get("socketio");
//         for (const [user, socketId] of liveUsers.entries()) {
//           if (
//             user === game1.Created_by._id.toString() ||
//             user === game1.Accepetd_By._id.toString()
//           ) {
//             socketId && io.to(`${socketId}`).emit("updateroomcode", game1);
//           }
//         }

//         return res.send(helper.responseCb(true, "success", game1));
//       } else {
//         return res.send(
//           helper.responseCb(false, "Room status changed. Maybe opponent cancelled the match.", null)
//         );
//       }
//     } else {
//       console.log("Invalid room code detected:", roomcodeData);
//       return res.status(400).json({ status: false, msg: "invalid room code" });
//     }
//   } catch (err) {
//     console.error("Actual error:", err.response?.data || err.message || err);
//     return res.status(500).json({ status: false, msg: "Server error", error: err.message });
//   }
// });

exports.generateRoomCode = catchAsync(async (req, res) => {
  const updatesetting = await SiteSettings.findOne({});
  const user = req.user.id;

  const game = await RunningGame.findOne({
    _id: req.params.id,
    Room_code: "0",
  });

  if (!game) {
    return res.send(
      helper.responseCb(
        false,
        "Roomcode already added. Please reload page",
        null
      )
    );
  }

  /* =================================================
     AUTO RESULT ENABLED (STRICT MODE - NO FALLBACK)
     ================================================= */

  if (updatesetting?.autoResult) {
    const options = {
      method: "GET",
      url: `https://thecraftitems.in/api/ludoking/roomcode/${req.body.Room_code}/${roomCode}`,
    };

    try {
      const response = await axios.request(options);
      const roomcodeData = response?.data;

      // ❌ INVALID RESPONSE
      if (
        !roomcodeData ||
        roomcodeData?.status === false ||
        roomcodeData?.valid !== true
      ) {
        return res.send(
          helper.responseCb(
            false,
            "Invalid roomcode. Please check and try again.",
            null
          )
        );
      }

      // ✅ VALID AUTO RESULT CASE
      if (
        roomcodeData?.status === "Waiting" &&
        roomcodeData?.type === "classic" &&
        roomcodeData?.valid === true
      ) {
        if (game.Created_by == user && game.Status === "running") {
          const game1 = await RunningGame.findByIdAndUpdate(
            req.params.id,
            {
              Room_code: req.body.Room_code,
              kingId: roomcodeData.game_id,
            },
            { new: true }
          )
            .populate("Created_by", "Name avatar _id")
            .populate("Accepetd_By", "Name avatar _id")
            .populate("Winner", "Name avatar _id");

          const io = req.app.get("socketio");

          for (const [uid, socketId] of liveUsers.entries()) {
            if (
              uid === game1.Created_by._id.toString() ||
              uid === game1.Accepetd_By._id.toString()
            ) {
              socketId &&
                io.to(socketId).emit("updateroomcode", game1);
            }
          }

          return res.send(helper.responseCb(true, "success", game1));
        }

        return res.send(
          helper.responseCb(
            false,
            "Room status changed. Maybe opponent cancelled the match.",
            null
          )
        );
      }

      // ❌ ANY OTHER CASE → REJECT
      return res.send(
        helper.responseCb(
          false,
          "Invalid roomcode. Please check and try again.",
          null
        )
      );
    } catch (err) {
      console.log("❌ AutoResult API error:", err.message);

      // ❌ NO FALLBACK ALLOWED
      return res.send(
        helper.responseCb(
          false,
          "Auto verification failed. Try again later.",
          null
        )
      );
    }
  }

  /* ==================================
     NORMAL (AUTO RESULT OFF ONLY)
     ================================== */

  let invalidRoomcodeMsg = "";

  if (updatesetting?.isLudokingPopularroomcode) {
    const options = {
      method: "GET",
      url: `https://api.ludoadda.co.in/apiv2.php?uname=TWlraQ==&roomtype=${req.body.Room_code}`,
    };

    const response = await axios.request(options);
    const roomcodeData = response?.data;

    if (
      roomcodeData?.type?.trim() === "room not found" &&
      game.Game_type !== "LudoSnake"
    ) {
      invalidRoomcodeMsg = "Invalid roomcode. Check and try again.";
    } else if (
      roomcodeData?.type?.trim() === "popular" ||
      roomcodeData?.type?.trim() === "voice mode"
    ) {
      const addActivityaa1 = new Activity({
        User_id: req.user.id,
        Req_type: "fraud",
        txn_msg:
          req.body.Room_code +
          " not valid. popular roomcode, game Id " +
          req.params.id,
        actionBy: req.params.id,
        ip: "192.168.0.0",
        createdAt: currdate(),
      });
      await addActivityaa1.save();

      invalidRoomcodeMsg = `You can't use ${roomcodeData?.type.trim()} roomcode`;
    }
  }

  if (invalidRoomcodeMsg) {
    return res.send(helper.responseCb(false, invalidRoomcodeMsg, null));
  }

  if (
    ![
      "LudoSnake",
      "Ludo Popular",
      "ludoClassicManual",
      "ludoClassicRich",
    ].includes(game.Game_type)
  ) {
    return res.send(
      helper.responseCb(false, "Set Roomcode is temporary disabled", null)
    );
  }

  if (game.Created_by == user && game.Status == "running") {
    const game1 = await RunningGame.findByIdAndUpdate(
      req.params.id,
      { Room_code: req.body.Room_code },
      { new: true }
    )
      .populate("Created_by", "Name avatar _id")
      .populate("Accepetd_By", "Name avatar _id")
      .populate("Winner", "Name avatar _id");

    const io = req.app.get("socketio");

    for (const [uid, socketId] of liveUsers.entries()) {
      if (
        uid === game1.Created_by._id.toString() ||
        uid === game1.Accepetd_By._id.toString()
      ) {
        socketId &&
          io.to(socketId).emit("updateroomcode", game1);
      }
    }

    return res.send(helper.responseCb(true, "success", game1));
  }

  return res.send(
    helper.responseCb(
      false,
      "Room status changed. Maybe opponent cancelled the match.",
      null
    )
  );
});


// exports.generateRoomCode = catchAsync(async (req, res) => {
//   const updatesetting = await SiteSettings.findOne({});
//   const user = req.user.id;
//   const game = await RunningGame.findOne({
//     _id: req.params.id,
//     Room_code: "0",
//   });

//   if (game === null) {
//     // const addActivityaa = new Activity({
//     //   User_id: req.user.id,
//     //   Req_type: "fraud",
//     //   txn_msg:
//     //     req.body.Room_code +
//     //     " not valid. roomcode set again, game Id " +
//     //     req.params.id +
//     //     "",
//     //   actionBy: req.params.id,
//     //   ip: "192.168.0.0",
//     //   createdAt: currdate(),
//     // });
//     await addActivityaa.save();
//     return res.send(
//       helper.responseCb(
//         false,
//         "Roomcode already added. Please reload page",
//         null
//       )
//     );
//   }

//   let invalidRoomcodeMsg = "";

//   if (updatesetting?.isLudokingPopularroomcode) {
//     const options = {
//       method: "GET",
//       url: `https://api.ludoadda.co.in/apiv2.php?uname=TWlraQ==&roomtype=${req.body.Room_code}`,
//     };
//     const response = await axios.request(options);
//     const roomcodeData = response?.data;

//     if (
//       roomcodeData?.type.trim() == "room not found" &&
//       game.Game_type !== "LudoSnake"
//     ) {
//       invalidRoomcodeMsg = "Invalid roomcode. Check and try again.";
//     } else if (
//       roomcodeData?.type.trim() === "popular" ||
//       roomcodeData?.type.trim() === "voice mode"
//     ) {
//       const addActivityaa1 = new Activity({
//         User_id: req.user.id,
//         Req_type: "fraud",
//         txn_msg:
//           req.body.Room_code +
//           " not valid. popular roomcode, game Id " +
//           req.params.id +
//           "",
//         actionBy: req.params.id,
//         ip: "192.168.0.0",
//         createdAt: currdate(),
//       });
//       await addActivityaa1.save();
//       invalidRoomcodeMsg = `You can't use ${roomcodeData?.type.trim()} roomcode`;
//     }
//   }

//   if (invalidRoomcodeMsg) {
//     return res.send(helper.responseCb(false, invalidRoomcodeMsg, null));
//   }

//   if (
//     game.Game_type !== "LudoSnake" &&
//     game.Game_type !== "Ludo Popular" &&
//     game.Game_type !== "ludoClassicManual" &&
//       game.Game_type !== "ludo1goti" &&
//     game.Game_type !== "ludoClassicRich"
//   ) {
//     return res.send(
//       helper.responseCb(false, "Set Roomcode is temporary disabled", null)
//     );
//   }

//   if (game.Created_by == user && game.Status == "running") {
//     const game1 = await RunningGame.findByIdAndUpdate(
//       req.params.id,
//       { Room_code: req.body.Room_code },
//       { new: true }
//     )
//       .populate("Created_by", "Name avatar _id")
//       .populate("Accepetd_By", "Name avatar _id")
//       .populate("Winner", "Name avatar _id");

//     const io = req.app.get("socketio");
//     for (const [user, socketId] of liveUsers.entries()) {
//       if (
//         user === game1.Created_by._id.toString() ||
//         user === game1.Accepetd_By._id.toString()
//       ) {
//         socketId && io.to(`${socketId}`).emit("updateroomcode", game1);
//       }
//     }
//     return res.send(helper.responseCb(true, "success", game1));
//   } else {
//     return res.send(
//       helper.responseCb(
//         false,
//         "Room status changed. Maybe opponent cancelled the match.",
//         null
//       )
//     );
//   }
// });


exports.checkGameStatusLudoKing = catchAsync(async (req, res) => {
  const gameId = req.params.gameId;

  // Try RunningGame first...
  let game = await RunningGame.findById(gameId);

  // ...otherwise try Games
  if (!game) {
    game = await Game.findById(gameId);
    if (!game) {
      return res
        .status(400)
        .json({ status: false, msg: 'Game not found in either collection' });
    }
  }

  // Now you have a game (from either collection)
  const kingId = game.kingId;
  // or pull this dynamically if needed

  const config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `https://thecraftitems.in/api/ludoking/roomcode-check/${kingId}/${roomCode}`,
    headers: {}
  };

  try {
    const response = await axios.request(config);
    console.log( response.data,' response.data')
    return res.json({
      status: true,
      msg: 'success',
      data: response.data
    });
  } catch (error) {
    console.error('Room‑code check failed:', error.message);
    return res
      .status(400)
      .json({ status: false, msg: error.message || 'Did not get response' });
  }
});



exports.autoResults = catchAsync(async (req, res) => {
  try {
    const game = await RunningGame.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ status: "error", message: "Game not found" });
    }

    const requestOptions = {
      method: "GET",
      redirect: "follow",
    };

    const response = await fetch(
      `https://thecraftitems.in/api/ludoking/roomcode-check/${game?.kingId}/${roomCode}`,
      requestOptions
    );

    const result = await response.json();

    res.json({ status: "ok", data: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Something went wrong" });
  }
});

exports.postResult = catchAsync(async (req, res) => {
  const io = req.app.get('socketio');
  const gameId = req.params.id;
  const userId = req.user.id;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Check if the game result is already posted
    const existNew = await Game.findOne({ _id: gameId });
    if (existNew) {
      await RunningGame.findByIdAndDelete(gameId);
      await session.commitTransaction();
      session.endSession();
      return res.send(responseCb(false, 'Result Already Posted.', null));
    }

   

    // Find the running game by ID and populate creator and acceptor fields
    const game = await RunningGame.findById({ _id: gameId })

    if (!game) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).send(responseCb(false, 'Game not found.', null));
    }
if(game.Status === "conflict"){
  removeData(game.Created_by.toString())
        removeData(game.Accepetd_By.toString())
      await session.abortTransaction();
      session.endSession();
      return res.status(400).send(responseCb(false, 'Wait for Result By Admin.', null));
     }
    // Check if both creator and acceptor are in a running game
    if (await checkBothValues(game.Created_by.toString(), game.Accepetd_By.toString())) {
      await session.abortTransaction();
      session.endSession();
      return res.send(responseCb(false, 'Mismatch - Another request in process. Please try again.', null));
    }

     

     if(game.Room_code == "0" || !game.Room_code){
      removeData(game.Created_by.toString())
        removeData(game.Accepetd_By.toString())
      await session.abortTransaction();
      session.endSession();
      return res.status(400).send(responseCb(false, 'You cannot win/lose without room code', null));
     }

    const reqUser = userId;
    // const winner = req.body.winner;

    const requestOptions = {
      method: "GET",
      redirect: "follow",
    };

    const response = await fetch(
      `https://thecraftitems.in/api/ludoking/roomcode-check/${game?.kingId}/${roomCode}`,
      requestOptions
    );

    const result = await response.json();
    let winner;
    const pos1 = result?.tokenPositions?.creator || {};
    const all1 = [pos1.L0, pos1.L1, pos1.L2, pos1.L3];
    const pos2 = result?.tokenPositions?.player || {};
    const all2 = [pos2.L0, pos2.L1, pos2.L2, pos2.L3];
    if (all1.every((p) => p == "56")){
        winner = game.Created_by.toString()
    }else if(all2.every((p) => p == "56")){
        winner = game.Accepetd_By.toString()
    }else{

        game.Status = 'conflict';
        game.Table_id = game._id.toString();
        game.lock = false;
        game.Creator_Status = "win_or_loose";
        game.Acceptor_status = "win_or_loose";
        var gme = await game.save();
        

        removeData(game.Created_by.toString())
        removeData(game.Accepetd_By.toString())
        await session.commitTransaction();
        session.endSession();
        return res.status(200).send(helper.responseCb(true,'conflict',gme))
    }

    // Determine winner and loser
    if (game.Created_by.toString() === winner.toString()) {
      game.Creator_Status = 'winn';
      game.Acceptor_status = 'lose';
    } else if (game.Accepetd_By.toString() === winner.toString()) {
      game.Creator_Status = 'lose';
      game.Acceptor_status = 'winn';
    }

    // game.Status_Update_By = reqUser;
    game.Status = 'completed';
    game.Table_id = game._id;
    const updateResult = new Game(game.toObject());

    const isCreatorWinner = updateResult.Creator_Status === 'winn' && updateResult.Acceptor_status === 'lose';
    const { winnAmount, earnAdmin } = await adminProfit(
      updateResult.Game_Ammount,
      isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By,
      updateResult._id
    );

    await update_wallet(
      updateResult,
      isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By,
      isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by,
      updateResult.Game_Ammount,
      winnAmount,
      isCreatorWinner ? updateResult.creatorWithdrawDeducted : updateResult.acceptorWithdrawDeducted,
      updateResult._id,
      io,
      liveUsers
    );

    await Transaction(
      updateResult.Created_by,
      updateResult.Accepetd_By,
      winnAmount,
      isCreatorWinner ? 'I Win' : 'I Lose'
    );

    await Transaction(
      updateResult.Accepetd_By,
      updateResult.Created_by,
      updateResult.Game_Ammount,
      isCreatorWinner ? 'I Lose' : 'I Win'
    );

    await adminEaring(
      isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by,
      earnAdmin,
      userId
    );

    updateResult.Winner = isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By;
    updateResult.winnAmount = winnAmount;
    // updateResult.action_by = userId;
    // updateResult.actionby_Date = Date.now();

    await updateResult.save();

    await RunningGame.findByIdAndDelete(game._id);
    await session.commitTransaction();
    session.endSession();

    const globalTempData = await globalTempDataSuccess(updateResult.Game_Ammount);

    for (const [user, socketId] of liveUsers.entries()) {
      if (user === updateResult.Created_by.toString() || user === updateResult.Accepetd_By.toString()) {
        socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult));
      }
    }
    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

   

    for (const [user, socketId] of liveUsers.entries()) {
      socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult));
    }

    return res.send(responseCb(true, 'success', updateResult));

  } catch (error) {
    console.error('Error in challangeResultByAdmin:', error);

    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    console.log(error)
    return res.status(500).send(responseCb(false, 'Internal server error.', null));
  }
});

// get one battle
exports.getUserBattle = catchAsync(async (req, res) => {
  const gameId = req.params.id;
  // Run both queries in parallel
  const [runningGame, game] = await Promise.all([
    RunningGame.findById(gameId)
      .populate("Created_by", "Name avatar _id hold_balance")
      .populate("Accepetd_By", "Name avatar _id hold_balance")
      .populate("Winner", "Name avatar _id")
      .populate("action_by")
      .lean()
      .exec(),
    Game.findById(gameId)
      .populate("Created_by", "Name avatar _id hold_balance")
      .populate("Accepetd_By", "Name avatar _id hold_balance")
      .populate("Winner", "Name avatar _id")
      .populate("action_by")
      .lean()
      .exec()
  ]);
  const userId = req.user.id;

  const battle = runningGame || game;

  if (battle) {
    // return res.status(200).send(true, "success", battle,userId);
    return res.send({status:true,msg:"success",data:battle,userId})
  }

  return res.status(404).send(helper.responseCb(false, "No Game Found", null));
});


//Get Challenge Data By User Id
exports.getChallengeUserById = catchAsync(async (req, res) => {
  const status0 = await RunningGame.find({
    $or: [{ Created_by: req.params.id }, { Accepetd_By: req.params.id }],
  })
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id")
    .sort({ updatedAt: -1 });

  const status1 = await Game.find({
    $or: [{ Created_by: req.params.id }, { Accepetd_By: req.params.id }],
  })
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id")
    .sort({ updatedAt: -1 });
  const status = status0.concat(status1);
  res.status(200).send(status);
});


//Get All Type Of Challenges Regarding Status also in Dashboard....
exports.getAllChallengesByStatus = catchAsync(async (req, res) => {
  const PAGE_SIZE = req.query._limit;
  const status = req.query.status;
  let page = req.query.page == 0 ? 0 : parseInt(req.query.page - 1);


  if (req.query.status) {
    if (req.query.status === 'cancelled' || req.query.status === "completed") {
      const total = await Game.countDocuments({
        $and: [{ Status: status }],
      });
      const data = await Game.find({ $and: [{ Status: status }] })
        .populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id")
        .populate("Winner", "Name avatar _id")
        .sort({ updatedAt: -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * page);

      const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
      return res.status(200).send({status : true  , msg : "success" , totalPages : totalPages , data})
    } else {
      const total = await RunningGame.countDocuments({});
      const data = await RunningGame.find()
        .populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id")
        .populate("Winner", "Name avatar _id")
        .sort({ createdAt: -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * page);
      //res.status(200).send(status)
      const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
       return res.status(200).send({status : true  , msg : "success" , totalPages : totalPages , data})
    }
  };
})


// exports.challengeResult = catchAsync(async (req, res) => {
//   // Acceptor_last_status
//   // Creator_last_status
//   const session = req.session;
//   let io = req.app.get('socketio');

//   // Check balance
//   if (req.user.hold_balance <= 0 || req.user.Wallet_balance < 0) {
//     await session.commitTransaction();
//     session.endSession();
//     return res.status(400).send(helper.responseCb(false, 'Connect with admin.', null));
//   }

//   // Find and lock the game
//   const running = await RunningGame.findOneAndUpdate(
//     { _id: req.params.id, lock: false },
//     { $set: { lock: true } },
//     { returnOriginal: false }
//   ).populate("creator", "Created_by", "Name _id firebaseToken").populate("acceptor", "Accepetd_By", "Name _id firebaseToken");
//   setTimeout(async (GameID) => {
//     await RunningGame.findOneAndUpdate(
//       { _id: GameID, lock: true },
//       { $set: { lock: false } },
//       { returnOriginal: false }
//     );
//   }, 10000, req.params.id);
//   if (!running) {
//     await session.commitTransaction();
//     session.endSession();
//     return res.status(400).send(helper.responseCb(false, 'Conflict detected - please try again.', null));
//   }

  

//   if (!running) {
//     return res.status(200).send(helper.responseCb(false, 'Mismatch - record not found.', null));
//   }

//   if (await checkBothValues(running.Created_by.toString(), running.Accepetd_By.toString())) {
//     return res.status(200).send(helper.responseCb(false, 'Mismatch - Another request in process. - please try again.', null));
//   }

//   // Remove duplicate
//   const existNew = await Game.countDocuments({ _id: req.params.id }, { limit: 1 });

//   if (existNew) {
//     await RunningGame.findByIdAndDelete(req.params.id);
//     return res.status(200).send(helper.responseCb(false, 'Result Already Post.', null));
//   } else {
//     if (running && running.Status !== "cancelled" && running.Status !== "completed") {
//       const reqUser = req.user.id;
//       if ((running.Room_code == null || running.Room_code === '0' || running.Room_code == '0' || running.Room_code === 0) && (req.body.status === "lose" || req.body.status === "winn")) {
//         running.lock = false;
//         await running.save();
//         removeData(running.Created_by.toString());
//         removeData(running.Accepetd_By.toString());
//         await session.commitTransaction();
//         session.endSession();
//         return res.status(400).send(helper.responseCb(false, 'You cannot win or lose when room code not available. Please cancel this game.', null));
//       }

//       // Update player status
//       const field = (running.Created_by == reqUser) ? 'Creator_Status' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status' : undefined);
//       const lastfield = (running.Created_by == reqUser) ? 'Creator_last_status' : ((running.Accepetd_By == reqUser) ? 'Acceptor_last_status' : undefined);
//       const fieldUpdatedAt = (running.Created_by == reqUser) ? 'Creator_Status_Updated_at' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status_Updated_at' : undefined);
//       running[field] = req.body.status;
//       running[lastfield] = req.body.status;
//       running[fieldUpdatedAt] = Date.now();

//       if (req.file) {
//         const files = (running.Created_by == reqUser) ? 'Creator_Screenshot' : ((running.Accepetd_By == reqUser) ? 'Acceptor_screenshot' : undefined);
    
//         const file = req.file;
//         const bucketFolder = ''; 
//         const result = await uploadFile(file, bucketFolder);
    
//         const imageUrl = `${process.env.AWS_ASSET_URL}${bucketFolder}${result.Key}`; 
//         running[files] = imageUrl;
//     }
    

//       // Handle game cancellation
//       if (req.body.status === 'cancelled') {
//         const reason = (running.Created_by == reqUser) ? 'Creator_Status_Reason' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status_reason' : undefined);
//         running[reason] = req.body.reason;
//       }

//       if (running.Creator_Status == null || running.Acceptor_status == null) {
//         const updateResult = await RunningGame.findOneAndUpdate(
//           { _id: req.params.id, Status: 'running' },
//           { $set: { Status: 'pending' } },
//           { new: true }
//         );

//         if (updateResult != null) {
//           setTimeout(async (GameID) => {
//             const game = await RunningGame.findById(GameID);
//             if (game != null && game.Status == 'pending') {
//               game.Status = 'conflict';
//               await game.save();
//               // io.emit('setGamelist', game);
//               io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//               io.emit('setGetUserBattle', { status: true, msg: "success", data: game });
//             }
//           }, 300000, req.params.id);
//           running.lock = false;
//           await running.save();
//           await session.commitTransaction();
//           session.endSession();
//           removeData(running.Created_by.toString());
//           removeData(running.Accepetd_By.toString());
//           let msgId = running?.Creator_Status === 'cancelled' ? running?.Accepetd_By : running?.Created_by;
//           if (running.Room_code === null || running.Room_code === '0' || running.Room_code === undefined) {
//             running.auto_cancel = true;
//             await running.save();
//             for (const [useritem, socketId] of liveUsers.entries()) {
//               if (useritem === msgId.toString()) {
//                 let msg = 'Game is Cancelled by the User. Please Cancel the game';
//                 socketId && io.to(`${socketId}`).emit("setGetUserBattle", responseCb(true, 'success', running));
//               }
//             }
//           }
//           io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//           return res.status(200).send(helper.responseCb(true, 'success', updateResult));
//         }
//       } else if (running.Creator_Status === 'lose' && running.Acceptor_status === 'cancelled') {
//         running.Status = 'conflict';
//         running.lock = false;
//         await running.save();
//         removeData(running.Created_by.toString());
//         removeData(running.Accepetd_By.toString());
//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//           .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList', responseCb(true, 'success', newGame));
//         return res.status(200).send(helper.responseCb(true, 'conflict', running));
//       } else if (running.Creator_Status === 'cancelled' && running.Acceptor_status === 'lose') {
//         running.Status = 'conflict';
//         running.lock = false;
//         await running.save();
//         removeData(running.Created_by.toString());
//         removeData(running.Accepetd_By.toString());
//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//           .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList', responseCb(true, 'success', newGame));
//         io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//         return res.status(200).send(helper.responseCb(true, 'conflict', running));
//       } 
//       else if (running.Creator_Status === 'cancelled' && running.Acceptor_status === 'cancelled') {
//         running.Status = 'cancelled';
//         running.auto_cancel = false;
//         const updateResult = new Game(running.toObject());
//         updateResult.Table_id = running._id.toString();
      
//         if (updateResult != null) {
//           // Fetch both users in parallel
//           const [user1, user2] = await Promise.all([
//             User.findById(updateResult.Accepetd_By),
//             User.findById(updateResult.Created_by)
//           ]);
      
//           // Update users' wallet balances and hold balances
//           user2.Wallet_balance += updateResult.Game_Ammount;
//           user1.Wallet_balance += updateResult.Game_Ammount;
//           user2.withdrawAmount += updateResult.creatorWithdrawDeducted;
//           user1.withdrawAmount += updateResult.acceptorWithdrawDeducted;
//           user1.hold_balance -= updateResult.Game_Ammount;
//           user2.hold_balance -= updateResult.Game_Ammount;
      
      
//           // Save both users in parallel
//           await Promise.all([user2.save(), user1.save()]);
      
//           // Create and save Temp documents in parallel
//           const [temp1, temp2] = await Promise.all([
//             new Temp({
//               amount: updateResult.Game_Ammount,
//               status: 'cancelled',
//               closing_balance: user1.Wallet_balance,
//               Req_type: "game",
//               user: user1._id,
//               battleId: running._id
//             }).save(),
//             new Temp({
//               amount: updateResult.Game_Ammount,
//               status: 'cancelled',
//               closing_balance: user2.Wallet_balance,
//               Req_type: "game",
//               user: user2._id,
//               battleId: updateResult._id
//             }).save()
//           ]);
      
      
//           updateResult.Winner_closingbalance += updateResult.Game_Ammount;
//           updateResult.Loser_closingbalance += updateResult.Game_Ammount;
//           updateResult.creatorClosingBalance = updateResult.creatorClosingBalance + updateResult.Game_Ammount
//           updateResult.acceptorClosingBalance = updateResult.acceptorClosingBalance + updateResult.Game_Ammount
//           const status = await updateResult.save();
      
      
//           await RunningGame.findByIdAndDelete(updateResult._id);
      
//           const io = req.app.get('socketio');
//           for (const [user, socketId] of liveUsers.entries()) {
//             if (user === updateResult.Created_by.toString()) {
//               socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user2));
//             } else if (user === updateResult.Accepetd_By.toString()) {
//               socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user1));
//             }
//           }
      
//           // Notify remain here
      
//           const globalTemp = await globalTempDataCancel();
      
//           removeData(updateResult.Created_by.toString());
//           removeData(updateResult.Accepetd_By.toString());
//           await session.commitTransaction();
//           session.endSession();
      
//           // const newGame = await Game.find({}).populate("Created_by", "Name avatar _id").populate("Accepetd_By", "Name avatar _id");
//           // io.emit('setallGameList', responseCb(true, 'success', newGame));
//           io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//           return res.status(200).send(helper.responseCb(true, 'success', updateResult));
//         }
//       }
      
//       else if (running.Creator_Status === 'lose' && running.Acceptor_status === 'lose') {
//         running.Status = 'conflict';
//         running.Table_id = running._id.toString();
//         running.lock = false;
//         var status = await running.save();
        

//         removeData(running.Created_by.toString())
//         removeData(running.Accepetd_By.toString())
//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//         .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList',responseCb(true,'success',newGame));
//         io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//         return res.status(200).send(helper.responseCb(true,'conflict',status))
//       }
//       else if ((running.Creator_Status === 'winn' && running.Acceptor_status === "winn") || (running.Creator_Status == 'cancelled' && running.Acceptor_status == "winn") || (running.Creator_Status == 'winn' && running.Acceptor_status == "cancelled")) {
//         running.Status = 'conflict';
//         running.Table_id = running._id.toString();
//         running.lock = false;
//         var status = await running.save();

//         // notify remain here
//         removeData(running.Created_by.toString())
//         removeData(running.Accepetd_By.toString())

//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//         .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList',responseCb(true,'success',newGame));
//         io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//         return res.status(200).send(helper.responseCb(true,'conflict',status))
//       }
//       else
//       if ((running.Creator_Status == 'winn' && running.Acceptor_status == 'lose') || (running.Creator_Status == 'lose' && running.Acceptor_status == 'winn')) {
//         running.Status = 'completed';
//         running.Table_id = running._id.toString();
//         const updateResult = new Game(running.toObject());
//         if (updateResult != null) {
//           if (running.Creator_Status === 'winn' && running.Acceptor_status === 'lose') {
//             const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Created_by,running._id);
//             updateResult.Winner = running.Created_by;
//             // const userWinner = await User.findById(running.Created_by);
//             // const userLooser = await User.findById(running.Accepetd_By)
//             updateResult.winnAmount = winnAmount;
//             // const creator_closingbalance = running.Loser_closingbalance;
//             // const acceptor_closingbalance = running.Winner_closingbalance;
//             // updateResult.Winner_closingbalance = creator_closingbalance
//             // updateResult.Loser_closingbalance = acceptor_closingbalance;
            
//             var status = await updateResult.save();

//             await RunningGame.findByIdAndDelete(running._id);
//             await update_wallet(updateResult,updateResult.Created_by, updateResult.Accepetd_By, updateResult.Game_Ammount, winnAmount, updateResult.creatorWithdrawDeducted, updateResult._id, req);
//             await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win');
//             await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose');
//             await adminEaring(updateResult.Accepetd_By, earnAdmin, req.params.id);

//             const globalTempData = await globalTempDataSuccess(updateResult.Game_Ammount)

//             await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTempData);

//             await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTempData);

//             removeData(updateResult.Created_by.toString())
//             removeData(updateResult.Accepetd_By.toString())

//             await session.commitTransaction();
//             session.endSession();
//             const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//             .populate("Accepetd_By", "Name avatar _id");
//             io.emit('setallGameList',responseCb(true,'success',newGame));
//             io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//             return res.status(200).send(helper.responseCb(true,'success',updateResult))
//           }
//           else if (running.Acceptor_status === 'winn' && running.Creator_Status === 'lose') {
//             const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Accepetd_By,running._id);
//             updateResult.Winner = running.Accepetd_By;
//             updateResult.winnAmount = winnAmount;
//             // const userWinner = await User.findById(running.Accepetd_By);
//           //   const userLooser = await User.findById(running.Created_by);
//           //   const creator_closingbalance = running.Loser_closingbalance;
//           //  const acceptor_closingbalance = running.Winner_closingbalance;
//             // jdhdh wjdhjd
//             // updateResult.Winner_closingbalance = creator_closingbalance;
//             // updateResult.Loser_closingbalance = acceptor_closingbalance;
//             var status = await updateResult.save();
//             const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//             .populate("Accepetd_By", "Name avatar _id");
//             io.emit('setallGameList',responseCb(true,'success',newGame));
//             await RunningGame.findByIdAndDelete(running._id);
//             await update_wallet(updateResult,updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, winnAmount, updateResult.acceptorWithdrawDeducted, updateResult._id, req, session);
//             await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose')
//             await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win')
//             await adminEaring(updateResult.Created_by, earnAdmin, updateResult._id)

//             // notify remain here

//             const globalTemp = await globalTempDataCancel();

//             await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTemp);

//             await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTemp);

//             removeData(updateResult.Created_by.toString())
//             removeData(updateResult.Accepetd_By.toString())

//             await session.commitTransaction();
//             session.endSession();
//             io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//             return res.status(200).send(helper.responseCb(true,'success',updateResult))
//           }
//         }
//       }
      
//     } else {
//       if (running) {
//         running.lock = false;
//         await running.save();
//       }
//     }
//   }
// });

exports.challengeResult = catchAsync(async (req, res) => {
  // Acceptor_last_status
  // Creator_last_status
  const session = req.session;
  let io = req.app.get('socketio');
 const {imageUrl} = req.body
  // Check balance
  if (req.user.hold_balance <= 0 || req.user.Wallet_balance < 0) {
    await session.commitTransaction();
    session.endSession();
    return res.status(400).send(helper.responseCb(false, 'Connect with admin.', null));
  }

  // Find and lock the game
  const running = await RunningGame.findOneAndUpdate(
    { _id: req.params.id, lock: false },
    { $set: { lock: true } },
    { returnOriginal: false }
  ).populate("creator", "Created_by", "Name _id firebaseToken").populate("acceptor", "Accepetd_By", "Name _id firebaseToken");
  setTimeout(async (GameID) => {
    await RunningGame.findOneAndUpdate(
      { _id: GameID, lock: true },
      { $set: { lock: false } },
      { returnOriginal: false }
    );
  }, 10000, req.params.id);
  if (!running) {
    await session.commitTransaction();
    session.endSession();
    return res.status(400).send(helper.responseCb(false, 'Conflict detected - please try again.', null));
  }

  

  if (!running) {
    return res.status(200).send(helper.responseCb(false, 'Mismatch - record not found.', null));
  }

  if (await checkBothValues(running.Created_by.toString(), running.Accepetd_By.toString())) {
    return res.status(200).send(helper.responseCb(false, 'Mismatch - Another request in process. - please try again.', null));
  }

  // Remove duplicate
  const existNew = await Game.countDocuments({ _id: req.params.id }, { limit: 1 });

  if (existNew) {
    await RunningGame.findByIdAndDelete(req.params.id);
    return res.status(200).send(helper.responseCb(false, 'Result Already Post.', null));
  } else {
    if (running && running.Status !== "cancelled" && running.Status !== "completed") {
      const reqUser = req.user.id;
      if ((running.Room_code == null || running.Room_code === '0' || running.Room_code == '0' || running.Room_code === 0) && (req.body.status === "lose" || req.body.status === "winn")) {
        running.lock = false;
        await running.save();
        removeData(running.Created_by.toString());
        removeData(running.Accepetd_By.toString());
        await session.commitTransaction();
        session.endSession();
        return res.status(400).send(helper.responseCb(false, 'You cannot win or lose when room code not available. Please cancel this game.', null));
      }

      // Update player status
      const field = (running.Created_by == reqUser) ? 'Creator_Status' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status' : undefined);
      const lastfield = (running.Created_by == reqUser) ? 'Creator_last_status' : ((running.Accepetd_By == reqUser) ? 'Acceptor_last_status' : undefined);
      const fieldUpdatedAt = (running.Created_by == reqUser) ? 'Creator_Status_Updated_at' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status_Updated_at' : undefined);
      running[field] = req.body.status;
      running[lastfield] = req.body.status;
      running[fieldUpdatedAt] = Date.now();

    //   if (req.file) {
    //     const files = (running.Created_by == reqUser) ? 'Creator_Screenshot' : ((running.Accepetd_By == reqUser) ? 'Acceptor_screenshot' : undefined);
    
    //     const file = req.file;
    //     const bucketFolder = ''; 
    //     const result = await uploadFile(file, bucketFolder);
    
    //     const imageUrl = `${process.env.AWS_ASSET_URL}${bucketFolder}${result.Key}`; 
    //     running[files] = imageUrl;
    // }
    const files = (running.Created_by == reqUser) ? 'Creator_Screenshot' : ((running.Accepetd_By == reqUser) ? 'Acceptor_screenshot' : undefined);
    running[files] = imageUrl;
    

      // Handle game cancellation
      if (req.body.status === 'cancelled') {
        const reason = (running.Created_by == reqUser) ? 'Creator_Status_Reason' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status_reason' : undefined);
        running[reason] = req.body.reason;
      }

      if (running.Creator_Status == null || running.Acceptor_status == null) {
        const updateResult = await RunningGame.findOneAndUpdate(
          { _id: req.params.id, Status: 'running' },
          { $set: { Status: 'pending' } },
          { new: true }
        );

        if (updateResult != null) {
          setTimeout(async (GameID) => {
            const game = await RunningGame.findById(GameID);
            if (game != null && game.Status == 'pending') {
              game.Status = 'conflict';
              await game.save();
              // io.emit('setGamelist', game);
              io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
              io.emit('setGetUserBattle', { status: true, msg: "success", data: game });
            }
          }, 300000, req.params.id);
          running.lock = false;
          await running.save();
          await session.commitTransaction();
          session.endSession();
          removeData(running.Created_by.toString());
          removeData(running.Accepetd_By.toString());
          let msgId = running?.Creator_Status === 'cancelled' ? running?.Accepetd_By : running?.Created_by;
          if (running.Room_code === null || running.Room_code === '0' || running.Room_code === undefined) {
            running.auto_cancel = true;
            await running.save();
            for (const [useritem, socketId] of liveUsers.entries()) {
              if (useritem === msgId.toString()) {
                let msg = 'Game is Cancelled by the User. Please Cancel the game';
                socketId && io.to(`${socketId}`).emit("setGetUserBattle", responseCb(true, 'success', running));
              }
            }
          }
          io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
          return res.status(200).send(helper.responseCb(true, 'success', updateResult));
        }
      } else if (running.Creator_Status === 'lose' && running.Acceptor_status === 'cancelled') {
        running.Status = 'conflict';
        running.lock = false;
        await running.save();
        removeData(running.Created_by.toString());
        removeData(running.Accepetd_By.toString());
        await session.commitTransaction();
        session.endSession();
        const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
          .populate("Accepetd_By", "Name avatar _id");
        io.emit('setallGameList', responseCb(true, 'success', newGame));
        return res.status(200).send(helper.responseCb(true, 'conflict', running));
      } else if (running.Creator_Status === 'cancelled' && running.Acceptor_status === 'lose') {
        running.Status = 'conflict';
        running.lock = false;
        await running.save();
        removeData(running.Created_by.toString());
        removeData(running.Accepetd_By.toString());
        await session.commitTransaction();
        session.endSession();
        const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
          .populate("Accepetd_By", "Name avatar _id");
        io.emit('setallGameList', responseCb(true, 'success', newGame));
        io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
        return res.status(200).send(helper.responseCb(true, 'conflict', running));
      } 
      else if (running.Creator_Status === 'cancelled' && running.Acceptor_status === 'cancelled') {
        running.Status = 'cancelled';
        running.auto_cancel = false;
        const updateResult = new Game(running.toObject());
        updateResult.Table_id = running._id.toString();
      
        if (updateResult != null) {
          // Fetch both users in parallel
          const [user1, user2] = await Promise.all([
            User.findById(updateResult.Accepetd_By),
            User.findById(updateResult.Created_by)
          ]);
      
          // Update users' wallet balances and hold balances
          user2.Wallet_balance += updateResult.Game_Ammount;
          user1.Wallet_balance += updateResult.Game_Ammount;
          user2.withdrawAmount += updateResult.creatorWithdrawDeducted;
          user1.withdrawAmount += updateResult.acceptorWithdrawDeducted;
          user1.hold_balance -= updateResult.Game_Ammount;
          user2.hold_balance -= updateResult.Game_Ammount;
      
      
          // Save both users in parallel
          await Promise.all([user2.save(), user1.save()]);
      
          // Create and save Temp documents in parallel
          const [temp1, temp2] = await Promise.all([
            new Temp({
              amount: updateResult.Game_Ammount,
              status: 'cancelled',
              closing_balance: user1.Wallet_balance,
              Req_type: "game",
              user: user1._id,
              battleId: running._id
            }).save(),
            new Temp({
              amount: updateResult.Game_Ammount,
              status: 'cancelled',
              closing_balance: user2.Wallet_balance,
              Req_type: "game",
              user: user2._id,
              battleId: updateResult._id
            }).save()
          ]);
      
      
          updateResult.Winner_closingbalance += updateResult.Game_Ammount;
          updateResult.Loser_closingbalance += updateResult.Game_Ammount;
          updateResult.creatorClosingBalance = updateResult.creatorClosingBalance + updateResult.Game_Ammount
          updateResult.acceptorClosingBalance = updateResult.acceptorClosingBalance + updateResult.Game_Ammount
          const status = await updateResult.save();
      
      
          await RunningGame.findByIdAndDelete(updateResult._id);
      
          const io = req.app.get('socketio');
          for (const [user, socketId] of liveUsers.entries()) {
            if (user === updateResult.Created_by.toString()) {
              socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user2));
            } else if (user === updateResult.Accepetd_By.toString()) {
              socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user1));
            }
          }
      
          // Notify remain here
      
          const globalTemp = await globalTempDataCancel();
      
          removeData(updateResult.Created_by.toString());
          removeData(updateResult.Accepetd_By.toString());
          await session.commitTransaction();
          session.endSession();
      
          // const newGame = await Game.find({}).populate("Created_by", "Name avatar _id").populate("Accepetd_By", "Name avatar _id");
          // io.emit('setallGameList', responseCb(true, 'success', newGame));
          io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
          return res.status(200).send(helper.responseCb(true, 'success', updateResult));
        }
      }
      
      else if (running.Creator_Status === 'lose' && running.Acceptor_status === 'lose') {
        running.Status = 'conflict';
        running.Table_id = running._id.toString();
        running.lock = false;
        var status = await running.save();
        

        removeData(running.Created_by.toString())
        removeData(running.Accepetd_By.toString())
        await session.commitTransaction();
        session.endSession();
        const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id");
        io.emit('setallGameList',responseCb(true,'success',newGame));
        io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
        return res.status(200).send(helper.responseCb(true,'conflict',status))
      }
      else if ((running.Creator_Status === 'winn' && running.Acceptor_status === "winn") || (running.Creator_Status == 'cancelled' && running.Acceptor_status == "winn") || (running.Creator_Status == 'winn' && running.Acceptor_status == "cancelled")) {
        running.Status = 'conflict';
        running.Table_id = running._id.toString();
        running.lock = false;
        var status = await running.save();

        // notify remain here
        removeData(running.Created_by.toString())
        removeData(running.Accepetd_By.toString())

        await session.commitTransaction();
        session.endSession();
        const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id");
        io.emit('setallGameList',responseCb(true,'success',newGame));
        io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
        return res.status(200).send(helper.responseCb(true,'conflict',status))
      }
      else
       if ((running.Creator_Status == 'winn' && running.Acceptor_status == 'lose') || (running.Creator_Status == 'lose' && running.Acceptor_status == 'winn')) {
        running.Status = 'completed';
        running.Table_id = running._id.toString();
        const updateResult = new Game(running.toObject());
        if (updateResult != null) {
          if (running.Creator_Status === 'winn' && running.Acceptor_status === 'lose') {
            const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Created_by,running._id);
            updateResult.Winner = running.Created_by;
            // const userWinner = await User.findById(running.Created_by);
            // const userLooser = await User.findById(running.Accepetd_By)
            updateResult.winnAmount = winnAmount;
            // const creator_closingbalance = running.Loser_closingbalance;
            // const acceptor_closingbalance = running.Winner_closingbalance;
            // updateResult.Winner_closingbalance = creator_closingbalance
            // updateResult.Loser_closingbalance = acceptor_closingbalance;
            
            var status = await updateResult.save();

            await RunningGame.findByIdAndDelete(running._id);
            await update_wallet(updateResult,updateResult.Created_by, updateResult.Accepetd_By, updateResult.Game_Ammount, winnAmount, updateResult.creatorWithdrawDeducted, updateResult._id, req);
            await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win');
            await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose');
            await adminEaring(updateResult.Accepetd_By, earnAdmin, req.params.id);

            const globalTempData = await globalTempDataSuccess(updateResult.Game_Ammount)

            await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTempData);

            await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTempData);

            removeData(updateResult.Created_by.toString())
            removeData(updateResult.Accepetd_By.toString())

            await session.commitTransaction();
            session.endSession();
            const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
            .populate("Accepetd_By", "Name avatar _id");
            io.emit('setallGameList',responseCb(true,'success',newGame));
            io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
            return res.status(200).send(helper.responseCb(true,'success',updateResult))
          }
          else if (running.Acceptor_status === 'winn' && running.Creator_Status === 'lose') {
            const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Accepetd_By,running._id);
            updateResult.Winner = running.Accepetd_By;
            updateResult.winnAmount = winnAmount;
            // const userWinner = await User.findById(running.Accepetd_By);
          //   const userLooser = await User.findById(running.Created_by);
          //   const creator_closingbalance = running.Loser_closingbalance;
          //  const acceptor_closingbalance = running.Winner_closingbalance;
            // jdhdh wjdhjd
            // updateResult.Winner_closingbalance = creator_closingbalance;
            // updateResult.Loser_closingbalance = acceptor_closingbalance;
            var status = await updateResult.save();
            const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
            .populate("Accepetd_By", "Name avatar _id");
            io.emit('setallGameList',responseCb(true,'success',newGame));
            await RunningGame.findByIdAndDelete(running._id);
            await update_wallet(updateResult,updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, winnAmount, updateResult.acceptorWithdrawDeducted, updateResult._id, req, session);
            await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose')
            await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win')
            await adminEaring(updateResult.Created_by, earnAdmin, updateResult._id)

            // notify remain here

            const globalTemp = await globalTempDataCancel();

            await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTemp);

            await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTemp);

            removeData(updateResult.Created_by.toString())
            removeData(updateResult.Accepetd_By.toString())

            await session.commitTransaction();
            session.endSession();
            io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
            return res.status(200).send(helper.responseCb(true,'success',updateResult))
          }
        }
      }
      
    } else {
      if (running) {
        running.lock = false;
        await running.save();
      }
    }
  }
});










// exports.challengeResult = catchAsync(async (req, res) => {
//   // Acceptor_last_status
//   // Creator_last_status
//   const session = req.session;
//   let io = req.app.get('socketio');

//   // Check balance
//   if (req.user.hold_balance <= 0 || req.user.Wallet_balance < 0) {
//     await session.commitTransaction();
//     session.endSession();
//     return res.status(400).send(helper.responseCb(false, 'Connect with admin.', null));
//   }

//   // Find and lock the game
//   const running = await RunningGame.findOneAndUpdate(
//     { _id: req.params.id, lock: false },
//     { $set: { lock: true } },
//     { returnOriginal: false }
//   ).populate("creator", "Created_by", "Name _id firebaseToken").populate("acceptor", "Accepetd_By", "Name _id firebaseToken");
//   setTimeout(async (GameID) => {
//     await RunningGame.findOneAndUpdate(
//       { _id: GameID, lock: true },
//       { $set: { lock: false } },
//       { returnOriginal: false }
//     );
//   }, 10000, req.params.id);
//   if (!running) {
//     await session.commitTransaction();
//     session.endSession();
//     return res.status(400).send(helper.responseCb(false, 'Conflict detected - please try again.', null));
//   }

  

//   if (!running) {
//     return res.status(200).send(helper.responseCb(false, 'Mismatch - record not found.', null));
//   }

//   if (await checkBothValues(running.Created_by.toString(), running.Accepetd_By.toString())) {
//     return res.status(200).send(helper.responseCb(false, 'Mismatch - Another request in process. - please try again.', null));
//   }

//   // Remove duplicate
//   const existNew = await Game.countDocuments({ _id: req.params.id }, { limit: 1 });

//   if (existNew) {
//     await RunningGame.findByIdAndDelete(req.params.id);
//     return res.status(200).send(helper.responseCb(false, 'Result Already Post.', null));
//   } else {
//     if (running && running.Status !== "cancelled" && running.Status !== "completed") {
//       const reqUser = req.user.id;
//       if ((running.Room_code == null || running.Room_code === '0' || running.Room_code == '0' || running.Room_code === 0) && (req.body.status === "lose" || req.body.status === "winn")) {
//         running.lock = false;
//         await running.save();
//         removeData(running.Created_by.toString());
//         removeData(running.Accepetd_By.toString());
//         await session.commitTransaction();
//         session.endSession();
//         return res.status(400).send(helper.responseCb(false, 'You cannot win or lose when room code not available. Please cancel this game.', null));
//       }

//       // Update player status
//       const field = (running.Created_by == reqUser) ? 'Creator_Status' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status' : undefined);
//       const lastfield = (running.Created_by == reqUser) ? 'Creator_last_status' : ((running.Accepetd_By == reqUser) ? 'Acceptor_last_status' : undefined);
//       const fieldUpdatedAt = (running.Created_by == reqUser) ? 'Creator_Status_Updated_at' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status_Updated_at' : undefined);
//       running[field] = req.body.status;
//       running[lastfield] = req.body.status;
//       running[fieldUpdatedAt] = Date.now();

//       if (req.file) {
//         const files = (running.Created_by == reqUser) ? 'Creator_Screenshot' : ((running.Accepetd_By == reqUser) ? 'Acceptor_screenshot' : undefined);
    
//         const file = req.file;
//         const bucketFolder = ''; 
//         const result = await uploadFile(file, bucketFolder);
    
//         const imageUrl = `${process.env.AWS_ASSET_URL}${bucketFolder}${result.Key}`; 
//         running[files] = imageUrl;
//     }
    

//       // Handle game cancellation
//       if (req.body.status === 'cancelled') {
//         const reason = (running.Created_by == reqUser) ? 'Creator_Status_Reason' : ((running.Accepetd_By == reqUser) ? 'Acceptor_status_reason' : undefined);
//         running[reason] = req.body.reason;
//       }

//       if (running.Creator_Status == null || running.Acceptor_status == null) {
//         const updateResult = await RunningGame.findOneAndUpdate(
//           { _id: req.params.id, Status: 'running' },
//           { $set: { Status: 'pending' } },
//           { new: true }
//         );

//         if (updateResult != null) {
//           setTimeout(async (GameID) => {
//             const game = await RunningGame.findById(GameID);
//             if (game != null && game.Status == 'pending') {
//               game.Status = 'conflict';
//               await game.save();
//               io.emit('setGamelist', game);
//               io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//               io.emit('setGetUserBattle', { status: true, msg: "success", data: game });
//             }
//           }, 300000, req.params.id);
//           running.lock = false;
//           await running.save();
//           await session.commitTransaction();
//           session.endSession();
//           removeData(running.Created_by.toString());
//           removeData(running.Accepetd_By.toString());
//           let msgId = running?.Creator_Status === 'cancelled' ? running?.Accepetd_By : running?.Created_by;
//           if (running.Room_code === null || running.Room_code === '0' || running.Room_code === undefined) {
//             running.auto_cancel = true;
//             await running.save();
//             for (const [useritem, socketId] of liveUsers.entries()) {
//               if (useritem === msgId.toString()) {
//                 let msg = 'Game is Cancelled by the User. Please Cancel the game';
//                 socketId && io.to(`${socketId}`).emit("setGetUserBattle", responseCb(true, 'success', running));
//               }
//             }
//           }
//           io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//           return res.status(200).send(helper.responseCb(true, 'success', updateResult));
//         }
//       } else if (running.Creator_Status === 'lose' && running.Acceptor_status === 'cancelled') {
//         running.Status = 'conflict';
//         running.lock = false;
//         await running.save();
//         removeData(running.Created_by.toString());
//         removeData(running.Accepetd_By.toString());
//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//           .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList', responseCb(true, 'success', newGame));
//         return res.status(200).send(helper.responseCb(true, 'conflict', running));
//       } else if (running.Creator_Status === 'cancelled' && running.Acceptor_status === 'lose') {
//         running.Status = 'conflict';
//         running.lock = false;
//         await running.save();
//         removeData(running.Created_by.toString());
//         removeData(running.Accepetd_By.toString());
//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//           .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList', responseCb(true, 'success', newGame));
//         io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//         return res.status(200).send(helper.responseCb(true, 'conflict', running));
//       } 
//       else if (running.Creator_Status === 'cancelled' && running.Acceptor_status === 'cancelled') {
//         running.Status = 'cancelled';
//         running.auto_cancel = false;
//         const updateResult = new Game(running.toObject());
//         updateResult.Table_id = running._id.toString();
      
//         if (updateResult != null) {
//           // Fetch both users in parallel
//           const [user1, user2] = await Promise.all([
//             User.findById(updateResult.Accepetd_By),
//             User.findById(updateResult.Created_by)
//           ]);
      
//           // Update users' wallet balances and hold balances
//           user2.Wallet_balance += updateResult.Game_Ammount;
//           user1.Wallet_balance += updateResult.Game_Ammount;
//           user2.withdrawAmount += updateResult.creatorWithdrawDeducted;
//           user1.withdrawAmount += updateResult.acceptorWithdrawDeducted;
//           user1.hold_balance -= updateResult.Game_Ammount;
//           user2.hold_balance -= updateResult.Game_Ammount;
      
      
//           // Save both users in parallel
//           await Promise.all([user2.save(), user1.save()]);
      
//           // Create and save Temp documents in parallel
//           const [temp1, temp2] = await Promise.all([
//             new Temp({
//               amount: updateResult.Game_Ammount,
//               status: 'cancelled',
//               closing_balance: user1.Wallet_balance,
//               Req_type: "game",
//               user: user1._id,
//               battleId: running._id
//             }).save(),
//             new Temp({
//               amount: updateResult.Game_Ammount,
//               status: 'cancelled',
//               closing_balance: user2.Wallet_balance,
//               Req_type: "game",
//               user: user2._id,
//               battleId: updateResult._id
//             }).save()
//           ]);
      
      
//           updateResult.Winner_closingbalance += updateResult.Game_Ammount;
//           updateResult.Loser_closingbalance += updateResult.Game_Ammount;
//           updateResult.creatorClosingBalance = user2.Wallet_balance;
//           updateResult.acceptorClosingBalance = user1.Wallet_balance;
//           const status = await updateResult.save();
      
      
//           await RunningGame.findByIdAndDelete(updateResult._id);
      
//           const io = req.app.get('socketio');
//           for (const [user, socketId] of liveUsers.entries()) {
//             if (user === updateResult.Created_by.toString()) {
//               socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user2));
//             } else if (user === updateResult.Accepetd_By.toString()) {
//               socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user1));
//             }
//           }
      
//           // Notify remain here
      
//           const globalTemp = await globalTempDataCancel();
      
//           removeData(updateResult.Created_by.toString());
//           removeData(updateResult.Accepetd_By.toString());
//           await session.commitTransaction();
//           session.endSession();
      
//           // const newGame = await Game.find({}).populate("Created_by", "Name avatar _id").populate("Accepetd_By", "Name avatar _id");
//           // io.emit('setallGameList', responseCb(true, 'success', newGame));
//           io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
//           return res.status(200).send(helper.responseCb(true, 'success', updateResult));
//         }
//       }
      
//       else if (running.Creator_Status === 'lose' && running.Acceptor_status === 'lose') {
//         running.Status = 'conflict';
//         running.Table_id = running._id.toString();
//         running.lock = false;
//         var status = await running.save();
        

//         removeData(running.Created_by.toString())
//         removeData(running.Accepetd_By.toString())
//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//         .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList',responseCb(true,'success',newGame));
//         io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//         return res.status(200).send(helper.responseCb(true,'conflict',status))
//       }
//       else if ((running.Creator_Status === 'winn' && running.Acceptor_status === "winn") || (running.Creator_Status == 'cancelled' && running.Acceptor_status == "winn") || (running.Creator_Status == 'winn' && running.Acceptor_status == "cancelled")) {
//         running.Status = 'conflict';
//         running.Table_id = running._id.toString();
//         running.lock = false;
//         var status = await running.save();

//         // notify remain here
//         removeData(running.Created_by.toString())
//         removeData(running.Accepetd_By.toString())

//         await session.commitTransaction();
//         session.endSession();
//         const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//         .populate("Accepetd_By", "Name avatar _id");
//         io.emit('setallGameList',responseCb(true,'success',newGame));
//         io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//         return res.status(200).send(helper.responseCb(true,'conflict',status))
//       }
//       else
//        if ((running.Creator_Status == 'winn' && running.Acceptor_status == 'lose') || (running.Creator_Status == 'lose' && running.Acceptor_status == 'winn')) {
//         running.Status = 'completed';
//         running.Table_id = running._id.toString();
//         const updateResult = new Game(running.toObject());
//         if (updateResult != null) {
//           if (running.Creator_Status === 'winn' && running.Acceptor_status === 'lose') {
//             const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Created_by,running._id);
//             updateResult.Winner = running.Created_by;
//             // const userWinner = await User.findById(running.Created_by);
//             // const userLooser = await User.findById(running.Accepetd_By)
//             updateResult.winnAmount = winnAmount;
//             // const creator_closingbalance = running.Loser_closingbalance;
//             // const acceptor_closingbalance = running.Winner_closingbalance;
//             // updateResult.Winner_closingbalance = creator_closingbalance
//             // updateResult.Loser_closingbalance = acceptor_closingbalance;
            
//             var status = await updateResult.save();

//             await RunningGame.findByIdAndDelete(running._id);
//             await update_wallet(updateResult,updateResult.Created_by, updateResult.Accepetd_By, updateResult.Game_Ammount, winnAmount, updateResult.creatorWithdrawDeducted, updateResult._id, req, session);
//             await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win');
//             await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose');
//             await adminEaring(updateResult.Accepetd_By, earnAdmin, req.params.id);

//             const globalTempData = await globalTempDataSuccess(updateResult.Game_Ammount)

//             await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTempData);

//             await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTempData);

//             removeData(updateResult.Created_by.toString())
//             removeData(updateResult.Accepetd_By.toString())

//             await session.commitTransaction();
//             session.endSession();
//             const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//             .populate("Accepetd_By", "Name avatar _id");
//             io.emit('setallGameList',responseCb(true,'success',newGame));
//             io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//             return res.status(200).send(helper.responseCb(true,'success',updateResult))
//           }
//           else if (running.Acceptor_status === 'winn' && running.Creator_Status === 'lose') {
//             const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Accepetd_By,running._id);
//             updateResult.Winner = running.Accepetd_By;
//             updateResult.winnAmount = winnAmount;
//             // const userWinner = await User.findById(running.Accepetd_By);
//           //   const userLooser = await User.findById(running.Created_by);
//           //   const creator_closingbalance = running.Loser_closingbalance;
//           //  const acceptor_closingbalance = running.Winner_closingbalance;
//             // jdhdh wjdhjd
//             // updateResult.Winner_closingbalance = creator_closingbalance;
//             // updateResult.Loser_closingbalance = acceptor_closingbalance;
//             var status = await updateResult.save();
//             const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
//             .populate("Accepetd_By", "Name avatar _id");
//             io.emit('setallGameList',responseCb(true,'success',newGame));
//             await RunningGame.findByIdAndDelete(running._id);
//             await update_wallet(updateResult,updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, winnAmount, updateResult.acceptorWithdrawDeducted, updateResult._id, req, session);
//             await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose')
//             await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win')
//             await adminEaring(updateResult.Created_by, earnAdmin, updateResult._id)

//             // notify remain here

//             const globalTemp = await globalTempDataCancel();

//             await useTempDataForSuccess(updateResult.Accepetd_By._id, updateResult.Game_Ammount, globalTemp);

//             await useTempDataForSuccess(updateResult.Created_by._id, updateResult.Game_Ammount, globalTemp);

//             removeData(updateResult.Created_by.toString())
//             removeData(updateResult.Accepetd_By.toString())

//             await session.commitTransaction();
//             session.endSession();
//             io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
//             return res.status(200).send(helper.responseCb(true,'success',updateResult))
//           }
//         }
//       }
      
//     } else {
//       if (running) {
//         running.lock = false;
//         await running.save();
//       }
//     }
//   }
// });




exports.checksession = catchAsync(async (req, res) =>  {
  const session = req.session;
  res.send('session fire')
});


exports.challangeResultByAdmin = catchAsync(async (req, res) => {
  const io = req.app.get('socketio');
  const gameId = req.params.id;
  const userId = req.user.id;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Check if the game result is already posted
    const existNew = await Game.findOne({ _id: gameId });
    if (existNew) {
      await RunningGame.findByIdAndDelete(gameId);
      await session.commitTransaction();
      session.endSession();
      return res.send(responseCb(false, 'Result Already Posted.', null));
    }

    // Find the running game by ID and populate creator and acceptor fields
    const game = await RunningGame.findById({ _id: gameId })
      .populate("creator", "Name _id firebaseToken")
      .populate("acceptor", "Name _id firebaseToken");

    if (!game) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).send(responseCb(false, 'Game not found.', null));
    }

    // Check if both creator and acceptor are in a running game
    if (await checkBothValues(game.Created_by.toString(), game.Accepetd_By.toString())) {
      await session.abortTransaction();
      session.endSession();
      return res.send(responseCb(false, 'Mismatch - Another request in process. Please try again.', null));
    }

    const reqUser = userId;
    const winner = req.body.winner;

    // Determine winner and loser
    if (game.Created_by.toString() === winner.toString()) {
      game.Creator_Status = 'winn';
      game.Acceptor_status = 'lose';
    } else if (game.Accepetd_By.toString() === winner.toString()) {
      game.Creator_Status = 'lose';
      game.Acceptor_status = 'winn';
    }

    game.Status_Update_By = reqUser;
    game.Status = 'completed';
    game.Table_id = game._id;
    const updateResult = new Game(game.toObject());

    const isCreatorWinner = updateResult.Creator_Status === 'winn' && updateResult.Acceptor_status === 'lose';
    const { winnAmount, earnAdmin } = await adminProfit(
      updateResult.Game_Ammount,
      isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By,
      updateResult._id
    );

    await update_wallet(
      updateResult,
      isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By,
      isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by,
      updateResult.Game_Ammount,
      winnAmount,
      isCreatorWinner ? updateResult.creatorWithdrawDeducted : updateResult.acceptorWithdrawDeducted,
      updateResult._id,
      io,
      liveUsers
    );

    await Transaction(
      updateResult.Created_by,
      updateResult.Accepetd_By,
      winnAmount,
      isCreatorWinner ? 'I Win' : 'I Lose'
    );

    await Transaction(
      updateResult.Accepetd_By,
      updateResult.Created_by,
      updateResult.Game_Ammount,
      isCreatorWinner ? 'I Lose' : 'I Win'
    );

    await adminEaring(
      isCreatorWinner ? updateResult.Accepetd_By : updateResult.Created_by,
      earnAdmin,
      userId
    );

    updateResult.Winner = isCreatorWinner ? updateResult.Created_by : updateResult.Accepetd_By;
    updateResult.winnAmount = winnAmount;
    updateResult.action_by = userId;
    updateResult.actionby_Date = Date.now();

    await updateResult.save();

    await RunningGame.findByIdAndDelete(game._id);
    await session.commitTransaction();
    session.endSession();

    const globalTempData = await globalTempDataSuccess(updateResult.Game_Ammount);

    for (const [user, socketId] of liveUsers.entries()) {
      if (user === updateResult.Created_by.toString() || user === updateResult.Accepetd_By.toString()) {
        socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult));
      }
    }
    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

   

    for (const [user, socketId] of liveUsers.entries()) {
      socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult));
    }

    return res.send(responseCb(true, 'success', updateResult));

  } catch (error) {
    console.error('Error in challangeResultByAdmin:', error);

    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    console.log(error)
    return res.status(500).send(responseCb(false, 'Internal server error.', null));
  }
});

exports.challangeById = catchAsync(async (req, res) => {
  const gameId = req.params.id;
 
  let data;
     data = await RunningGame.findById(gameId)
      .populate("Created_by", "Name avatar _id hold_balance")
      .populate("Accepetd_By", "Name avatar _id hold_balance")
      .populate("Winner", "Name avatar _id")
      .populate("action_by");

  if (!data) {
      data = await Game.findById(gameId)
          .populate("Created_by", "Name avatar _id hold_balance")
          .populate("Accepetd_By", "Name avatar _id hold_balance")
          .populate("Winner", "Name avatar _id")
          .populate("action_by");
  }

  if (data) {
    return res.status(200).send({
          status: true,
          msg: "success",
          data: data,
      });
      
  }
  return res.status(200).send({
          status: true,
          msg: "Game Not Found",
         
      });
});

exports.updateGameStatusByAdmin = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");
  const gameId = req.params.id;
  const adminId = req.user.userId; // Admin ID

  try {
      // Fetch the game
      let game = await RunningGame.findById(gameId);
      if (!game) {
          return res.status(404).json({ success: false, msg: "Game Not Found" });
      }

      // Convert "running" or "pending" games to "conflict"
      if (game.Status === "running" || game.Status === "pending") {
          game.Status = "conflict"; 
          game.action_by = adminId;
          game.actionby_Date = Date.now();
          await game.save();

          io.emit("setBattleResultAdmin", responseCb(true, "Game marked as Conflict", game));

          return res.status(200).json({ 
              success: true, 
              msg: "Game status changed to conflict", 
              data: game 
          });
      }

      // Otherwise, update status normally
      game.Status = status;
      game.action_by = adminId;
      game.actionby_Date = Date.now();
      await game.save();

      io.emit("setBattleResultAdmin", responseCb(true, "Game status updated", game));

      return res.status(200).json({ 
          success: true, 
          msg: "Game status updated successfully", 
          data: game 
      });

  } catch (error) {
      console.error(error);
      return res.status(500).json({ 
          success: false, 
          msg: "Internal Server Error", 
          error: error.message 
      });
  }
});


exports.challangeCancelledResultByAdmin = catchAsync(async (req, res) => {
  const io = req.app.get('socketio');
  const gameId = req.params.id;
  const userId = req.user.userId;

  const existNew = await Game.countDocuments({ _id: gameId }, { limit: 1 })
  if (existNew != 0) {
      await RunningGame.findByIdAndDelete(gameId);
      socketId && io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'Result Already Post.', null))
      return;
  }


  const game1 = await RunningGame.findById(gameId)
  if (await checkBothValues(game1.Created_by.toString(), game1.Accepetd_By.toString())) {
      socketId && io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'mismatch - Another request in process. - please try again.', null))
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
          updateResult.creatorClosingBalance = user2.Wallet_balance;
          updateResult.acceptorClosingBalance = user1.Wallet_balance;
          updateResult.Cancelled_by = adminId;

          updateResult.action_by = adminId;
          updateResult.actionby_Date = Date.now();

          var status = await updateResult.save();
          await RunningGame.findByIdAndDelete(game1._id);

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
                  socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult))
              } else if (user === updateResult.Accepetd_By.toString()) {
                  socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult))
              }
          }
          io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
          const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
              .populate("Accepetd_By", "Name avatar _id");
          // io.emit('setallGameList', responseCb(true, 'sucess', newGames))
          io.emit('setBattleResultAdmin', responseCb(true, 'suceess', status))
          return;
      }
  }
  else if (game1.Status == "running" || game1.Status == "pending") {
      const user1 = await User.findById(game1.Accepetd_By);
      const user2 = await User.findById(game1.Created_by);
      game1.Status = 'cancelled';
      game1.Table_id = game1._id;
      const updateResult = new Game(game1.toObject());

      if (game1.Accepetd_By == game1.Created_by) {

          user2.Wallet_balance += game1.Game_Ammount;
          user2.withdrawAmount += game1.creatorWithdrawDeducted;
          if (user2.hold_balance >= game1.Game_Ammount) {
              user2.hold_balance -= game1.Game_Ammount;
          }
          user2.save();

          updateResult.Winner_closingbalance = user1.Wallet_balance;
          updateResult.Loser_closingbalance = user2.Wallet_balance;
          updateResult.creatorClosingBalance = user2.Wallet_balance;
          updateResult.acceptorClosingBalance = user1.Wallet_balance;
          updateResult.Status = "cancelled";
          updateResult.Cancelled_by = adminId;

          updateResult.action_by = adminId;
          updateResult.actionby_Date = Date.now();
          await RunningGame.findByIdAndDelete(game1._id);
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
          updateResult.creatorClosingBalance = user2.Wallet_balance;
          updateResult.acceptorClosingBalance = user1.Wallet_balance;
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

      removeData(game1.Created_by.toString())
      removeData(game1.Accepetd_By.toString())
      const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
          .populate("Accepetd_By", "Name avatar _id");
      // io.emit('setallGameList', responseCb(true, 'sucess', newGames))
      io.emit('setBattleResultAdmin', responseCb(true, 'suceess', updateResult))
      io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
  }
  else if (game1.Status == "requested") {
      const updateResult = new Game(game1.toObject());
      updateResult.Status = "cancelled";
      updateResult.Cancelled_by = adminId;

      updateResult.action_by = adminId;  //Added By team
      updateResult.actionby_Date = Date.now();  //Added By team
      // add wallet end

      await updateResult.save();
      await RunningGame.findByIdAndDelete(game1._id);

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

      for (const [user, socketId] of liveUsers.entries()) {
          if (user === updateResult.Created_by) {
              socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult))
          } else if (user === updateResult.Accepetd_By) {
              socketId && io.to(`${socketId}`).emit('setBattleResultAdmin', responseCb(true, 'success', updateResult))
          }
      }
      const newGames = await RunningGame.find().populate("Created_by", "Name avatar _id")
          .populate("Accepetd_By", "Name avatar _id");
      // io.emit('setallGameList', responseCb(true, 'sucess', newGames))
      io.emit('setBattleResultAdmin', responseCb(true, 'success', updateResult))
      io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
  }
  else if (game1.Status == "new") {
      await RunningGame.findByIdAndDelete(game1._id);
      io.to(socketId).emit('setBattleResultAdmin', responseCb(true, 'success', null))
      return;
  }
  else {
      io.to(socketId).emit('setBattleResultAdmin', responseCb(false, 'sorry', null))
      return;
  }
});


exports.userTotalBattles = catchAsync(async (req, res) => {
  const Created_by = req.params.id
  const Accepetd_By = req.params.id
      const data = await Game.find({ $or: [{ Created_by }, { Accepetd_By }] }).countDocuments()
      res.send(responseCb(true,'success',data));
})

exports.openBattles = catchAsync(async (req, res) => {
    try {
      let id = req.user.id;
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
      res.status(200).send(data);
    } catch (error) {
      console.error('Error fetching game list:', error);
    }
})


// async function handleActivity(user, reqType, txnMsg, session,headers,remoteAdr) {
//   const addActivity = new Activity({
//       User_id: user,
//       Req_type: reqType,
//       txn_msg: txnMsg,
//       actionBy: "63998a90bb964a22ec8b0e11",
//       ip: headers || remoteAdr,
//       createdAt: currdate(),
//   });
//   await addActivity.save();
//   if(session){
//     await session.commitTransaction();
//     session.endSession();
//   }
// }

exports.allGameList = catchAsync(async(req,res) =>{
  // const searchq = req.query._q;
  let io = req.app.get('socketio');
  const page = req.query.page || 1;
  const PAGE_SIZE = req.query._limit || 10;


  const [totalGame, totalRunningGame, dataGame, dataRunningGame] = await Promise.all([
    Game.countDocuments({}),
    RunningGame.countDocuments({}),
    Game.find()
        .populate("Created_by", "Name avatar _id")
        .populate("Accepetd_By", "Name avatar _id")
        .populate("Winner", "Name avatar _id")
        .populate("action_by","Name user_type")
        .sort({ updatedAt: -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * (page - 1))
        .lean(),
        RunningGame.find()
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
io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
return res.status(200).send({
  status: true,
  msg: "success",
  totalPages: totalPages,
  currentPage: page,
  data: sortedData,
});

});

exports.completeGameList = catchAsync(async (req,res) =>{
        let io = req.app.get('socketio');
        const page = req.query.page || 1;
        const PAGE_SIZE = req.query._limit || 10;
        const searchq = req.query._q;
        let query = { $and: [{ Status: "completed" }] }

        if (searchq) {
          const stringFields = Object.keys(game.schema.paths).filter(key => {
              const field = game.schema.paths[key];
              return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
          });
          query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
      }

      const [total, data] = await Promise.all([
        Game.countDocuments(query),
        Game.find(query)
      .populate("Created_by", "Name avatar _id")
      .populate("Accepetd_By", "Name avatar _id")
      .populate("Winner", "Name avatar _id")
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * (page - 1))
      .lean()
      //res.status(200).send(status)
      ]);

    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

    return res.status(200).send({
      Status: true,
      msg: "success",
      totalPages: totalPages,
      currentPage: page,
      totalEntries: total,
      data: data,
    })

});

exports.cancelledGameList = catchAsync(async (req,res) =>{
        let io = req.app.get('socketio');
        const page = req.query.page || 1;
        const PAGE_SIZE = req.query._limit || 10;
        const searchq = req.query._q;
        let query = { $and: [{ Status: "cancelled" }] }

        if (searchq) {
          const stringFields = Object.keys(Game.schema.paths).filter(key => {
              const field = Game.schema.paths[key];
              return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
          });
          query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
      }

      const [total, data] = await Promise.all([
        Game.countDocuments(query),
        Game.find(query)
      .populate("Created_by", "Name avatar _id")
      .populate("Accepetd_By", "Name avatar _id")
      .populate("Winner", "Name avatar _id")
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * (page - 1))
      .lean()
      //res.status(200).send(status)
]);

      const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
      io.emit('fetchUserGameHistory', responseCb(true, 'success', null));
      return res.status(200).send({
      Status: true,
      msg: "success",
      totalPages: totalPages,
      currentPage: page,
      totalEntries: total,
      data: data,
      })

});

exports.conflictGameList = catchAsync(async (req,res) =>{
  let io = req.app.get('socketio');
  const page = req.query.page || 1;
  const PAGE_SIZE = req.query._limit || 10;
  const searchq = req.query._q;
  let query = { $and: [{ Status: "conflict" }] }

  if (searchq) {
    const stringFields = Object.keys(RunningGame.schema.paths).filter(key => {
        const field = RunningGame.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
    });
    query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
}

const [total, data] = await Promise.all([
  RunningGame.countDocuments(query),
  RunningGame.find(query)
.populate("Created_by", "Name avatar _id")
.populate("Accepetd_By", "Name avatar _id")
.populate("Winner", "Name avatar _id")
.sort({ createdAt: -1 })
.limit(PAGE_SIZE)
.skip(PAGE_SIZE * (page - 1))
.lean()
//res.status(200).send(status)
]);

const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

return res.status(200).send({
Status: true,
msg: "success",
totalPages: totalPages,
currentPage: page,
totalEntries: total,
data: data,
})

});

exports.runnningGameList = catchAsync(async (req,res) =>{
  let io = req.app.get('socketio');
  const page = req.query.page || 1;
  const PAGE_SIZE = req.query._limit || 10;
  const searchq = req.query._q;
  let query = { $and: [{ Status: "running" }] }

    if (searchq) {
      const stringFields = Object.keys(RunningGame.schema.paths).filter(key => {
          const field = RunningGame.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
  }

    const [total, data] = await Promise.all([
      RunningGame.countDocuments(query),
      RunningGame.find(query)
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .lean()
    //res.status(200).send(status)
    ]);

    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

    return res.status(200).send({
    Status: true,
    msg: "success",
    totalPages: totalPages,
    currentPage: page,
    totalEntries: total,
    data: data,
    });

});

exports.pendingGameList = catchAsync(async (req,res) =>{
  let io = req.app.get('socketio');
  const page = req.query.page || 1;
  const PAGE_SIZE = req.query._limit || 10;
  const searchq = req.query._q;
  let query = { $and: [{ Status: "pending" }] }

    if (searchq) {
      const stringFields = Object.keys(RunningGame.schema.paths).filter(key => {
          const field = RunningGame.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
  }

    const [total, data] = await Promise.all([
      RunningGame.countDocuments(query),
      RunningGame.find(query)
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .lean()
    //res.status(200).send(status)
    ]);

    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

    return res.status(200).send({
    Status: true,
    msg: "success",
    totalPages: totalPages,
    currentPage: page,
    totalEntries: total,
    data: data,
    });

});

exports.newGameList = catchAsync(async (req,res) =>{
  let io = req.app.get('socketio');
  const page = req.query.page || 1;
  const PAGE_SIZE = req.query._limit || 10;
  const searchq = req.query._q;
  let query = { $and: [{ Status: "new" }] }

    if (searchq) {
      const stringFields = Object.keys(RunningGame.schema.paths).filter(key => {
          const field = RunningGame.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
  }

    const [total, data] = await Promise.all([
      RunningGame.countDocuments(query),
      RunningGame.find(query)
    .populate("Created_by", "Name avatar _id")
    .populate("Accepetd_By", "Name avatar _id")
    .populate("Winner", "Name avatar _id")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .lean()
    //res.status(200).send(status)
    ]);

    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
    io.emit('fetchUserGameHistory', responseCb(true, 'success', null));

    return res.status(200).send({
    Status: true,
    msg: "success",
    totalPages: totalPages,
    currentPage: page,
    totalEntries: total,
    data: data,
    });

});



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



async function update_wallet(updateResult, winID, loseID, gameAmount, winnAmount, deductedWithdrawl, gameId, req) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const winner = await User.findByIdAndUpdate(
      winID,
      {
        $inc: { 'Wallet_balance': winnAmount + gameAmount, 'withdrawAmount': (winnAmount + gameAmount), 'hold_balance': -gameAmount }
      },
      { new: true, session }
    );
     if(winner.withdrawAmount > winner.Wallet_balance){
    winner.withdrawAmount = winner.Wallet_balance;
    await winner.save();
  }
    
    let isCreatorWinner = winID.toString() === updateResult.Created_by.toString();
    updateResult.creatorClosingBalance = isCreatorWinner ? updateResult.creatorClosingBalance + gameAmount + winnAmount : updateResult.creatorClosingBalance;
    updateResult.acceptorClosingBalance = isCreatorWinner ? updateResult.acceptorClosingBalance :  updateResult.acceptorClosingBalance + gameAmount + winnAmount
    const temp1 = new Temp({
      amount: gameAmount,
      status: 'win',
      closing_balance: isCreatorWinner ? updateResult.creatorClosingBalance : updateResult.acceptorClosingBalance ,
      Req_type: "game",
      user: winID,
      battleId: gameId
    });
    await temp1.save({ session });

    const losser = await User.findByIdAndUpdate(
      loseID,
      {
        $inc: { 'loseAmount': gameAmount, 'hold_balance': -gameAmount }
      },
      { new: true, session }
    );

    const temp2 = new Temp({
      amount: gameAmount,
      status: 'loss',
      closing_balance: isCreatorWinner ? updateResult.acceptorClosingBalance : updateResult.creatorClosingBalance,
      Req_type: "game",
      user: loseID,
      battleId: gameId
    });
    await temp2.save({ session });

    updateResult.Winner_closingbalance = isCreatorWinner ? updateResult.creatorClosingBalance : updateResult.acceptorClosingBalance;
    updateResult.Loser_closingbalance = isCreatorWinner ? updateResult.acceptorClosingBalance : updateResult.creatorClosingBalance;
    await updateResult.save({ session });

    // const io = req.app.get('socketio');
    // for (const [user, socketId] of liveUsers.entries()) {
    //   if (user === winID.toString()) {
    //     socketId && io.to(`${socketId}`).emit('setProfile', winner);
    //   } else if (user === loseID.toString()) {
    //     socketId && io.to(`${socketId}`).emit('setProfile', losser);
    //   }
    // }
    
    await session.commitTransaction();
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
}



async function deduct_wallet(user1_id, user2_id, gameAmount, Game, req) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const user1 = await User.findById(user1_id).session(session);
    const user2 = await User.findById(user2_id).session(session);
    
    user2.Wallet_balance -= gameAmount;
    user1.Wallet_balance -= gameAmount;
    user2.hold_balance += gameAmount;
    user1.hold_balance += gameAmount;

    if((user1.Wallet_balance-withdrawAmount) < gameAmount){
      if (user1.withdrawAmount >= gameAmount) {
        user1.withdrawAmount -= gameAmount;
        Game.acceptorWithdrawDeducted = gameAmount;
      } else {
        Game.acceptorWithdrawDeducted = user1.withdrawAmount;
        user1.withdrawAmount = 0;
      }
    }
    

    if((user2.Wallet_balance-withdrawAmount) < gameAmount){
    if (user2.withdrawAmount >= gameAmount) {
      user2.withdrawAmount -= gameAmount;
      Game.creatorWithdrawDeducted = gameAmount;
    } else {
      Game.creatorWithdrawDeducted = user2.withdrawAmount;
      user2.withdrawAmount = 0;
    }
  }

    await user2.save({ session });
    await user1.save({ session });
    await Game.save({ session });

    const io = req.app.get('socketio');

    for (const [user, socketId] of liveUsers.entries()) {
      if (user === user2_id.toString()) {
        socketId && io.to(`${socketId}`).emit('setProfile', user2);
      } else if (user === user1_id.toString()) {
        socketId && io.to(`${socketId}`).emit('setProfile', user1);
      }
    }

    await session.commitTransaction();
    session.endSession();

    return { Winner_closingbalance: user1.Wallet_balance, Loser_closingbalance: user2.Wallet_balance };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
}


async function Transaction(user1, user2, amount, remark) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const transac = new myTransaction({
      User_id: user1,
      User2_id: user2,
      amount: amount,
      Remark: remark
    });

    await transac.save({ session });

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error; 
  }
}


async function adminEaring(loseId, amount, GameId) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const admin = new AdminEaring({
      Earned_Form: loseId,
      Ammount: amount,
      Game_id: GameId
    });

    await admin.save({ session });

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error; 
  }
}


// async function adminProfit(gameAmount, winID, battle_id) {
//   const session = await mongoose.startSession();
//   session.startTransaction();
//   try {
//     let updatesetting = await SiteSettings.findOne({}).session(session);
//     const winner = await User.findById(winID).session(session);
//     let referralPer = 0;
//     let commissionRange = gameAmount < 500 ? 5 : updatesetting.commissionRangeludo ? updatesetting.commissionRangeludo : 5;
    
//     if (winner.referral && updatesetting.isReferral) {
//       referralPer = updatesetting.referralCommission ? updatesetting.referralCommission : 0;
//       const referralUser = await User.find({ referral_code: winner.referral }).session(session);
//       if(referralUser && referralUser.length){
//       const referralTxn = new ReferralHis();
//       referralTxn.referral_code = winner.referral;
//       referralTxn.earned_from = winID;
//       referralTxn.amount = gameAmount * (referralPer / 100);
//       referralUser[0].referral_earning += gameAmount * (referralPer / 100);
//       referralUser[0].referral_wallet += gameAmount * (referralPer / 100);
//       referralTxn.closing_balance = referralUser[0].referral_wallet;
//       referralTxn.battleId = battle_id;
//       await referralTxn.save({ session });
//       await referralUser[0].save({ session });
//       }
      
//     }

//     let profit = gameAmount * commissionRange / 100;
//     profit = profit * 2;
//     winner.wonAmount += (gameAmount - profit);
//     await winner.save({ session });

//     let referralAmount = gameAmount * (referralPer / 100);
//     let winnAmount = gameAmount - profit;
//     let earnAdmin = profit - referralAmount;
    
//     let globalData = await GlobalTemporayData.findOne({ createdAt: { $gte: todayDate() } }).session(session);
    
//     if (globalData) {
//       globalData.admin_commision += earnAdmin;
//       globalData.refer_commision += referralAmount;
//       await globalData.save({ session });
//     } else {
//       const globalData1 = new GlobalTemporayData({
//         admin_commision: earnAdmin,
//         refer_commision: referralAmount,
//       });
//       await globalData1.save({ session });
//     }

//     await session.commitTransaction();
//     session.endSession();
    
//     return { winnAmount: winnAmount, earnAdmin: earnAdmin };
//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
//     throw error;
//   }
// }
async function adminProfit(gameAmount, winID, battle_id) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const settings = await SiteSettings.findOne({}).session(session);
    const winner = await User.findById(winID).session(session);
    
    // Set up default commission values
    const commissionRangeludo = winner.commissionRangeludo || settings.commissionRangeludo || 5;
    const commissionRange3 = winner.commissionRange3 || settings.commissionRange3 || 0;
    const commissionRange2 = winner.commissionRange2 || settings.commissionRange2 || 0;
    const referralPer = winner.referral && settings.isReferral ?  settings.referralCommission || 0 : 0;
    // console.error(referralPer,"referralPer")
    // Determine profit based on gameAmount
    let profit = 0;
    // if(gameAmount === 10){
    //     profit = 1
    // }else if(gameAmount === 20){
    //     profit = 1.5
    // }else if(gameAmount === 30){
    //     profit = 2
    // }else if(gameAmount === 40){
    //     profit = 2.5
    // }
    // else
    if (gameAmount > 500) {
      profit = (gameAmount * commissionRangeludo) / 100;
    } else if (gameAmount > 250) {
      profit = commissionRange3;
    } else if (gameAmount >= 50) {
      profit = (gameAmount * commissionRange2) / 100;
    } else {
      profit = (gameAmount * commissionRangeludo) / 100;
    }
    profit *= 2; 

    // Calculate referral earnings if applicable
    let referralAmount = 0;
    if (referralPer) {
      const referralUser = await User.findOne({ referral_code: winner.referral }).session(session);
      if (referralUser) {
          referralAmount = referralUser.referralCommission ? gameAmount * (referralUser.referralCommission / 100) : gameAmount * (referralPer / 100);
        referralUser.referral_earning += referralAmount;
        referralUser.referral_wallet += referralAmount;

        await new ReferralHis({
          referral_code: winner.referral,
          earned_from: winID,
          amount: referralAmount,
          closing_balance: referralUser.referral_wallet,
          battleId: battle_id
        }).save({ session });

        await referralUser.save({ session });
      }
    }

    // Calculate net amount to winner and admin's actual profit
    const netWinnerAmount = gameAmount - profit;
    const earnAdmin = profit - referralAmount;

    // Update winner's balance and save admin's profit data
    winner.wonAmount += netWinnerAmount;
    await winner.save({ session });

    // Update or create global temporary data for admin and referral commissions
    const today = todayDate();
    const globalData = await GlobalTemporayData.findOneAndUpdate(
      { createdAt: { $gte: today } },
      { $inc: { admin_commision: earnAdmin, refer_commision: referralAmount } },
      { upsert: true, session }
    );

    await session.commitTransaction();
    session.endSession();

    return { winnAmount: netWinnerAmount, earnAdmin };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
}


