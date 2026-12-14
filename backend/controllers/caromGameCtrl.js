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

function todayDate(datetime = new Date()) {
    var now = new Date();
    let newDate = new Date(now.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
    newDate.setUTCHours(0, 0, 0, 0);
    let formattedDate = newDate.toISOString();
    return formattedDate;
  }
exports.getCaromGameById = catchAsync(async (req, res) => {
    const {gameId} = req.params;
    const game = await RunningGame.findOne({_id:gameId,Status:'running',Game_type:'carom'})
    .populate("Created_by",'Name Wallet_balance avatar').populate("Accepetd_By",'Name Wallet_balance avatar')
    if(!game){
        return res.status(400).send({status:false,msg:"no game found",data:null})
    }
    res.send({status:false,msg:"success",data:game});
})

exports.updateCaromRoomCode = catchAsync(async (req, res) => {
    const {gameId} = req.params;
    const game = await RunningGame.findOne({_id:gameId,Status:'running',Game_type:'carom'})
    if(!game){
        return res.status(400).send({status:false,msg:"no game found",data:null})
    }
    game.Room_code = req.body.room_code;
    await game.save();
    res.send({status:true,msg:"success",data:game});
})

exports.validateRoomCode = catchAsync(async (req, res) => {
    const {gameId} = req.params;
    const game = await RunningGame.findOne({_id:gameId,Status:'running',Game_type:'carom'})
    if(!game){
        return res.status(400).send({status:false,msg:"no game found",data:null})
    }
    if(game.Room_code == req.body.room_code){
      return  res.send({status:true,msg:"success",data:null});
    }else{
       return res.send({status:false,msg:"invalid room code",data:null});
    }
})

exports.caromGameResult = catchAsync(async (req, res) => {
    const session = req.session;
    const io = req.app.get('socketio')
    const {winnerId} = req.body;
    const running = await RunningGame.findOneAndUpdate(
        { _id: req.params.id, lock: false },
        { $set: { lock: true } },
        { returnOriginal: false }
      ).populate("creator", "Created_by", "Name _id avatar").populate("acceptor", "Accepetd_By", "Name _id avatar");
    if(!running){
        await session.commitTransaction();
        session.endSession();
        return res.status(400).send({status:false,msg:"no game found",data:null})
    }
    const user = User.findById(winnerId);
    if(!user){
        return res.status(400).send({status:false,msg:"no user found",data:null})
    }
    setTimeout(async (GameID) => {
        await RunningGame.findOneAndUpdate(
          { _id: GameID, lock: true },
          { $set: { lock: false } },
          { returnOriginal: false }
        );
      }, 10000, req.params.id);
      if (await checkBothValues(running.Created_by.toString(), running.Accepetd_By.toString())) {
        return res.status(200).send(helper.responseCb(false, 'Mismatch - Another request in process. - please try again.', null));
      }
      const existNew = await Game.countDocuments({ _id: req.params.id }, { limit: 1 });
      if (existNew) {
        await RunningGame.findByIdAndDelete(req.params.id);
        return res.status(200).send(helper.responseCb(false, 'Result Already Post.', null));
      }
      if(running && running.Status !== "cancelled" && running.Status !== "completed"){
          if ((running.Room_code == null || running.Room_code === '0' || running.Room_code == '0' || running.Room_code === 0) && (req.body.status === "lose" || req.body.status === "winn")) {
              running.lock = false;
              await running.save();
              removeData(running.Created_by.toString());
              removeData(running.Accepetd_By.toString());
              await session.commitTransaction();
              session.endSession();
              return res.status(400).send(helper.responseCb(false, 'You cannot win or lose when room code not available. Please cancel this game.', null));
          }
          if (running.Created_by == winnerId) {
              running['Creator_Status'] = 'winn';
              running['Acceptor_status'] = 'lose';
              running['Creator_Status_Updated_at'] = Date.now();
          } else {
              running['Creator_Status'] = 'lose';
              running['Acceptor_status'] = 'winn';
              running['Acceptor_status_Updated_at'] = Date.now();
          }
      }
      if ((running.Creator_Status == 'winn' && running.Acceptor_status == 'lose') || (running.Creator_Status == 'lose' && running.Acceptor_status == 'winn')) {
        running.Status = 'completed';
        running.Table_id = running._id.toString();
        const updateResult = new Game(running.toObject());
        if (updateResult != null) {
          if (running.Creator_Status === 'winn' && running.Acceptor_status === 'lose') {
            const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Created_by,running._id);
            console.log(winnAmount,earnAdmin)
            updateResult.Winner = running.Created_by;
            updateResult.winnAmount = winnAmount;
            await updateResult.save();

            await RunningGame.findByIdAndDelete(running._id);
            await update_wallet(updateResult,updateResult.Created_by, updateResult.Accepetd_By, updateResult.Game_Ammount, winnAmount, updateResult.creatorWithdrawDeducted, updateResult._id, req, session);
            await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win');
            await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose');
            await adminEaring(updateResult.Accepetd_By, earnAdmin, req.params.id);

            await globalTempDataSuccess(updateResult.Game_Ammount)

            removeData(updateResult.Created_by.toString())
            removeData(updateResult.Accepetd_By.toString())

            await session.commitTransaction();
            session.endSession();
            // io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
            const allGames = await RunningGame.find({Game_type:"carom"})
            io.emit('setAutoCaromBattles',responseCb(true, 'success', allGames))
            return res.status(200).send(helper.responseCb(true,'success',updateResult))
          }
          else if (running.Acceptor_status === 'winn' && running.Creator_Status === 'lose') {
            const { winnAmount, earnAdmin } = await adminProfit(running.Game_Ammount, running.Accepetd_By,running._id);
            updateResult.Winner = running.Accepetd_By;
            updateResult.winnAmount = winnAmount;
            await updateResult.save();
            // const newGame = await RunningGame.find().populate("Created_by", "Name avatar _id")
            // .populate("Accepetd_By", "Name avatar _id");
            // io.emit('setallGameList',responseCb(true,'success',newGame));
            await RunningGame.findByIdAndDelete(running._id);
            await update_wallet(updateResult,updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, winnAmount, updateResult.acceptorWithdrawDeducted, updateResult._id, req, session);
            await Transaction(updateResult.Accepetd_By, updateResult.Created_by, updateResult.Game_Ammount, 'I Lose')
            await Transaction(updateResult.Created_by, updateResult.Accepetd_By, winnAmount, 'I Win')
            await adminEaring(updateResult.Created_by, earnAdmin, updateResult._id)

            // notify remain here

            const globalTemp = await globalTempDataCancel();

            removeData(updateResult.Created_by.toString())
            removeData(updateResult.Accepetd_By.toString())

            await session.commitTransaction();
            session.endSession();
            // io.emit('fetchUserGameHistory',responseCb(true, 'success', null));
            const allGames = await RunningGame.find({Game_type:"carom"})
            io.emit('setAutoCaromBattles',responseCb(true, 'success', allGames))
            return res.status(200).send(helper.responseCb(true,'success',updateResult))
          }
        }
      }
})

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

  async function update_wallet(updateResult,winID, loseID, gameAmount, winnAmount, deductedWithdrawl, gameId, req) {

    const winner = await User.findByIdAndUpdate(
      winID,
      {
        $inc: { 'Wallet_balance': winnAmount + gameAmount, 'withdrawAmount': (winnAmount + gameAmount), 'hold_balance': -gameAmount }
      }, { new: true }
    );
    const temp1 = await Temp({
      amount: gameAmount,
      status: 'win',
      closing_balance: winner.Wallet_balance,
      Req_type: "game",
      user: winID,
      battleId:gameId
    });
    
  
    
  
    // var addActivity = new Activity({
    //   User_id: winner._id,
    //   Req_type: "game",
    //   txn_msg: winner.Name + " hold_balance restore proceed on result 5, gameId: " + gameId + ". current hold balance " + winner.hold_balance + " Wallet_balance:" + winner.Wallet_balance,
    //   actionBy: req.user.id,
    //   ip: '192.168.0.0',
    //   createdAt: currdate(),
    // })
    // await addActivity.save();
    const losser = await User.findByIdAndUpdate(
      loseID,
      {
        $inc: { 'loseAmount': gameAmount, 'hold_balance': -gameAmount }
      }, { new: true }
    );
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
    // var addActivity4 = new Activity({
    //   User_id: losser._id,
    //   Req_type: "game",
    //   txn_msg: losser.Name + " hold_balance restored on result 5, gameId: " + gameId + ". current hold balance " + losser.hold_balance + " Wallet_balance:" + losser.Wallet_balance,
    //   actionBy: req.user.id,
    //   ip: '192.168.0.0',
    //   createdAt: currdate(),
    // })
    // await addActivity4.save();
    // const io = req.app.get('socketio');
  
    // for (const [user, socketId] of liveUsers.entries()) {
    //   if (user === winID.toString()) {
    //     socketId && io.to(`${socketId}`).emit('setProfile', winner)
    //   } else if (user === loseID.toString()) {
    //     socketId && io.to(`${socketId}`).emit('setProfile', losser)
    //   }
    // }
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
  