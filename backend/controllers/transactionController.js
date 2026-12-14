const router = require("express").Router();
// const Auth = require("../Middleware/Auth");
const catchAsync = require("./../utils/catchAsync");
const Transaction = require("./../schema/transaction/transaction");
const User = require("./../schema/user");
const Temp = require("./../schema/temp/temp");
const Game = require("./../schema/games");
const RunningGame = require("./../schema/runningGame");
const activity = require("./../schema/activity");
const SiteSettings = require("./../schema/settings");
const {responseCb} = require('./../utils/commonService');
const GlobalTemporayData = require('../schema/transaction/globalTempData');
const userTempData = require('../schema/transaction/userTempData')
const axios = require('axios')
const Global_t_data =require('../schema/transaction/globalTempData');
const User_t_data = require('../schema/transaction/userTempData');
const Razorpay = require("razorpay");
const mongoose = require('mongoose');
const { getMachineLearning } = require("firebase-admin/machine-learning");
const { liveUsers } = require("../socketServer");
const cron = require('node-cron');

const CREATE_ORDER_URL = "https://api.zapupi.com/api/create-order";
const ORDER_STATUS_URL = "https://api.zapupi.com/api/order-status";

const TOKEN_KEY   = process.env.ZAPUPI_TOKEN_KEY;
const SECRET_KEY  = process.env.ZAPUPI_SECRET_KEY;
const REDIRECT_URL = process.env.ZAPUPI_REDIRECT_URL 

const pickPayUrl = (json) => (json?.payment_url || json?.result?.payment_url || "").trim();
const normStatus = (v) => String(v || "").toUpperCase(); // "success" | "SUCCESS" -> "SUCCESS"



function currdate() {
  let currentDate = new Date();
  let newDate = new Date(
    currentDate.getTime() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000
  );
  let formattedDate = newDate.toISOString();
  return formattedDate;
};

function todayDate(datetime = new Date()) {
  var now = new Date();
  let newDate = new Date(now.getTime() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000);
  newDate.setUTCHours(0, 0, 0, 0);

  let formattedDate = newDate.toISOString();
  // console.error(formattedDate, 'formattedDate1');
  return formattedDate;
};

 const CLIENT_ID = "693855";
const CLIENT_SECRET = "d55d717b-758d-4e60-8064-96a65873e657";
const ENDPOINT_IP = "13.235.229.233";

exports.createOrderZapupi = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const orderId = Math.floor(Math.random() * (999999999 - 123456789 + 1)) + 123456789;

    const user = await User.findById(req.user.id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ status: false, message: "User not found" });
    }

    const {
      amount,
      custumer_mobile = user.Phone,
      redirect_url = REDIRECT_URL,
      remark = user.Email || "deposit",
    } = req.body;

    if (!amount || Number(amount) <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ status: false, message: "Valid amount is required" });
    }

    // Create pending docs (save after gateway success)
    const txn = new Transaction({
      amount: Number(amount),
      payment_gatway: "ZapUPI",
      status: "pending",
      Req_type: "deposit",
      User_id: req.user.id,
      closing_balance: user.Wallet_balance,
      order_id: String(orderId),
      lock: false,
    });

    const history = new Temp({
      amount: Number(amount),
      status: "pending",
      Req_type: "deposit",
      user: req.user.id,
      closing_balance: user.Wallet_balance,
      txn_id: txn._id,
    });

    // Prepare gateway body (redirect_url trimmed to remove accidental spaces)
    const data = new URLSearchParams({
      token_key: TOKEN_KEY,
      secret_key: SECRET_KEY,
      amount: String(amount),
      order_id: String(orderId),
      custumer_mobile: String(custumer_mobile || ""),
      redirect_url: String(redirect_url || "").trim(),
      remark: String(remark || "deposit"),
    });

    const { data: json } = await axios.post(CREATE_ORDER_URL, data, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      timeout: 20000,
    });

    // ZapUPI sometimes: {status:"success", payment_url,...}
    // sometimes: {status:"SUCCESS", result:{payment_url,...}}
    const payUrl = pickPayUrl(json);
    const ok = normStatus(json?.status) === "SUCCESS" && Boolean(payUrl);

    if (ok) {
      await txn.save({ session });
      await history.save({ session });
      await session.commitTransaction();

      return res.json({
        status: true,
        message: "Order created successfully",
        payment_url: payUrl,
        order_id: orderId,
      });
    }

    await session.abortTransaction();
    return res.status(400).json({
      status: false,
      message: json?.message || "Failed to create order",
      data: json || null,
    });
  } catch (error) {
    await session.abortTransaction();
    // console.error("ZapUPI create-order error:", error?.response?.data || error);
    return res.status(500).json({ status: false, message: "Internal server error", error: error.message });
  } finally {
    session.endSession();
  }
};

exports.webhookZapupi = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    // ZapUPI usually posts urlencoded; ensure app has urlencoded parser on this route
    const { order_id } = req.body || {};
    if (!order_id) {
      await session.abortTransaction();
      return res.status(400).json({ status: false, message: "Missing order_id" });
    }

    const txn = await Transaction.findOne({ order_id: String(order_id) }).session(session);
    if (!txn) {
      await session.abortTransaction();
      return res.status(404).json({ status: false, message: "No transaction found for order_id" });
    }

    if (txn.status === "success" || txn.status === "failed") {
      await session.abortTransaction();
      return res.json({ status: true, message: `Already ${txn.status}` });
    }

    if (txn.lock) {
      await session.abortTransaction();
      return res.json({ status: true, message: "Transaction is being processed" });
    }
    txn.lock = true;
    await txn.save({ session });

    const user = await User.findById(txn.User_id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ status: false, message: "User not found" });
    }

    const history = await Temp.findOne({ txn_id: txn._id }).session(session);
    if (!history) {
      await session.abortTransaction();
      return res.status(404).json({ status: false, message: "Temp history not found" });
    }

    // Verify with order-status
    const verifyBody = new URLSearchParams({
      token_key: TOKEN_KEY,
      secret_key: SECRET_KEY,
      order_id: String(order_id),
    });

    const { data: v } = await axios.post(ORDER_STATUS_URL, verifyBody, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      timeout: 20000,
    });

    const r = v?.result || v?.data || v || {};
    const txnStatus = normStatus(r?.txnStatus || r?.status);

    if (txnStatus === "COMPLETED" || txnStatus === "SUCCESS") {
      const creditAmt = parseFloat(r?.amount) || txn.amount || 0;

      user.Wallet_balance += creditAmt;
      user.totalDeposit = parseFloat(user.totalDeposit || 0) + creditAmt;

      txn.status = "success";
      txn.txn_msg = r?.resultInfo || v?.message || "Transaction successful";
      txn.referenceId = r?.utr || "";
      txn.utr = r?.utr || "";
      txn.remark = r?.remark || "";
      txn.updatedAt = new Date();

      history.status = "success";

      await Promise.all([user.save({ session }), txn.save({ session }), history.save({ session })]);

      // optional socket push
      const io = req.app.get("socketio");
      const liveUsers = req.app.get("liveUsers");
      if (io && liveUsers) {
        const sid = liveUsers.get(user._id.toString());
        if (sid) io.to(sid).emit("setUserProfile", { status: true, msg: "Transaction updated", data: user });
      }

      await session.commitTransaction();
      return res.json({ status: true, message: "Transaction success" });
    }

    if (txnStatus === "FAILED") {
      txn.status = "failed";
      txn.txn_msg = r?.resultInfo || v?.message || "Transaction failed";
      history.status = "failed";
      await Promise.all([txn.save({ session }), history.save({ session })]);
      await session.commitTransaction();
      return res.json({ status: true, message: "Transaction failed" });
    }

    await session.abortTransaction();
    return res.status(400).json({ status: false, message: "Pending or unverifiable status" });
  } catch (error) {
    await session.abortTransaction();
    console.error("ZapUPI webhook error:", error?.response?.data || error);
    return res.status(500).json({ status: false, message: "Internal server error", error: error.message });
  } finally {
    session.endSession();
  }
};

exports.checkOrderStatusZapupi = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const { order_id } = req.body || {};
    if (!order_id) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "order_id is required" });
    }

    const user = await User.findById(req.user.id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const txn = await Transaction.findOne({ order_id: String(order_id) }).session(session);
    if (!txn) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "No transaction found" });
    }

    const history = await Temp.findOne({ txn_id: txn._id }).session(session);
    if (!history) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Invalid transaction" });
    }

    if (txn.status === "success") {
      await session.abortTransaction();
      return res.status(200).json({
        success: true,
        message: "Transaction already processed",
        data: {
          txnStatus: txn.status,
          orderId: txn.order_id,
          amount: txn.amount,
          referenceId: txn.referenceId,
          utr: txn.utr,
          updatedAt: txn.updatedAt,
        },
      });
    }
    if (txn.lock) {
      await session.abortTransaction();
      return res.status(200).json({ success: true, message: "Transaction is being processed" });
    }

    const body = new URLSearchParams({
      token_key: TOKEN_KEY,
      secret_key: SECRET_KEY,
      order_id: String(order_id),
    });

    const { data } = await axios.post(ORDER_STATUS_URL, body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      timeout: 20000,
    });

    const r = data?.result || data?.data || data || {};
    const txnStatus = normStatus(r?.txnStatus || r?.status);

    if (txnStatus === "COMPLETED" || txnStatus === "SUCCESS") {
      const creditAmt = parseFloat(r?.amount) || txn.amount || 0;

      user.Wallet_balance += creditAmt;
      user.totalDeposit = parseFloat(user.totalDeposit || 0) + creditAmt;

      txn.status = "success";
      txn.txn_msg = r?.resultInfo || data?.message || "Transaction successful";
      txn.referenceId = r?.utr || "";
      txn.utr = r?.utr || "";
      txn.remark = r?.remark || "";
      txn.updatedAt = new Date();

      history.status = "success";

      await user.save({ session });
      await txn.save({ session });
      await history.save({ session });
      await session.commitTransaction();

      return res.json({
        success: true,
        message: "Transaction completed",
        data: {
          txnStatus,
          message: data?.message,
          orderId: r?.orderId || order_id,
          amount: r?.amount,
          date: r?.date,
          utr: r?.utr,
        },
      });
    }

    if (txnStatus === "FAILED") {
      txn.status = "failed";
      txn.txn_msg = r?.resultInfo || data?.message || "Transaction failed";
      history.status = "failed";
      await txn.save({ session });
      await history.save({ session });
      await session.commitTransaction();

      return res.status(400).json({ success: false, message: "Transaction failed", data: r });
    }

    await session.abortTransaction();
    return res.status(400).json({
      success: false,
      message: data?.message || "Transaction status could not be fetched",
      data,
    });
  } catch (error) {
    await session.abortTransaction();
    console.error("ZapUPI status-check error:", error?.response?.data || error);
    return res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  } finally {
    session.endSession();
  }
};


exports.razorPayTxnStatus = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);
  const paymentLinkId = req.params.id;

  const instance = new Razorpay({ key_id: 'rzp_test_qKESyo51W8yuCg', key_secret: 'Y6knlH9aHttA7ieZ0Xa1bIj2', headers: { 'Content-Type': 'application/json' } });
  const response = await instance.paymentLink.fetch(paymentLinkId);

  if (!response) {
      return res.send({ status: true, msg: 'Error occurred, payment could not be completed', data: null });
  }

  const existingTransaction = await Transaction.findOne({ order_id: response.order_id });
  if (existingTransaction) {
      return res.send({ status: "paid", msg: 'Transaction already processed', data: existingTransaction });
  }

  const amount = response.amount / 100;
  const closingBalance = parseFloat(user.Wallet_balance) + amount;

  const saveTransaction = await Transaction({
      User_id: req.user.id,
      amount: amount,
      order_id: response.order_id,
      method: response.payments[0]?.method,
      Req_type: "deposit",
      payment_gatway: "razorpay",
      status: response.status,
      referenceId: response.payments[0]?.payment_id,
      closing_balance: closingBalance
  });

  const temp = await Temp({
      amount: amount,
      status: response.status,
      closing_balance: closingBalance,
      Req_type: "deposit",
      user: req.user.id,
  });
  await temp.save();

  const globalTemp = await saveTransaction.save();
  user.closing_balance = closingBalance;
  user.Wallet_balance = closingBalance;
  user.totalDeposit = parseFloat(user.totalDeposit) + amount;
  await user.save();

  await globalTempDataSuccess(amount);
  await useTempDataForSuccess(req.user.id, amount, globalTemp);

  return res.send({ status: true, msg: 'Success', data: response });
});
let withdrawLock = false;


// exports.withdrawRequest = catchAsync(async (req, res) => {
//   if (withdrawLock) {
//     return res.status(400).send(responseCb(false, 'A withdrawal request is already being pending.', null));
//   }
//   withdrawLock = true;
//   setTimeout(() => {
//     withdrawLock = false;
//   }, 10000);
//   const updatesetting = await SiteSettings.findOne({});
//   const withdrawTime = parseInt(updatesetting.withdrawTime) || 18000000;
//   const user = await User.findById(req.user.id);
//   const lasttrans = await Transaction.findOne({ 'User_id': req.user.id, Req_type: "withdraw" }).sort({ _id: -1 });
//   const lasttemp = await Temp.findOne({ 'user': req.user.id, Req_type: "withdraw", status: "pending" }).countDocuments();
//   const isPassed = await Transaction.findOne({User_id:req.user.id,passToGateway:true,status:"pending"})
//   const currentTime = Date.now();

//   const pendingGame = await RunningGame.find({
//       $or: [
//           { Created_by: req.user.id },
//           { Accepetd_By: req.user.id },
//       ],
//   });
//   if (pendingGame.length !== 0) {
//       return res.status(400).send(responseCb(false, `You are enrolled in a game.`, null));
//   }
//   if (!req.body.emergencyWithdraw && user.lastWitdrawl && (user.lastWitdrawl + withdrawTime > currentTime)) {
//       return res.status(400).send(responseCb(false, `You can't withdraw for ${withdrawTime / 3600000} hours since the last withdrawal.`, null));
//   }
//   if (lasttemp !== 0 && !req.body.emergencyWithdraw && !isPassed) {
//       return res.status(400).send(responseCb(false, `Your previous request is already pending.`, null));
//   }
//   if (req.body.amount < 1) {
//       return res.status(400).send(responseCb(false, `Withdrawal amount should be greater than or equal to 2 Rupees.`, null));
//   }
//   if (user.withdraw_holdbalance !== 0 && lasttrans && lasttrans.status === 'pending' && !isPassed) {
//       return res.status(400).send(responseCb(false, `Your previous request is already in processed.`, null));
//   }
//   if (user.Wallet_balance < req.body.amount || user.withdrawAmount < parseFloat(req.body.amount)) {
//       return res.status(400).send(responseCb(false, `Insufficient balance.`, null));
//   }
//   const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
//     if (mismatchValue != 0) {
//       return res.status(400).send(responseCb(false, 'Mismatch Exist', null));
//     }
// //   if (user.verified !== 'verified') {
// //      return res.status(400).send(responseCb(false, `complete your kyc.`, null));
// //   }
//   // if (user.verified === 'pending' && updatesetting?.mannualUpi === false) {
//   //   return res.status(400).send(responseCb(false, `kyc is pending.`, null));
//   // }
//   user.Wallet_balance -= parseFloat(req.body.amount);
//   user.withdrawAmount -= parseFloat(req.body.amount);
//   user.withdraw_holdbalance += parseFloat(req.body.amount);
//   user.lastWitdrawl = Date.now();
//   await user.save();
//   const clientIp = req.headers['x-real-ip'];
//   const clientForwardedIp = req.headers['x-forwarded-for'];
//   const clientRemoteIp = req.headers['remote-host'];
//   const emergWithamount = parseFloat(req.body.amount) * updatesetting.emergencyWithdrawDeduct / 100;
//   const newwithamount = parseFloat(req.body.amount) - emergWithamount;

//   const uniqueId = generateUniqueId();
//     let referId = `MAN${uniqueId}`;
//   const txn = new Transaction({
//       User_id: user._id,
//       Req_type: 'withdraw',
//       order_token : referId,
//       referenceId:referId,
//       Withdraw_type: req.body.type,
//       payment_gatway: req.body.payment_gatway || '',
//       closing_balance: user.Wallet_balance,
//       status: 'pending',
//       client_ip: clientIp,
//       client_forwarded_ip: clientForwardedIp,
//       client_remote_ip: clientRemoteIp,
//       amount: req.body.amount,
//       emergencyWithdraw: req.body.emergencyWithdraw ? true : false,
//   });

//   if (req.body.emergencyWithdraw) {
//       txn.txn_msg = `${req.body.amount} after 5% charger on emergency Withdraw amount is ${newwithamount}`;
//   }

//   await txn.save();

 
//   const withdraw = new Temp({
//       Req_type: "withdraw",
//       type: req.body.type,
//       user: user._id,
//       status: "pending",
//       closing_balance: user.Wallet_balance,
//       amount: req.body.amount,
//       txn_id: txn._id,
//   });

//   await withdraw.save();

//   if(req.body.payment_gatway === 'MANNUAL' && req.body.type === 'upitransfer'){
//     return res.send({status:true,msg:"success",data:null});
//   }

//   let data = JSON.stringify({
//     "name": user.holder_name,
//     "email": user.Email,
//     "contact": req.user.Phone,
//     "type": "customer",
//     "reference_id": req.user._id
// });


// let config = {
//     method: 'post',
//     maxBodyLength: Infinity,
//     url: 'https://api.razorpay.com/v1/contacts',
//     auth: {
//         username: 'rzp_test_qKESyo51W8yuCg',
//         password: 'Y6knlH9aHttA7ieZ0Xa1bIj2'
//     },
//     headers: {
//         'content-type': 'application/json'
//     },
//     data: data
// };

// const response = await axios.request(config);

// let data1 = JSON.stringify({
//   "contact_id": response.data.id,
//   "account_type": "bank_account",
//   "bank_account": {
//       "name": user.holder_name,
//       "ifsc": user.ifsc_code,
//       "account_number": user.account_number
//   }
// });
// //   console.error(data1,'data1')

// let config1 = {
//   method: 'post',
//   maxBodyLength: Infinity,
//   url: 'https://api.razorpay.com/v1/fund_accounts',
//   auth: {
//       username: 'rzp_test_qKESyo51W8yuCg',
//       password: 'Y6knlH9aHttA7ieZ0Xa1bIj2'
//   },
//   headers: {
//       'content-type': 'application/json'
//   },
//   data: data1
// };

// await axios.request(config1)
//   .then(async (response) => {
//       //   console.log(JSON.stringify(response.data),'fund_accounts');
//       const user1 = await User.findByIdAndUpdate(req.user._id, {
//           rzp_fund_acc: response.data.id,
//           rzp_contact: response.data.contact_id,
//       }, { new: true }).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
//       return res.status(200).send(responseCb(true, 'Your withdraw request submitted successfully.', user1));
//   })
//   .catch((error) => {
//       // console.log(error.response,'error')
//     return  res.status(200).send({ status: false, msg: error?.response?.data?.error?.description, data: error.response.data });
//   });

  
// });

exports.withdrawRequest = catchAsync(async (req, res) => {
  if (withdrawLock) {
    return res.status(400).send(responseCb(false, 'A withdrawal request is already being pending.', null));
  }
  withdrawLock = true;
  setTimeout(() => { withdrawLock = false; }, 10000);

  const updatesetting = await SiteSettings.findOne({});
  const withdrawTime = parseInt(updatesetting.withdrawTime) || 18000000; // 5h default
  const user = await User.findById(req.user.id);
  const lasttrans = await Transaction.findOne({ 'User_id': req.user.id, Req_type: "withdraw" }).sort({ _id: -1 });
  const lasttemp = await Temp.findOne({ 'user': req.user.id, Req_type: "withdraw", status: "pending" }).countDocuments();
  const isPassed = await Transaction.findOne({ User_id: req.user.id, passToGateway: true, status: "pending" });
  const currentTime = Date.now();
  const withdrawType = req.body.method; // 'banktransfer' | 'upitransfer' | 'qrtransfer'
  const gateway = req.body.payment_gatway || '';

  // ✅ Check for running games
  const pendingGame = await RunningGame.find({
    $or: [{ Created_by: req.user.id }, { Accepetd_By: req.user.id }],
  });
  if (pendingGame.length !== 0) {
    return res.status(400).send(responseCb(false, `You are enrolled in a game.`, null));
  }

  // ✅ Check withdraw time limit
  if (!req.body.emergencyWithdraw && user.lastWitdrawl && (user.lastWitdrawl + withdrawTime > currentTime)) {
    return res.status(400).send(responseCb(false, `You can't withdraw for ${withdrawTime / 3600000} hours since the last withdrawal.`, null));
  }

  // ✅ Prevent multiple pending withdrawals
  if (lasttemp !== 0 && !req.body.emergencyWithdraw && !isPassed) {
    return res.status(400).send(responseCb(false, `Your previous request is already pending.`, null));
  }

  // ✅ Amount validation
  if (req.body.amount < 1) {
    return res.status(400).send(responseCb(false, `Withdrawal amount should be greater than or equal to 2 Rupees.`, null));
  }

  if (user.withdraw_holdbalance !== 0 && lasttrans && lasttrans.status === 'pending' && !isPassed) {
    return res.status(400).send(responseCb(false, `Your previous request is already in processed.`, null));
  }

  if (user.Wallet_balance < req.body.amount || user.withdrawAmount < parseFloat(req.body.amount)) {
    return res.status(400).send(responseCb(false, `Insufficient balance.`, null));
  }

  // ✅ Balance mismatch check
  const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
  if (mismatchValue != 0) {
    return res.status(400).send(responseCb(false, 'Mismatch Exist', null));
  }

  // ✅ QR-specific validation
  if (withdrawType === 'qrtransfer') {
    if (!user.qr_name || !user.qr_image) {
      return res.status(400).send(responseCb(false, `QR details missing. Please add QR Name and QR Image in profile.`, null));
    }
  }

  // ✅ Deduct and hold funds
  user.Wallet_balance -= parseFloat(req.body.amount);
  user.withdrawAmount -= parseFloat(req.body.amount);
  user.withdraw_holdbalance += parseFloat(req.body.amount);
  user.lastWitdrawl = Date.now();
  await user.save();

  const emergWithamount = parseFloat(req.body.amount) * updatesetting.emergencyWithdrawDeduct / 100;
  const newwithamount = parseFloat(req.body.amount) - emergWithamount;

  const uniqueId = generateUniqueId();
  const referId = `MAN${uniqueId}`;

  // ✅ Create transaction
  const txn = new Transaction({
    User_id: user._id,
    Req_type: 'withdraw',
    order_token: referId,
    referenceId: referId,
    Withdraw_type: withdrawType,
    payment_gatway: gateway,
    closing_balance: user.Wallet_balance,
    status: 'pending',
    amount: req.body.amount,
    taken:`previous ${user.upi_id}/${user.account_number}`,
    emergencyWithdraw: req.body.emergencyWithdraw ? true : false,
  });

  if (req.body.emergencyWithdraw) {
    txn.txn_msg = `${req.body.amount} after 5% charge on emergency Withdraw amount is ${newwithamount}`;
  }

  await txn.save();

  // ✅ Create Temp record
  const withdrawTemp = new Temp({
    Req_type: "withdraw",
    type: withdrawType,
    user: user._id,
    status: "pending",
    closing_balance: user.Wallet_balance,
    amount: req.body.amount,
    txn_id: txn._id,
    ...(withdrawType === 'qrtransfer' ? { qr_name: user.qr_name, qr_image: user.qr_image } : {})
  });

  await withdrawTemp.save();

  // ✅ Always return success for manual/QR/UPI withdraws (no external API)
  return res.status(200).send(responseCb(true, 'Your withdraw request submitted successfully.', null));
});




exports.createOrderImb = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const orderId = Math.floor(Math.random() * (999999999 - 123456789 + 1)) + 123456789;
    const token = "b703874920dc584139d461a727fe8042";
    const url = "https://pay.imb.org.in/api/create-order";

    const user = await User.findById(req.user.id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ status: false, msg: "User not found" });
    }

    const {
      customer_mobile = user.Phone,
      amount,
      redirect_url = "https://ncrfun.com/",
      remark1 = user.Email || "custom@gmail.com",
      remark2 = "deposit",
    } = req.body;

    if (!amount) {
      await session.abortTransaction();
      return res.status(400).json({ status: false, msg: "Amount is required" });
    }

    const txn = new Transaction({
      amount,
      payment_gatway: "IMBPG",
      status: "pending",
      Req_type: "deposit",
      User_id: req.user.id,
      closing_balance: user.Wallet_balance,
    });

    const history = new Temp({
      amount,
      status: "pending",
      Req_type: "deposit",
      user: req.user.id,
      closing_balance: user.Wallet_balance,
      txn_id: txn._id,
    });

    const data = new URLSearchParams({
      customer_mobile,
      user_token: token,
      amount: amount.toString(),
      order_id: orderId.toString(),
      redirect_url,
      remark1,
      remark2,
    });

    const response = await axios.post(url, data, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    const jsonResponse = response.data;
    if (jsonResponse && jsonResponse.result) {
      const paymentUrl = jsonResponse.result.payment_url;
      txn.order_id = orderId;

      await txn.save({ session });
      await history.save({ session });

      await session.commitTransaction();
      return res.json({
        status: true,
        msg: "Order created successfully",
        payment_url: paymentUrl,
        order_id: orderId,
      });
    } else {
      await session.abortTransaction();
      return res.status(400).json({ status: false, msg: "Failed to create order", data: jsonResponse });
    }
  } catch (error) {
    await session.abortTransaction();
    console.error(error)
    return res.status(500).json({ status: false, msg: "Internal server error", error: error.message });
  } finally {
    session.endSession();
  }
};



exports.webhookImb = async (req, res) => {
  const session = await mongoose.startSession();
  console.log("🟢 IMB Webhook hit:", req.body);

  try {
    session.startTransaction();

    // 1) Destructure the incoming payload exactly as you showed it
    const {
      status: gatewayStatus,
      order_id,
      message,
      result = {}
    } = req.body;

    const {
      txnStatus,
      resultInfo,
      orderId: resultOrderId,
      amount: resultAmount,
      date: resultDate,
      utr,
      customer_mobile,
      remark1,
      remark2
    } = result;

    const io = req.app.get("socketio");

   
    if (!gatewayStatus || !order_id) {
      await session.abortTransaction();
      return res.status(400).json({
        status: false,
        msg: "Missing required fields: status or order_id"
      });
    }

  
    const txn = await Transaction
      .findOne({ order_id: order_id, status: "pending", lock: false })
      .session(session);
    if (!txn) {
      await session.abortTransaction();
      return res.status(404).json({
        status: false,
        msg: "No matching pending transaction found"
      });
    }

 
    txn.lock = true;

  
    const history = await Temp
      .findOne({ txn_id: txn._id })
      .session(session);
    if (!history) {
      await session.abortTransaction();
      return res.status(404).json({
        status: false,
        msg: "Temp history not found"
      });
    }

    const user = await User
      .findById(txn.User_id)
      .session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({
        status: false,
        msg: "User not found"
      });
    }

 
    if (gatewayStatus === "SUCCESS" && txnStatus === "COMPLETED") {
      txn.status      = "success";
      txn.txn_msg     = resultInfo || message || "Transaction successful";
      txn.referenceId = utr || "";
      txn.utr         = utr || "";
      txn.remark      = remark1 || remark2 || "";
      txn.updatedAt   = new Date();

      history.status = "success";


      const creditAmt = parseFloat(resultAmount) || txn.amount;
      user.Wallet_balance += creditAmt;
      user.totalDeposit = parseFloat(user.totalDeposit || 0) + creditAmt
       user.closing_balance += creditAmt;
    //   await globalTempDataDepositSuccess(creditAmt);

    } else if (gatewayStatus === "FAILD" || txnStatus === "FAILED") {
      txn.status  = "failed";
      txn.txn_msg = resultInfo || message || "Transaction failed";
      history.status = "failed";

    } else {
      await session.abortTransaction();
      return res.status(400).json({
        status: false,
        msg: "Invalid status or txnStatus received"
      });
    }

   
    const socketId = liveUsers.get(user._id.toString());
    if (socketId) {
      io.to(socketId).emit("setUserProfile", {
        status: true,
        msg: "Transaction updated",
        data: user
      });
    }

 
    await Promise.all([
      txn.save({ session }),
      history.save({ session }),
      user.save({ session })
    ]);

    await session.commitTransaction();
    console.log("✅ Webhook processed:", txn.status);

    return res.json({
      status: true,
      msg: `Transaction ${txn.status} for Order ID: ${order_id}`
    });

  } catch (error) {
    await session.abortTransaction();
    console.error("❌ Webhook Error:", error);
    return res.status(500).json({
      status: false,
      msg: "Internal server error",
      error: error.message
    });
  } finally {
    session.endSession();
  }
};


// exports.checkOrderStatusImb = async (req, res) => {
//   const session = await mongoose.startSession(); // Start MongoDB session

//   try {
//     session.startTransaction(); // Begin transaction

//     const API_URL = "https://pay.imb.org.in/api/check-order-status";
//     const USER_TOKEN = "95eadb480867fe35d710430ab9ff997c";

//     // Extract and validate order_id from request body
//     const { order_id } = req.body;
//     if (!order_id) {
//       return res.status(400).json({
//         success: false,
//         message: "order_id is required",
//       });
//     }

//     // Fetch user
//     const user = await User.findById(req.user.id).session(session);
//     if (!user) {
//       await session.abortTransaction();
//       return res.status(404).json({ success: false, message: "User not found" });
//     }

//     // Fetch Transaction
//     const txn = await Transaction.findOne({ order_id }).session(session);
//     if (!txn) {
//       await session.abortTransaction();
//       return res.status(404).json({ success: false, message: "No transaction found" });
//     }

//     // Fetch Temp History
//     const history = await Temp.findOne({ txn_id: txn._id }).session(session);
//     if (!history) {
//       await session.abortTransaction();
//       return res.status(404).json({ success: false, message: "Invalid transaction" });
//     }

//     // Prepare form data for external API request
//     const postData = new URLSearchParams({
//       user_token: USER_TOKEN,
//       order_id: order_id,
//     });

//     // Send POST request to check order status
//     const response = await axios.post(API_URL, postData, {
//       headers: { "Content-Type": "application/x-www-form-urlencoded" },
//     });

//     const responseData = response.data;

//     if (responseData.status === "COMPLETED") {
//       const result = responseData.result;

//       // Update user, transaction, and history
//       user.Wallet_balance += result.amount;
//       user.totalDeposit += result.amount;

//       txn.status = "paid";
//       txn.order_token = result.utr;
//       txn.closing_balance += result.amount;

//       history.status = "paid";
//       history.closing_balance += result.amount;

//       // Save changes atomically
//       await user.save({ session });
//       await txn.save({ session });
//       await history.save({ session });

//       await session.commitTransaction(); // Commit transaction

//       res.json({
//         success: true,
//         message: "Transaction details fetched successfully",
//         data: {
//           txnStatus: result.txnStatus,
//           message: responseData.message,
//           orderId: result.orderId,
//           amount: result.amount,
//           date: result.date,
//           utr: result.utr,
//         },
//       });
//     } else {
//       // Handle failed transaction status
//       await session.abortTransaction();
//       return res.status(400).json({
//         success: false,
//         message: responseData.message || "Transaction status could not be fetched",
//       });
//     }
//   } catch (error) {
//     await session.abortTransaction(); // Roll back changes on error
//     console.error("Error while checking order status:", error.message);
//     res.status(500).json({
//       success: false,
//       message: "Internal server error",
//       error: error.message,
//     });
//   } finally {
//     session.endSession(); // End the session
//   }
// };

exports.checkOrderStatusImb = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const API_URL = "https://pay.imb.org.in/api/check-order-status";
    const USER_TOKEN = "95eadb480867fe35d710430ab9ff997c";

    const { order_id } = req.body;
    if (!order_id) {
      return res.status(400).json({ success: false, message: "order_id is required" });
    }

    const user = await User.findById(req.user.id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const txn = await Transaction.findOne({ order_id }).session(session);
    if (!txn) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "No transaction found" });
    }

    const history = await Temp.findOne({ txn_id: txn._id }).session(session);
    if (!history) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Invalid transaction" });
    }

    // ✅ Prevent double processing
    if (txn.status === "success") {
      await session.abortTransaction();
      return res.status(200).json({
        success: true,
        message: "Transaction already processed",
        data: {
          txnStatus: txn.status,
          orderId: txn.order_id,
          amount: txn.amount,
          referenceId: txn.referenceId,
          utr: txn.utr,
          updatedAt: txn.updatedAt,
        },
      });
    }

    // ✅ Call IMB API to check status
    const postData = new URLSearchParams({
      user_token: USER_TOKEN,
      order_id: order_id,
    });

    const response = await axios.post(API_URL, postData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    const responseData = response.data;
    const result = responseData.result || {};

    // ✅ If transaction is completed, credit user
    if (responseData.status === "SUCCESS" && result.txnStatus === "COMPLETED") {
      const creditAmt = parseFloat(result.amount) || txn.amount;

      user.Wallet_balance += creditAmt;
      user.totalDeposit = parseFloat(user.totalDeposit || 0) + creditAmt;

      txn.status = "success";
      txn.txn_msg = result.resultInfo || responseData.message || "Transaction successful";
      txn.referenceId = result.utr || "";
      txn.utr = result.utr || "";
      txn.remark = result.remark1 || result.remark2 || "";
      txn.updatedAt = new Date();
      txn.closing_balance += creditAmt;

      history.status = "success";
      history.closing_balance += creditAmt;

      await user.save({ session });
      await txn.save({ session });
      await history.save({ session });

      await session.commitTransaction();

      return res.json({
        success: true,
        message: "Transaction details fetched successfully",
        data: {
          txnStatus: result.txnStatus,
          message: responseData.message,
          orderId: result.orderId,
          amount: result.amount,
          date: result.date,
          utr: result.utr,
        },
      });
    } else {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: responseData.message || "Transaction status could not be fetched",
      });
    }
  } catch (error) {
    await session.abortTransaction();
    console.error("Error while checking order status:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};


exports.markAsPassed = catchAsync(async (req, res) => {
    const id = req.params.id;
    const txn = await Transaction.findById(id);
    if(!txn){
        return res.status(404).json({status:false,msg:"no transaction found"})
    }
    txn.passToGateway = true;
    await txn.save();
    res.json({status:true,msg:"success"});
})

async function globalTempDataSuccess (amount) {
  let globalData = await GlobalTemporayData.findOne(
    { createdAt: { $gte: todayDate() } });

  if (globalData) {
    globalData.totaldeposit += 1;
    globalData.totaldepositamount += parseFloat(amount);
    await globalData.save();
  } else {
    const globalData1 = new GlobalTemporayData({
      totaldeposit : 1,
      totaldepositamount : parseFloat(amount)
    });
    await globalData1.save();
  }
  return globalData;
};

async function useTempDataForSuccess(userId,amt,globalTemp){
  let userTemp = await userTempData.findOne({
    User_id: userId,
    createdAt: { $gte: todayDate() }
  });

  if (userTemp) {
    userTemp.totaldeposit += 1;
    userTemp.totaldepositamount += parseFloat(amt);
    await userTemp.save();
  } else {
     const data = await userTempData({
      User_id: userId,
      GlobalTemporayData_id: globalTemp._id,
      totaldeposit : 1,
      totaldepositamount : parseFloat(amt)
    });
    await data.save();
  }
};



exports.withdrawRequestMannual = catchAsync(async (req, res) => {
  const session = await mongoose.startSession(); // Start a session
  session.startTransaction(); // Begin the transaction

  const io = req.app.get('socketio');

  try {
      const updatesetting = await SiteSettings.findOne({}).session(session);
      const withdrawTime = parseInt(updatesetting.withdrawTime) || 18000000;
      const user = await User.findById(req.user.id).session(session);
      const settings = await SiteSettings.findOne({});

      if (user.withdrawAmount > user.Wallet_balance) {
          user.withdrawAmount = user.Wallet_balance;
          await user.save({ session });
          await session.abortTransaction(); // Rollback changes
          session.endSession();
          return res.status(400).send({ status: false, msg: "please try again" });
      }
      
      // if(req.body.amount < settings.withdrawalLimitMin  || req.body.amount > settings.withdrawalLimitMax){
      //     return res.status(400).json({status:false,msg:`Min Amount ${settings.withdrawalLimitMin} & Max Amount ${settings.withdrawalLimitMax}`})
      // }

      const lasttrans = await Transaction.findOne({
          'User_id': req.user.id,
          Req_type: "withdraw",
          lock: false,
      }).sort({ _id: -1 }).session(session);

      const lasttemp = await Temp.findOne({
          'user': user._id,
          Req_type: "withdraw",
          status: "pending",
      }).session(session).countDocuments();

      const currentTime = Date.now();
      const pendingGame = await RunningGame.find({
          $or: [
              { Created_by: req.user.id },
              { Accepetd_By: req.user.id },
          ],
      }).session(session);

      if (pendingGame.length !== 0) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, `You are enrolled in a game.`, null));
      }

      if (!req.body.emergencyWithdraw && user.lastWitdrawl && (user.lastWitdrawl + withdrawTime > currentTime)) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, `You can't withdraw for ${withdrawTime / 3600000} hours since the last withdrawal.`, null));
      }
       
      if(user.verified !== 'verified'){
          return res.status(400).json({status:false,msg:"complete your kyc"})
      }

      if (lasttemp !== 0 && !req.body.emergencyWithdraw) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, `Your previous request is already pending.`, null));
      }

      if (req.body.amount < 1) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, `Withdrawal amount should be greater than or equal to 2 Rupees.`, null));
      }

      if (user.withdraw_holdbalance !== 0 && lasttrans && lasttrans.status === 'processed') {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, `Your previous request is already processed.`, null));
      }

      if (user.Wallet_balance < req.body.amount || user.withdrawAmount < parseFloat(req.body.amount)) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, `Insufficient balance.`, null));
      }

      const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) +
          user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet +
              user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
      if (mismatchValue !== 0) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).send(responseCb(false, 'Mismatch Exist', null));
      }

      user.Wallet_balance -= parseFloat(req.body.amount);
      user.withdrawAmount -= parseFloat(req.body.amount);
      user.withdraw_holdbalance += parseFloat(req.body.amount);
      user.lastWitdrawl = Date.now();
      await user.save({ session });

      const clientIp = req.headers['x-real-ip'];
      const clientForwardedIp = req.headers['x-forwarded-for'];
      const clientRemoteIp = req.headers['remote-host'];
      const uniqueId = "MANNUAL";
      const externalids = uniqueId;

      const txn = new Transaction({
          User_id: user._id,
          Req_type: 'withdraw',
          order_token: externalids,
          payment_gatway: req.body.payment_gatway,
          closing_balance: user.Wallet_balance,
          status: 'pending',
          client_ip: clientIp,
          client_forwarded_ip: clientForwardedIp,
          client_remote_ip: clientRemoteIp,
          amount: req.body.amount,
          taken: req.body.method === 'UPI' ? user.upi_id : user.account_number,
          method: req.body.method,
      });

      await txn.save({ session });

      const withdraw = new Temp({
          Req_type: "withdraw",
          type: req.body.type,
          user: user._id,
          status: "pending",
          closing_balance: user.Wallet_balance,
          amount: req.body.amount,
          txn_id: txn._id,
      });

      await withdraw.save({ session });

      withdraw.lock = false;


      const socketId = liveUsers.get(user._id.toString())
      await session.commitTransaction(); // Commit the transaction
      session.endSession();

      io.to(socketId).emit('setUserProfile', { status: true, msg: 'success', data: user })
      return res.status(200).json({ status: true, msg: "Request Submitted" });
  } catch (error) {
      await session.abortTransaction(); // Rollback changes in case of error
      session.endSession();
      return res.status(500).send({ status: false, msg: error.message });
  }
});

// exports.withdrawRequestMannual = catchAsync(async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   const io = req.app.get('socketio');

//   try {
//       const updatesetting = await SiteSettings.findOne({}).session(session);
//       const withdrawTime = parseInt(updatesetting.withdrawTime) || 18000000;
//       const user = await User.findById(req.user.id).session(session);

//       if (user.withdrawAmount > user.Wallet_balance) {
//           user.withdrawAmount = user.Wallet_balance;
//           await user.save({ session });
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send({ status: false, msg: "Please try again" });
//       }

//       // 🚀 Step 1: Check if any transaction is locked
//       const lasttrans = await Transaction.findOne({
//           User_id: req.user.id,
//           Req_type: "withdraw",
//       }).sort({ _id: -1 }).session(session);

    

//     //   if (lasttrans?.lock === true) {
//     //       // await session.abortTransaction();
//     //       // session.endSession();
//     //       return res.status(400).send({ status: false, msg: "Another withdrawal request is already processing" });
//     //   }

//       const lasttemp = await Transaction.countDocuments({
//           User_id: user._id,
//           Req_type: "withdraw",
//           status: "pending",
//       }).session(session);

//       const pendingGame = await RunningGame.find({
//           $or: [{ Created_by: req.user.id }, { Accepetd_By: req.user.id }],
//       }).session(session);

//       if (pendingGame.length !== 0) {
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send(responseCb(false, `You are enrolled in a game.`, null));
//       }

//       if (lasttemp !== 0 && !req.body.emergencyWithdraw) {
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send(responseCb(false, `Your previous request is already pending.`, null));
//       }

//       if (req.body.amount < 1) {
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send(responseCb(false, `Withdrawal amount should be greater than or equal to 2 Rupees.`, null));
//       }

//       if (user.withdraw_holdbalance !== 0 && lasttrans && lasttrans.status === 'processed') {
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send(responseCb(false, `Your previous request is already processed.`, null));
//       }

//       if (user.Wallet_balance < req.body.amount || user.withdrawAmount < parseFloat(req.body.amount)) {
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send(responseCb(false, `Insufficient balance.`, null));
//       }

//       const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) +
//           user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet +
//               user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
//       if (mismatchValue !== 0) {
//           await session.abortTransaction();
//           session.endSession();
//           return res.status(400).send(responseCb(false, 'Mismatch Exists', null));
//       }

//       // 🚀 Step 2: Lock transaction before processing
//       const clientIp = req.headers['x-real-ip'];
//       const clientForwardedIp = req.headers['x-forwarded-for'];
//       const clientRemoteIp = req.headers['remote-host'];
//       const uniqueId = "MANNUAL";

//       const txn = new Transaction({
//           User_id: user._id,
//           Req_type: 'withdraw',
//           order_token: uniqueId,
//           payment_gatway: 'MYPAY',
//           closing_balance: user.Wallet_balance,
//           status: 'pending',
//           client_ip: clientIp,
//           client_forwarded_ip: clientForwardedIp,
//           client_remote_ip: clientRemoteIp,
//           amount: req.body.amount,
//           taken: req.body.method === 'UPI' ? user.upi_id : user.account_number,
//           method: req.body.method,
//           lock: true, // Lock transaction
//       });

//       await txn.save({ session });
//       console.log("Transaction saved with lock:", txn);

//       user.Wallet_balance -= parseFloat(req.body.amount);
//       user.withdrawAmount -= parseFloat(req.body.amount);
//       user.withdraw_holdbalance += parseFloat(req.body.amount);
//       user.lastWitdrawl = Date.now();
//       await user.save({ session });

//       const withdraw = new Temp({
//           Req_type: "withdraw",
//           type: req.body.type,
//           user: user._id,
//           status: "pending",
//           closing_balance: user.Wallet_balance,
//           amount: req.body.amount,
//           txn_id: txn._id,
//           lock: true, // Lock Temp transaction as well
//       });

//       await withdraw.save({ session });

//       const socketId = liveUsers.get(user._id.toString());
//       await session.commitTransaction();
//       session.endSession();

//       io.to(socketId).emit('setUserProfile', { status: true, msg: 'Success', data: user });
//       return res.status(200).json({ status: true, msg: "Request Submitted" });

//   } catch (error) {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(500).send({ status: false, msg: error.message });
//   }
// });

// Withdraw request approve
exports.withdrawRequestApprove = catchAsync(async (req, res) => {
  const { userID, txnID, trans_status, paymentMethod, gateway } = req.body;
  const {
    ['x-real-ip']: clientIp,
    ['x-forwarded-for']: clientForwardedIp,
    ['remote-host']: clientRemoteIp,
  } = req.headers;

  const io = req.app.get('socketio');

  // ---------- STEP 0: ATOMIC CLAIM (no session/transaction) ----------
  // Move txn from pending->processing and lock it in ONE atomic update.
  const claimedTxn = await Transaction.findOneAndUpdate(
    { _id: txnID, status: 'pending', lock: false },
    {
      $set: {
        lock: true,
        status: 'processing',
        isChecked: true,
        action_by: req.user?.id || null,
        client_ip: clientIp || null,
        client_forwarded_ip: clientForwardedIp || null,
        client_remote_ip: clientRemoteIp || null,
        payment_gatway: gateway || null,
        processing_started_at: new Date(),
      },
    },
    { new: true } // return the doc after update
  );
  
  const claimedTxn2 = await Transaction.findOneAndUpdate(
    { _id: txnID, status: 'success', lock: false },
    {
      $set: {
        lock: true,
      },
    },
    { new: true } // return the doc after update
  );

  if (!claimedTxn) {
    // Already claimed or already processed/rejected
    return res.status(409).json({
      status: false,
      msg: 'Transaction is already being processed or finished',
    });
  }
  
  if (claimedTxn2) {
    // Already claimed or already processed/rejected
    return res.status(409).json({
      status: false,
      msg: 'Transaction is already finished',
    });
  }

  // ---------- STEP 1: LOAD DATA NEEDED FOR PROCESSING (no session) ----------
  const updatesetting = await SiteSettings.findOne({});
  const user = await User.findById(claimedTxn.User_id);
  const withdraw = await Temp.findOne({ txn_id: claimedTxn._id });

  if (!user || !withdraw) {
    // Unlock and reset to pending? No. Mark as failed and unlock.
    await Transaction.updateOne(
      { _id: claimedTxn._id, status: 'processing', lock: true },
      { $set: { status: 'reject', txn_msg: 'User/withdrawal not found' }, $setOnInsert: {}, $unset: { processing_started_at: "" }, $set: { lock: false } }
    );
    return res.status(404).json({ status: false, msg: 'User or withdrawal record not found' });
  }

  // Validate wallet integrity BEFORE payout
  const mismatchValue =
    user.Wallet_balance -
    (
      (user.wonAmount - user.loseAmount) +
      user.totalDeposit +
      user.referral_earning +
      user.totalBonus -
      (
        user.totalWithdrawl +
        user.referral_wallet +
        user.withdraw_holdbalance +
        user.hold_balance +
        user.totalPenalty
      )
    );

  if (mismatchValue !== 0) {
    await Transaction.updateOne(
      { _id: claimedTxn._id, status: 'processing', lock: true },
      { $set: { status: 'reject', txn_msg: 'Wallet mismatch detected' }, $unset: { processing_started_at: "" }, $set: { lock: false } }
    );
    return res.status(400).json({ status: false, msg: 'Wallet mismatch detected' });
  }

  if (user.hold_balance < 0) {
    await Transaction.updateOne(
      { _id: claimedTxn._id, status: 'processing', lock: true },
      { $set: { status: 'reject', txn_msg: 'Balance on hold' }, $unset: { processing_started_at: "" }, $set: { lock: false } }
    );
    return res.status(400).json({ status: false, msg: 'Balance on hold' });
  }

  // ---------- STEP 2: EXTERNAL PAYOUT (no DB transaction around this) ----------
  let payoutOk = false;
  let payoutResp;

  try {
    if (trans_status === 'success') {
      const tokenResponse = await getAccessToken();
      const accessToken = tokenResponse?.access_token;
      if (!accessToken) {
        return res.status(400).json({ status: false, msg: 'Failed to retrieve access token' });
      }

      // Build correct payload (IMPS vs UPI) and USE it
      const payoutDataUPI = {
        payer: 'DIPTI WEBTECH PRIVATE LIMITED',
        payerAccountNumber: '9166753098',
        payeeAccountNumber: user.upi_id,
        payeeName: user.Name,
        amount: claimedTxn.amount.toString(),
        mobileNo: user.Phone.toString(),
        email: user.Email || 'blatcherry@gmail.com',
        paymentMode: 'UPI',
        remark: 'withdrawal',
        externalId: claimedTxn.referenceId,  // idempotency key at provider if supported
        latitude: '79',
        longitude: '20',
        purpose: 'Refund',
      };

      const payoutDataIMPS = {
        payer: 'DIPTI WEBTECH PRIVATE LIMITED',
        payerAccountNumber: '9166753098',
        payeeAccountNumber: user.account_number,
        payeeIfscCode: user.ifsc_code,
        payeeName: user.holder_name,
        amount: claimedTxn.amount.toString(),
        mobileNo: user.Phone.toString(),
        email: user.Email || 'blatcherry@gmail.com',
        paymentMode: 'IMPS',
        remark: 'withdrawal',
        externalId: claimedTxn.referenceId,
        latitude: '79',
        longitude: '20',
        purpose: 'Refund',
      };

      const payoutData = paymentMethod === 'IMPS' ? payoutDataIMPS : payoutDataUPI;

      payoutResp = await axios.post(
        'https://apiv1.mypay.zone/api/v1/Payout/domestic-payments',
        payoutData, // << FIX: use payoutData, not payoutData2
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-MyPay-ClientId': CLIENT_ID,
            'X-MyPay-ClientSecret': CLIENT_SECRET,
            'X-MyPay-Endpoint-Ip': ENDPOINT_IP,
            'Content-Type': 'application/json',
            // If provider supports it, add an Idempotency-Key header:
            // 'Idempotency-Key': claimedTxn.referenceId,
          },
          timeout: 15000,
        }
      );

      // Accept only clear success; treat “Under Process” as a soft-fail to be retried by ops
      const statusText = payoutResp?.data?.status?.trim();
      if (statusText === 'Transaction Succesfull' || statusText === 'Transaction Successful') {
        payoutOk = true;
      } else {
        return res.status(400).json({
          status: false,
          msg: statusText || 'Technical issue in payout',
          data: payoutResp?.data,
        });
      }
    }
  } catch (err) {
    // Network or provider error – do NOT proceed to finalize as success
    return res.status(502).json({
      status: false,
      msg: err?.response?.data?.errors?.[0] || 'Payout call failed',
      error: err.message,
      data: err?.response?.data,
    });
  }

  // ---------- STEP 3: FINALIZE IN A SHORT TRANSACTION (guarded) ----------
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      // Re-load docs in this session
      const [txn, userInTx, withdrawInTx] = await Promise.all([
        Transaction.findOne({ _id: claimedTxn._id }).session(session),
        User.findById(user._id).session(session),
        Temp.findOne({ txn_id: claimedTxn._id }).session(session),
      ]);

      if (!txn || txn.status !== 'processing' || !txn.lock) {
        throw new Error('Transaction not in processing state anymore');
      }
      if (!userInTx || !withdrawInTx) {
        throw new Error('User/withdraw record disappeared during finalize');
      }

      if (trans_status === 'success' && payoutOk) {
        txn.status = 'success';
        withdrawInTx.status = 'success';

        if (userInTx.withdraw_holdbalance >= txn.amount) {
          userInTx.totalWithdrawl += txn.amount;
          userInTx.withdraw_holdbalance -= txn.amount;
        }
        userInTx.lastWitdrawl = Date.now();
      } else {
        // reject path (manual rejection or payout not ok)
        txn.status = 'reject';
        txn.txn_msg = trans_status === 'success' ? 'Payout failed' : 'Rejected by admin/agent';

        if (userInTx.withdraw_holdbalance >= txn.amount) {
          userInTx.Wallet_balance += txn.amount;
          userInTx.withdrawAmount += txn.amount;
          userInTx.withdraw_holdbalance -= txn.amount;
        }
        userInTx.lastWitdrawl = 0;
        withdrawInTx.status = 'failed';

        txn.closing_balance = (txn.closing_balance || 0) + txn.amount;
        withdrawInTx.closing_balance = (withdrawInTx.closing_balance || 0) + txn.amount;
      }

      // Always unlock at the end
      txn.lock = false;
      txn.processing_finished_at = new Date();

      await Promise.all([
        userInTx.save({ session }),
        txn.save({ session }),
        withdrawInTx.save({ session }),
      ]);
    });

    // ---------- STEP 4: SOCKET PUSH ----------
    const socketId = liveUsers.get(user._id.toString());
    if (socketId) {
      io.to(socketId).emit('setUserProfile', {
        status: true,
        msg: 'success',
        data: await User.findById(user._id), // fresh copy
      });
    }

    return res.status(200).json({
      status: true,
      msg: trans_status === 'success' ? 'success' : 'rejected',
      data: null,
    });
  } catch (error) {
    // If finalize failed for any reason, try to unlock safely (only if still processing+locked)
    try {
      await Transaction.updateOne(
        { _id: claimedTxn._id, status: 'processing', lock: true },
        { $set: { lock: false, txn_msg: 'Finalize failed' }, $unset: { processing_started_at: "" } }
      );
    } catch (_) {}
    return res.status(500).json({
      status: false,
      msg: error?.message || 'Technical issue',
    });
  } finally {
    session.endSession();
  }
});



exports.balanceCheckMyPay = catchAsync(async (req, res) => {
  try {
    const tokenResponse = await getAccessToken();
    const accessToken = tokenResponse?.access_token;

    if (!accessToken) {
      return res.status(401).json({ status: false, message: 'Access token is missing or invalid' });
    }

    const response = await axios.get(
      'https://apiv1.mypay.zone/api/v1/Balance/user-balance',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-MyPay-ClientId': CLIENT_ID,
          'X-MyPay-ClientSecret': CLIENT_SECRET,
          'X-MyPay-Endpoint-Ip': ENDPOINT_IP,
          'Content-Type': 'application/json',
        },
      }
    );

    res.status(200).json({ status: true, data: response.data });
  } catch (error) {
    console.error('Error fetching balance:', error);
    res.status(500).json({ status: false, message: 'Internal server error' });
  }
});



exports.transactionStatusMyPayout = catchAsync(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    // Get access token
//     const tokenResponse = await getAccessToken();
//     const accessToken = tokenResponse?.access_token;

//     if (!accessToken) {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(401).json({ status: false, message: "Access token is missing or invalid" });
//     }

//     // Fetch transaction details from external API
//     const { data } = await axios.get(
//       `https://apiv1.mypay.zone/api/v1/TransStatus/payment-details?ServiceType=Payments&ExternalId=${req.query.referenceId}`,
//       {
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//           "X-MyPay-ClientId": CLIENT_ID,
//           "X-MyPay-ClientSecret": CLIENT_SECRET,
//           "X-MyPay-Endpoint-Ip": ENDPOINT_IP,
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     if (data.status === "Transaction Record Not Found") {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(200).json({ status: true, msg: "No record found" });
//     }

//     // Fetch transaction
    const txn = await Transaction.findOne({ referenceId: req.query.referenceId }).session(session);
//     if (!txn) {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(400).json({ status: false, msg: "Transaction not found" });
//     }

//     // Fetch withdraw record
    // const withdraw = await Temp.findOne({ txn_id: txn._id }).session(session);
    
//     // Fetch user record
//     const user = await User.findById(txn.User_id).session(session);
//     if (!user) {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(400).json({ status: false, msg: "User not found" });
//     }

//     // Fetch site settings
//     const updatesetting = await SiteSettings.findOne({}).session(session);

//     // Prevent reprocessing already resolved transactions
//     if (txn.status === "success") {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(400).json({ status: false, msg: "Transaction already successful" });
//     }

//     if (txn.status === "reject") {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(400).json({ status: false, msg: "Transaction already failed" });
//     }

//     const transactionStatus = data.data?.transactionStatus?.toLowerCase(); // Convert to lowercase for uniformity

//     if (transactionStatus === "success" || transactionStatus === "Success") {
//       txn.status = "success";

//       if (user.withdraw_holdbalance >= txn.amount) {
//         user.totalWithdrawl += txn.amount;
//         user.withdraw_holdbalance -= txn.amount;
//       }

//       user.lastWitdrawl = Date.now();
//       if (withdraw) withdraw.status = "success";

//       await txn.save({ session });
//       if (withdraw) await withdraw.save({ session });
//       await user.save({ session });

//       await session.commitTransaction();
//       session.endSession();
//       return res.status(200).json({ status: true, msg: "Transaction successful" });

//     } else if (["pending", "processing","Processing","Pending"].includes(transactionStatus)) {
//       await session.abortTransaction();
//       session.endSession();
//       return res.status(400).json({ status: false, msg: "Transaction is pending/processing" });

//     } else if (transactionStatus === "failed" || transactionStatus === "Failed" || transactionStatus === 'Refund' || transactionStatus === 'refund') {
//       txn.status = "failed";
//       txn.txn_msg = "Failed by gateway";
      
      

//       // Refund money to user's wallet
//       if (user.withdraw_holdbalance >= txn.amount) {
//         user.Wallet_balance += txn.amount;
//         user.withdrawAmount += txn.amount;
//         user.withdraw_holdbalance -= txn.amount;
//       }

//       user.lastWitdrawl =  0;
//       if (withdraw) withdraw.status = "failed";

//       txn.closing_balance += txn.amount;
//       if (withdraw) withdraw.closing_balance += txn.amount;

//       await txn.save({ session });
//       if (withdraw) await withdraw.save({ session });
//       await user.save({ session });

//       await session.commitTransaction();
//       session.endSession();
//       return res.status(400).json({ status: false, msg: "Transaction failed" });
//     }
// console.error(transactionStatus,'transactionStatus')
    await session.abortTransaction();
    session.endSession();
    return res.json({ status: true, data: txn });

  } catch (error) {
    console.error("Error in transaction status check:", error);
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ status: false, msg: "Internal server error" });
  }
});





// Function to get authentication token
async function getAccessToken() {
  try {
    const response = await axios.post(
      `https://apiv1.mypay.zone/api/Auth/access-token`,
      {},
      {
        headers: {
          "X-MyPay-ClientId": CLIENT_ID,
          "X-MyPay-ClientSecret": CLIENT_SECRET,
          "X-MyPay-Endpoint-Ip": ENDPOINT_IP,
        },
      }
    );

    return response.data; // Return the access token response
  } catch (error) {
    console.error("Error fetching access token:", error.response?.data || error.message);
    throw new Error("Failed to fetch access token");
  }
}

exports.withdrawRequestmannualApprove = catchAsync(async (req, res) => {
  let { amount, type, userID, txnID, trans_status } = req.body;
  var clientIp = req.headers['x-real-ip'];
  var clientForwardedIp = req.headers['x-forwarded-for'];
  var clientRemoteIp = req.headers['remote-host'];

  const [updatesetting, txn, user] = await Promise.all([
    SiteSettings.findOne({}),
    Transaction.findOne({_id:txnID,lock:false}),
    User.findById(userID)
  ]);
if(!txn){
      return res.status(400).send(responseCb(false, 'Transaction already Approved,Pefresh the page', null));
  }
  
  txn.lock = true;
  const withdraw = await Temp.findOne({ txn_id: txn._id,status:"pending" });
  
  if(!withdraw){
      return res.status(400).send(responseCb(false, 'Transaction already Approved,Pefresh the page', null));
  }

  var updatetime = parseInt(updatesetting.withdrawTime) ? parseInt(updatesetting.withdrawTime) : 18000000;

  const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));

  if (mismatchValue != 0) {
    return res.status(400).send(responseCb(false, 'Mismatch Exist', null));
  }

  if (user.hold_balance < 0) {
    return res.status(400).send(responseCb(false, 'Balance on hold', null));
  }
  
  

  const uniqueId = generateUniqueId();
  const externalids = "MAN" + uniqueId;
  txn.referenceId = externalids;
  txn.action_by = req.user.id;
  txn.client_ip = clientIp;
  txn.payment_gatway = 'MANNUAL';
  txn.client_forwarded_ip = clientForwardedIp;
  txn.client_remote_ip = clientRemoteIp;

  if (trans_status === 'success') {
        txn.status = 'success';
    if (user.withdraw_holdbalance >= txn.amount) {
      user.totalWithdrawl += txn.amount;
      user.withdraw_holdbalance -= txn.amount;
    }

    if (typeof req.body.emergencyWithdraw !== 'undefined' && req.body.emergencyWithdraw !== null && req.body.emergencyWithdraw == true) {
      txn.txn_msg = `${txn.amount} after 5% charger on emergency Withdraw amount is ${amount}`;
    }
txn.lock=false;
    user.lastWitdrawl = Date.now();
    withdraw.closing_balance = withdraw.closing_balance - txn.amount;
    withdraw.status = 'success';
  } else {
    txn.status = 'reject';
    txn.txn_msg = "rejected by the admin or agent";

    if (user.withdraw_holdbalance >= txn.amount) {
      user.Wallet_balance += txn.amount;
      user.withdrawAmount += txn.amount;
      user.withdraw_holdbalance -= txn.amount;
    }

    user.lastWitdrawl = updatesetting.withdrawTime ? updatesetting.withdrawTime : 0;
    withdraw.status = 'FAILED';
    txn.lock = false;
  }

  await Promise.all([
    user.save(),
    txn.save(),
    withdraw.save()
  ]);

  return res.status(200).json({ status: true, msg: trans_status === 'success' ? "success" : "rejected", data: null });
});

exports.bingPayOut = catchAsync(async (req, res) => {
  if (!req.body.mode) {
    return res.status(400).send({ status: false, msg: "payment mode is required", data: null })
  }
  if (!req.body.txn_id) {
    return res.status(400).send({ status: false, msg: "transaction id is required", data: null })
  }
  var clientIp = req.headers['x-real-ip'];
  var clientForwardedIp = req.headers['x-forwarded-for'];
  var clientRemoteIp = req.headers['remote-host'];

  const updatesetting = await SiteSettings.findOne({})
  const txn_id = req.body.txn_id;
  const txn = await Transaction.findOneAndUpdate(
    { _id: txn_id, lock: false,status:"processed" },
    { $set: { lock: true } },
    { returnOriginal: false }
  );
  
  if (!txn) {
    return res.status(400).send({ status: false, msg: "transaction is locked or invalid", data: null })
  }
  setTimeout(
    async (txnId) => {
      await Transaction.findOneAndUpdate(
        { _id: txnId, lock: true },
        { $set: { lock: false } },
        { returnOriginal: false }
      );
    },
    200,
    txn_id
  );
  const user = await User.findById(txn.User_id);
  if (!user) {
    return res.status(400).send({ status: false, msg: "no user found", data: null })
  }
  
  var updatetime = parseInt(updatesetting.withdrawTime) ? parseInt(updatesetting.withdrawTime) : 18000000;
  

  
  
  
  txn.action_by = req.user.id;
  txn.client_ip = clientIp;
  txn.client_forwarded_ip = clientForwardedIp;
  txn.client_remote_ip = clientRemoteIp;
  if(req.body.trans_status === 'success'){
    const mismatchValue = user.Wallet_balance - (((user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus) - (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty));
    if (mismatchValue != 0) {
      return res.status(400).send(responseCb(false, 'Mismatch Exist', null));
    }

    if (user.hold_balance < 0) {
      return res.status(400).send(responseCb(false, 'Negative Balance on hold', null));
    }
          const lasttrans = await Transaction.findOne({ 'User_id': user._id, Req_type: "withdraw" })
          .sort({ _id: -1 }).skip(1);
    
        if (lasttrans) {
          const lastTxnCreatedAt = new Date(txn.createdAt);
          const seclastTxnCreatedAt = new Date(lasttrans.createdAt);
    
          const timeDifference = lastTxnCreatedAt - seclastTxnCreatedAt;
          const timeDiffInHours = timeDifference / (1000 * 60 * 60);
          const inHours = timeDiffInHours.toFixed(2);
    
          const timefixx = updatetime / 3600000;
    
          if (inHours <= timefixx) {
            if (typeof txn.emergencyWithdraw !== 'undefined' && txn.emergencyWithdraw !== null && txn.emergencyWithdraw == true) {
              var emergWithamount = parseFloat(txn.amount) * updatesetting.emergencyWithdrawDeduct / 100;
              // var newwithamount = parseFloat(txn.amount) - emergWithamount;
              txn.emergencyCharges = parseFloat(emergWithamount);
            }
          }
        }
        let withdrawDeduct = parseFloat(txn.amount) * updatesetting.withdrawDeduction / 100;
        txn.withdrawCharges = parseFloat(withdrawDeduct)
        let newAmount = txn.amount-(txn.emergencyCharges+withdrawDeduct)

    let config = {
      method: "get",
      // maxBodyLength: Infinity,
      url: `https://bingepay.in/UpiGateway/Payout/Gateway?Token=eKn8veyRzKvnKfZbukNS&Amount=${newAmount}&type=${req.body.mode}&AccName=${user.holder_name}&AccNo=${user.account_number}&IFSC=${user.ifsc_code}&RequestID=${txn.order_token}&Remark=${"payout"}`,
      headers: {
        "Content-Type": "application/json",
      }
    };
    axios
      .request(config)
      .then(async (response) => {
        console.log(response.data,1183)
        const requestData = response.data
        if (requestData.Status === '1' || requestData.status === '1') {
          
          
          txn.User_id = user._id;
          txn.status = "pending";
          txn.payment_gatway = "BINGPAY";
          txn.referenceId = requestData.TxnID ? requestData.TxnID : requestData.txnID
  
          const temps = await Temp.findOne({ txn_id: txn._id });
          temps.status = "pending";
          await user.save();
          await txn.save();
          temps.save();
          return res.status(200).send({ status: true, msg: "transaction successfull", data: requestData })
        } else if (requestData.Status === '3' || requestData.status === '3') {
          const withdraw = await Temp.findOne({ txn_id: txn._id });
          txn.status = "failed";
          txn.payment_gatway = "BINGPAY";
          txn.referenceId = requestData.TxnID ? requestData.TxnID : requestData.txnID
          if (user.withdraw_holdbalance >= txn.amount) {
            user.Wallet_balance += txn.amount;
            user.withdrawAmount += txn.amount;
            user.withdraw_holdbalance -= txn.amount;
          }
          txn.closing_balance = user.Wallet_balance
          user.lastWitdrawl = updatesetting.withdrawTime ? updatesetting.withdrawTime : 0;
          txn.status = "failed";
          
  
          withdraw.closing_balance = user.Wallet_balance;
          withdraw.status = "failed";
          user.save();
          txn.save();
          withdraw.save();
  
          return res.status(200).send({ status: false, msg: "transaction failed", data: requestData })
        } else if (requestData.Status === '2' || requestData.status === '2') {
          txn.status = "pending";
          txn.save();
          return res.send({ status: true, msg: "processing", data: requestData })
        } else {
          return res.status(400).send({ status: false, msg: "invalid transaction", data: requestData })
        }
  
      })
      .catch(function (error) {
        res.status(400).send({ status: false, msg: error, data: null });
      });
  }else{
          const withdraw = await Temp.findOne({ txn_id: txn._id });
          txn.status = "failed";
          txn.payment_gatway = "BINGPAY";
          // txn.referenceId = requestData.TxnID ? requestData.TxnID : requestData.txnID
          if (user.withdraw_holdbalance >= txn.amount) {
            user.Wallet_balance += txn.amount;
            user.withdrawAmount += txn.amount;
            user.withdraw_holdbalance -= txn.amount;
          }
          user.lastWitdrawl = updatesetting.withdrawTime ? updatesetting.withdrawTime : 0;
          txn.closing_balance = user.Wallet_balance
          user.save();
          txn.save();
  
          withdraw.closing_balance = user.Wallet_balance;
          withdraw.status = "failed";
          withdraw.save();
          res.send({status:true,msg:"rejected",data:null})
  }
 
})

exports.allDeposit = catchAsync(async (req, res) => {
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = (parseInt(req.query.page) || 1) - 1;
  const searchq = req.query._q || '';

  let query = { Req_type: "deposit" };

  if (searchq) {
      const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
          const field = Transaction.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
  }

  const total = await Transaction.countDocuments(query);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const trans = await Transaction.find(query).populate("User_id", 'Phone Name').sort({ createdAt: -1 }).limit(PAGE_SIZE).skip(PAGE_SIZE * page);

  res.status(200).send({ status: true, msg: "success" ,totalPages: totalPages, currentPage: page + 1, totalEntries: total, data: trans });
});

exports.allWithdraw = catchAsync(async (req, res) => {
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = (parseInt(req.query.page) || 1) - 1;
  const searchq = req.query._q || '';

  let query = { Req_type: "withdraw" };

  if (searchq) {
      const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
          const field = Transaction.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
  }

  const total = await Transaction.countDocuments(query);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const trans = await Transaction.find(query)
  .populate("User_id", 'Phone Name')
  .populate("action_by", 'Name user_type')
  .sort({ createdAt: -1 })
  .limit(PAGE_SIZE)
  .skip(PAGE_SIZE * page);

  res.status(200).send({ status: true, msg: "success", totalPages: totalPages, currentPage: page + 1, totalEntries: total, data: trans });
});

//Get All Dashoard Deposite Amount Data 

exports.getTotalDepositeAmount = catchAsync(async (req, res) => {

    
  const staticStatus = ["Pending", "Success", "Drop"];

  const data = await Transaction.aggregate([
      {
          $match: {
              Req_type: "deposit",
              status: { $in: staticStatus } // Filter documents by static status values
          }
      },
      {
          $group: {
              _id: "$status", // Group by the status field
              totalAmount: { $sum: "$amount" }
          }
      }
  ]);
  
  // Create an object with status as keys and corresponding total amounts
  const result = {
      Total: 0 // Initialize total amount to 0
  };
  
  data.forEach(({ _id, totalAmount }) => {
      result[_id] = totalAmount;
      result.Total += totalAmount; // Increment total amount for each status
  });
  
  // Fill in zero amounts for staticStatus not found in data
  staticStatus.forEach(status => {
      if (!(status in result)) {
          result[status] = 0;
      }
  });
  
  // Send the result to the client-side
  res.status(200).send({result});
  
});



function generateUniqueId() {
  let id = '';
  const digits = '0123456789';
  for (let i = 0; i < 12; i++) {
    id += digits[Math.floor(Math.random() * digits.length)];
  }
  return id;
};




exports.bingPayInitiatePay = catchAsync(async (req, res) => {
  if(!req.body.amount){
    return res.status(400).send({status:false,msg:"amount is required",data:null});
  }
  const uniqueId = generateUniqueId();
    const externalids = "BINGPAY"+uniqueId

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

  const checkSameTransaction = await Transaction.findOne({
    amount: req.body.amount,
    User_id: req.user.id,
    status: { "$ne": "success" },
    createdAt: { "$gte": tenMinutesAgo }
  });
  if (checkSameTransaction) {
    return res.status(400).send({ status: false, msg: "You cannot make the same transaction within 10 minutes", data: null });
  }
    const user = await User.findById(req.user.id);
    let config = {
      method: "get",
      // maxBodyLength: Infinity,
      url: `https://bingepay.in/UPIGateway/UPIGateway/upiQR?Token=eKn8veyRzKvnKfZbukNS&Amount=${req.body.amount}&ReqTxnID=${externalids}&UserUPIid=${req.user.id}&userUPIname=&redirectUrl=https://rkrun.com&verifytype=intent`,
      headers:{
        "Content-Type": "application/json",
      }
    };
    axios
      .request(config)
      .then(async (response) => {
        if (response.data.Status == "1") {
          const txn = new Transaction({ amount: req.body.amount, User_id: req.user.id, Req_type: 'deposit' });
          txn.status = "pending";
          txn.payment_gatway = "BINGPAY";
          txn.order_token = externalids;
          txn.referenceId = response.data.TxnID;
          // txn.order_id = externalids;
          txn.closing_balance = user.Wallet_balance;
          const temp = await Temp({
            amount: req.body.amount,
            status: "pending",
            closing_balance: user.Wallet_balance,
            Req_type: "deposit",
            user: req.user.id,
            txn_id:txn._id
        });
          await temp.save();
          await txn.save();
          await user.save();
         return res.status(200).send({status:true,msg:"success",data:response.data});
        }else{
          return res.send({status:false,msg:"error",data:null})
        }
        
      })
      .catch(function (error) {
        console.error(error, 'resp2');
        res.status(400).send({status:false,msg:error,data:null});
      });
})

exports.bingPayCallback = catchAsync(async (req, res) => {
  var requestData = req.query;
  const updatesetting = await SiteSettings.findOne()
  // console.log(requestData)
  if (requestData.Type === 'PayINCallback') {
    const txnId = requestData.requesttxn;
    const txn = await Transaction.findOneAndUpdate(
      { order_token: txnId, lock: false,status:{"$ne":"success"} },
      { $set: { lock: true } },
      { returnOriginal: false }
    );
    setTimeout(
      async (txnId) => {
        await Transaction.findOneAndUpdate(
          { order_token: txnId, lock: true },
          { $set: { lock: false } },
          { returnOriginal: false }
        );
      },
      5000,
      txnId
    );
    // console.log(txn)

    if (!txn) {
      return res.status(400).send({ status: false, msg: "No transaction Found", data: null })
    }
    const duplicate = await Transaction.findOne({order_id:requestData.utr});
    if(duplicate){
      return res.status({status:false,msg:"duplicate utr number",data:null})
    }
    
    const user = await User.findOne({ _id: txn.User_id });
    const io = req.app.get('socketio');
    const socketId = liveUsers.get(user._id.toString());
    let newGstAmt = (requestData.amt * updatesetting.gstOnDeposit) / 100;
    if (requestData.Status === '1' || requestData.status === '1') {
      txn.User_id = user._id;
      txn.gstAmount = newGstAmt;
      user.Wallet_balance = parseFloat(user.Wallet_balance) + parseFloat(requestData.amt - newGstAmt);
      txn.closing_balance = parseFloat(user.Wallet_balance);
      user.totalDeposit = parseFloat(user.totalDeposit) + parseFloat(requestData.amt - newGstAmt);
      txn.amount = parseFloat(requestData.amt);
      txn.status = "success";
      txn.referenceId = txnId
      txn.order_id = requestData.utr;

      const temps = await Temp.findOne({ txn_id: txn._id });
      temps.status = "success";
      temps.closing_balance = parseFloat(user.Wallet_balance)
      temps.amount = parseFloat(requestData.amt - newGstAmt)
      const bonusTxn = new Transaction({
        amount: newGstAmt,
        txn_msg: "bonus on deposit",
        User_id: req.user.id,
        Req_type: 'bonus',
        action_by: null,
        closing_balance: user.Wallet_balance + newGstAmt,
        status: 'Bonus by Admin',
        // bonus_gatway:bonus_gatway
      });

      const bonusTemp = new Temp({
        Req_type: 'bonus',
        user: req.user.id,
        closing_balance: user.Wallet_balance + newGstAmt,
        status: 'Bonus by Admin',
        amount: newGstAmt,
      });
      user.Wallet_balance = user.Wallet_balance + newGstAmt;
      user.totalBonus = user.totalBonus + newGstAmt;
      await temps.save();
      await bonusTxn.save();
      await bonusTemp.save();
      await user.save();
      await txn.save();

      io.to(socketId).emit('setUserProfile',{status:true,msg:"success",data:user})
      return res.send(200).send({ status: true, msg: "transaction successfull", data: null })
    } else if (requestData.Status === '3' || requestData.status === '3') {
      txn.User_id = user._id;
      txn.status = "failed";
      txn.order_id = requestData.utr;
      const temps = await Temp.findOne({ txn_id: txn._id });
      temps.status = "failed";
      await temps.save()
      await user.save();
      await txn.save();
      io.to(socketId).emit('setUserProfile',{status:true,msg:"success",data:user})
      return res.send(200).send({ status: false, msg: "transaction failed", data: null })
    } else if (requestData.Status === '2' || requestData.status === '2') {
      return res.send({ status: true, msg: "processing", data: null })
    } else {
      return res.status(400).send({ status: false, msg: "invalid transaction", data: null })
    }

  } else {
    // payout
    const txnId = requestData.requesttxn;
    const txn = await Transaction.findOneAndUpdate(
      { order_token: txnId, lock: false },
      { $set: { lock: true } },
      { returnOriginal: false }
    );
    if (!txn) {
      return res.status(400).send({ status: false, msg: "No transaction Found", data: null })
    }
    setTimeout(
      async (txnId) => {
        await Transaction.findOneAndUpdate(
          { order_token: txnId, lock: true },
          { $set: { lock: false } },
          { returnOriginal: false }
        );
      },
      10000,
      txnId
    );
    const user = await User.findOne({ _id: txn.User_id });
    if (requestData.Status === '1' || requestData.status === '1') {
      txn.User_id = user._id;
      txn.status = "success";
      txn.payment_gatway = "BINGPAY";
      // txn.closing_balance = txn.closing_balance - parseFloat(requestData.amt);
      const temps = await Temp.findOne({ txn_id: txn._id });
      txn.status = "success";
      if (user.withdraw_holdbalance >= txn.amount) {
        user.totalWithdrawl += txn.amount;
        user.withdraw_holdbalance -= txn.amount;
      }
      user.lastWitdrawl = Date.now();
      txn.order_id = requestData.utr;
      user.lastWitdrawl = Date.now();
      await user.save();
      await txn.save();
      // temps.closing_balance = temps.closing_balance - parseFloat(requestData.amt);
      temps.status = "success";
      temps.save();
      return res.send(200).send({ status: true, msg: "transaction successfull", data: null })
    } else if (requestData.Status === '3' || requestData.status === '3') {
      const withdraw = await Temp.findOne({ txn_id: txn._id });
      txn.status = "failed";
      txn.order_id = requestData.utr;
      txn.payment_gatway = "BINGPAY";
      if (user.withdraw_holdbalance >= txn.amount) {
        user.Wallet_balance += txn.amount;
        user.withdrawAmount += txn.amount;
        user.withdraw_holdbalance -= txn.amount;
      }
      txn.closing_balance = user.Wallet_balance;
      user.lastWitdrawl = updatesetting.withdrawTime ? updatesetting.withdrawTime : 0;
      user.save();
      txn.save();

      withdraw.closing_balance = user.Wallet_balance;
      withdraw.status = "failed";
      withdraw.save();

      return res.send(200).send({ status: false, msg: "transaction failed", data: null })
    } else if (requestData.Status === '2' || requestData.status === '2') {
      return res.send({ status: true, msg: "processing", data: null })
    } else {
      return res.status(400).send({ status: false, msg: "invalid transaction", data: null })
    }
  }


})


exports.upiGateway = catchAsync(async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user.id;

    if (!amount) {
      return res.status(400).json({ status: false, msg: "Invalid Amount" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: false, msg: "User not found" });
    }

    // ✅ Generate unique `client_txn_id`
    const generateUnique10DigitNumber = () => {
      return Math.floor(1000000000 + Math.random() * 9000000000);
    };
    const client_txn_id = `UPIG${generateUnique10DigitNumber()}`;

    const paymentData = {
      key: "4043233a-7e40-4d6e-bee9-2f6310b3cd47", // Use environment variables for security
      client_txn_id,
      amount: amount.toString(),
      p_info: "UPI Deposit",
      customer_name: user.Name,
      customer_email: user.Email || "test@gmail.com",
      customer_mobile: user.Phone.toString(),
      redirect_url: "https://livefun.in/home",
      callback_url: "https://livefun.in/api/upi/callback"
    };

    const response = await axios.post(
      "https://api.ekqr.in/api/create_order",
      paymentData,
      { headers: { "Content-Type": "application/json" } }
    );

    if (response.data.status) {
      // ✅ Save transaction details
      const txn = await new Transaction({
        Wallet_balance: user.Wallet_balance,
        status: "pending",
        closing_balance: user.Wallet_balance,
        payment_gateway: "UPIG",
        Req_type: "deposit",
        referenceId: response.data.data.order_id, // Order ID from API
        order_token: paymentData.client_txn_id, // Store client_txn_id
        User_id: userId,
        amount: parseFloat(amount),
      }).save();

      await new Temp({
        amount: amount,
        status: "pending",
        closing_balance: user.Wallet_balance,
        Req_type: "deposit",
        order_token: paymentData.client_txn_id,
        user: userId,
        txn_id: txn._id,
      }).save();

      // ✅ Send `client_txn_id` & `order_id` back to the frontend
      return res.json({
        status: true,
        msg: "success",
        data: {
          order_id: response.data.data.order_id,
          client_txn_id: client_txn_id, // Ensure frontend gets this
          payment_url: response.data.data.payment_url,
        },
      });
    } else {
      return res.status(400).json({ status: false, msg: "Payment creation failed" });
    }
  } catch (error) {
    console.error("Error creating UPI order:", error);
    res.status(500).json({ status: false, msg: "Internal Server Error" });
  }
});

exports.upiCallback = catchAsync(async (req, res) => {
  try {
    console.log("Callback Received:", req.body);

    const { client_txn_id, status } = req.body;

    if (!client_txn_id || !status) {
      return res.status(400).json({ status: false, msg: "Invalid callback data" });
    }

    // ✅ Find transaction
    const txn = await Transaction.findOne({ order_token: client_txn_id });
    

    if (!txn) {
      return res.status(404).json({ status: false, msg: "Transaction not found" });
    }

    if (txn.status === "success") {
      return res.status(400).json({ status: false, msg: "Transaction already processed" });
    }

    const io = req.app.get('socketio');

    if (status === "success") {
      const user = await User.findById(txn.User_id);
      if (!user) {
        return res.status(404).json({ status: false, msg: "User not found" });
      }

      const socketId = liveUsers.get(user._id.toString());

      user.Wallet_balance += txn.amount;
      user.totalDeposit = (user.totalDeposit || 0) + txn.amount;
      await user.save();

      txn.status = "success";
      txn.closing_balance = user.Wallet_balance;
      await txn.save();
      io.to(socketId).emit('setUserProfile',{status: true, msg: "success", data: user});

      return res.json({ status: true, msg: "Transaction updated successfully" });
    } else {
      return res.json({ status: false, msg: "Payment failed" });
    }
  } catch (error) {
    console.error("UPI Callback Error:", error);
    res.status(500).json({ status: false, msg: "Internal Server Error" });
  }
});

exports.checkStatus = async (req, res) => {
  try {
    const { client_txn_id, txn_date } = req.body;

    if (!client_txn_id || !txn_date) {
      return res.status(400).json({ status: false, msg: "Missing required fields" });
    }

    const data = {
      key: "4043233a-7e40-4d6e-bee9-2f6310b3cd47",
      client_txn_id,
      txn_date,
    };

    const response = await axios.post("https://api.ekqr.in/api/check_order_status", data, {
      headers: { "Content-Type": "application/json" },
    });


    if (response.data.status && response.data.data.status === "success") {
      
      const txn = await Transaction.findOne({ order_token: client_txn_id });

      if (!txn) {
        return res.status(404).json({ status: false, msg: "Transaction not found" });
      }

      if (txn.status === "success") {
        return res.status(400).json({ status: false, msg: "Transaction already processed" });
      }

      const user = await User.findById(txn.User_id);
      if (!user) {
        return res.status(404).json({ status: false, msg: "User not found" });
      }
      user.Wallet_balance += txn.amount;
      user.totalDeposit = (user.totalDeposit || 0) + txn.amount;
      await user.save();
      txn.status = "success";
      txn.closing_balance = user.Wallet_balance;
      await txn.save();
      await Temp.findOneAndUpdate({ txn_id: txn._id }, { status: "success" });
      return res.json({
        status: true,
        msg: "Transaction updated successfully",
        order_id: response.data.data.order_id,  
        client_txn_id: client_txn_id,           
        wallet_balance: user.Wallet_balance,
      });
    }

    return res.json({
      status: false,
      msg:  response.data.data.status || "failed",
      client_txn_id: client_txn_id,
      order_id: response.data.data.order_id || null,
      payment_status: response.data.data.status || "failed",
    });
  } catch (error) {
    console.error("Error:", error?.response?.data || error.message);
    res.status(500).json({
      status: "error",
      message: error?.response?.data?.message || "Something went wrong",
    });
  }
};







exports.re_depositPay = catchAsync(async (req, res) => {
  const txnId = req.body.txn_id;

  const txn = await Transaction.findOneAndUpdate(
    { _id: txnId, lock: false },
    { $set: { lock: true } },
    { new: true } 
  );
  setTimeout(async () => {
    try {
      await Transaction.findOneAndUpdate(
        { _id: txnId, lock: true },
        { $set: { lock: false } }
      );
    } catch (error) {
    }
  }, 5000);


  if (!txn) {
    return res.status(400).send({ status: false, msg: "No transaction found", data: null });
  }
  if (!req.body.utr_number) {
    return res.status(400).send({ status: false, msg: "No transaction found", data: null });
  }

  

  if (txn.status === 'success') {
    return res.status(400).send({ status: false, msg: "Invalid transaction", data: null });
  }

  if (txn.re_deposit === true) {
    return res.status(400).send({ status: false, msg: "Invalid transaction", data: null });
  }

  txn.re_deposit = true;
  txn.order_id = req.body.utr_number;
  txn.action_by = req.user.id;
  txn.status = 'failed';
  await txn.save();

  return res.status(200).send({ status: true, msg: "success", data: null });
});





exports.updateUtr = catchAsync(async (req, res) => {
  if(!req.body.utr_number){
    return res.send({status:false,msg:"utr no is required",data:null})
  }
  const utrRegex = /^\d{12}$/;
  if (!utrRegex.test(req.body.utr_number)) {
    return res.send({status:false,msg:"Enter a valid 12 digit utr number",data:null})
  }
  if(!req.body.TXNID){
    return res.send({status:false,msg:"transaction id is required",data:null})
  }
  // const duplicate = await Transaction.findOne({order_id:req.body.utr_number});
  // if(duplicate){
  //   return res.status(400).send({status:false,msg:"duplicate utr",data:null});
  // }
  const io = req.app.get('socketio');
  const socketId = liveUsers.get(req.user.id)
  const user = await User.findById(req.user.id)
  let config = {
    method: "get",
    // maxBodyLength: Infinity,
    url: `https://bingepay.in/UpiGateway/UTR/UpdateUTR?token=eKn8veyRzKvnKfZbukNS&TxnID=${req.body.TXNID}&UTR=${req.body.utr_number}`,
    headers:{
      "Content-Type": "application/json",
    }
  };
  axios
    .request(config)
    .then(async (response) => {
      if(response.data.Status === '1'){
        const txn = await Transaction.findOne({User_id:req.user.id,referenceId:req.body.TXNID});
        txn.order_id = req.body.utr_number;
        await txn.save()
      }
    io.to(socketId).emit('setUserProfile',{status:true,msg:"success",data:user})
    return res.send({status:true,msg:"success",data:response.data})
      
    })
    .catch(function (error) {
      console.error(error, 'resp2');
      res.status(400).send({status:true,msg:error,data:null});
    });
})

exports.reqMannualDeposit = catchAsync(async (req, res) => {
  const { amount, utr_number } = req.body;
  const userId = req.user.id;
  const user = await User.findOne({ _id: userId });
  const uniqueId = generateUniqueId();
  const externalids = "MAN" + uniqueId
  const prevTransaction = await Transaction.findOne({ order_token: utr_number });
  if (prevTransaction) {
    return res.status(400).send({ status: false, msg: "Invalid Transaction", data: null })
  }
  if(!amount){
    return res.status(400).send({ status: false, msg: "Invalid Amount", data: null })
  }
  if(!utr_number){
    return res.status(400).send({ status: false, msg: "UTR number is required", data: null })
  }
 
  const txn = await Transaction({ amount: amount, User_id: userId, Req_type: 'deposit' })
  txn.status = "pending";
  txn.payment_gatway = "MANNUAL";
  txn.referenceId = externalids;
  txn.order_id = utr_number;
  const temp = await Temp({
    amount: amount,
    status: "Pending",
    closing_balance: user.Wallet_balance,
    Req_type: "deposit",
    user: userId,
    txn_id: txn._id
  });
  if (req.files) {
    let path = "";
    req.files.forEach(function (files) {
        path = path + files.path + " , ";
    });
    path = path.substring(0, path.lastIndexOf(" , "));
    txn.paymentImage = path;
}
  await temp.save();
  await txn.save();
  await user.save();
  res.status(201).send({status:true,msg:"success",data:null})
});


exports.txnChrone = (io) =>{
  cron.schedule('*/5 * * * *', async () => {
    try {
      const allTransactions = await Transaction.find({ status: 'Pending',payment_gatway:"KVMPAY" });
  
      // const io = req.app.get('socketio');
      // const socketId = liveUsers.get(req.user.id);
  
      // Iterate through each transaction
      for (const transaction of allTransactions) {
        const ExternalId = transaction.referenceId;
  
        if (ExternalId) {
          let config = {
            method: "post",
            maxBodyLength: Infinity,
            url: "https://api-live.kvmpay.com/payouts/OAuth/get-token",
            headers: {
              "X-Api-Key": "2d764a13-7890-4e82-bd08-cba2447bf2e0",
              "X-Secret-key": "TrJb3gWYhYiXeHDPJl+NpHGKtMDS67t4GMFCkjF7IE0=",
            },
          };
  
          // Get token
          const response_token = await axios.request(config);
  
          // Request transaction status
          const options = {
            method: 'GET',
            url: `https://api-live.kvmpay.com/Collection/v1/Txnstatus?ClientReferenceId=${ExternalId}`,
            headers: {
              "accept": "/",
              "Content-Type": "application/json",
              Authorization: `Bearer ${response_token.data.Access_token}`,
            },
          };
  
          const response = await axios.request(options);
          let requestData = response.data;
  
          // Handle response data
          if (requestData.status == "SUCCESS" && requestData.message == 'Success') {
            const txn = await Transaction.findOneAndUpdate({ referenceId: requestData.clientReferenceId, lock: false },
              { $set: { lock: true } },
              { returnOriginal: false });
  
            if (!txn) {
              // return res.status(400).json({ status: false, msg: 'Not a valid transaction or locked', data: requestData.externalId });
            }
  
            setTimeout(async (txnId) => {
              await Transaction.findOneAndUpdate({ _id: txnId, lock: true },
                { $set: { lock: false } },
                { returnOriginal: false });
            }, 10000, txn._id);
            const temps = await Temp.findOne({txn_id:txn._id})
            if (txn && txn.status != "SUCCESS" && txn.status != "FAILED") {
              const user = await User.findOne({ _id: txn.User_id });
              const socketId = liveUsers.get(user._id.toString())
              txn.txn_msg = requestData.message;
              txn.User_id = user._id;
              txn.closing_balance = parseFloat(user.Wallet_balance) + parseFloat(requestData.amount);
              user.Wallet_balance = parseFloat(user.Wallet_balance) + parseFloat(requestData.amount);
              user.totalDeposit = parseFloat(user.totalDeposit) + parseFloat(requestData.amount);
  
              txn.status = "SUCCESS";
              txn.order_id = requestData.paymentReferenceId;
              txn.order_token = requestData.bankUTRNO;
              txn.payment_gatway = "KVMPAY";
  
              temps.status = 'SUCCEESS';
              temps.closing_balance = txn.closing_balance;
              await temps.save()
              await user.save();
              await txn.save();
  
              let globalData = await Global_t_data.findOne({ createdAt: { $gte: todayDate() } });
  
              if (globalData) {
                globalData.totaldeposit += 1;
                globalData.totaldepositamount += parseFloat(requestData.amount);
                await globalData.save();
              } else {
                const globalData1 = new Global_t_data({
                  totaldeposit: 1,
                  totaldepositamount: parseFloat(requestData.amount),
                });
                await globalData1.save();
              }
  
              let user_t_data = await User_t_data.findOne({
                User_id: user._id,
                createdAt: { $gte: todayDate() }
              });
  
              if (user_t_data) {
                user_t_data.totaldeposit += 1;
                user_t_data.totaldepositamount += parseFloat(requestData.amount);
                await user_t_data.save();
              } else {
                let userData = new User_t_data({
                  User_id: user._id,
                  global_t_data_id: globalData._id,
                  totaldeposit: 1,
                  totaldepositamount: parseFloat(requestData.amount),
                });
                await userData.save();
              }
              io.to(socketId).emit('userProfile',{status:true,msg:"success",data:user})
              // return res.status(200).json({
              //   data:requestData,
              //   status: "success",
              //   message: "data received",
              // });
            } else {
              // res.status(200).send({
              //   message: "already exist",
              //   status: false,
              //   data: requestData
              // });
            }
          } else if (requestData.status == "INCOMPLETE") {
          //  return res.status(200).send({ status:true,msg: "Payment Transaction status is INCOMPLETE", subCode: 200, data: response.data });
          }else if((requestData.status.toLowerCase() == "pending" || requestData.status.toLowerCase() == "fail") && !requestData.bankUTRNO){
            const txn = await Transaction.findOneAndUpdate({ referenceId: requestData.clientReferenceId, lock: false },
              { $set: { lock: true } },
              { returnOriginal: false });
              if (!txn) {
                // return res.status(400).json({ status: false, msg: 'Not a valid transaction or locked', data: requestData.externalId });
              }
              setTimeout(async (txnId) => {
                await Transaction.findOneAndUpdate({ _id: txnId, lock: true },
                  { $set: { lock: false } },
                  { returnOriginal: false });
              }, 10000, txn._id);
              const temps = await Temp.findOne({txn_id:txn._id})
            if (txn && txn.status != "SUCCESS" && txn.status != "FAILED") {
              const user = await User.findOne({ _id: txn.User_id });
              const socketId = liveUsers.get(user._id.toString())
              txn.txn_msg = requestData.message;
              txn.User_id = user._id;
              txn.closing_balance = user.Wallet_balance
  
              txn.status = "FAILED";
              txn.order_id = requestData.paymentReferenceId;
              txn.order_token = null;
              txn.payment_gatway = "KVMPAY";
  
              temps.status = 'FAILED';
              await temps.save()
              await user.save();
              await txn.save();
              io.to(socketId).emit('userProfile',{status:true,msg:"success",data:user})
              // return res.status(200).json({
              //   data:requestData,
              //   status: "success",
              //   message: "data received",
              // });
            } else {
              // res.status(200).send({
              //   message: "already exist",
              //   status: false,
              //   data: requestData
              // });
            }
          }
        } else {
          // res.status(200).send({
          //   message: "No reference Id",
          //   status: false,
          //   data: []
          // });
        }
      }
    } catch (error) {
      // console.error('Error processing transactions:', error);
      // res.status(500).send({ status: false, msg: "Internal Server Error", data: null });
    }
  });
};


exports.reqManualDeposit = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");
  const { amount, utr_number } = req.body;
  const userId = req.user.id;

  if (!amount) {
    return res.status(400).send({ status: false, msg: "Invalid Amount", data: null });
  }
  
  if (!utr_number) {
    return res.status(400).send({ status: false, msg: "UTR number is required", data: null });
  }

  const session = await mongoose.startSession();

  try {
    const user = await User.findOne({ _id: userId }).session(session);
    const uniqueId = generateUniqueId();
    const externalids = "MAN" + uniqueId;
    
    const prevTransaction = await Transaction.findOne({ order_id: utr_number, User_id: userId })
    if (prevTransaction) {
      return res.status(400).send({ status: false, msg: "Invalid Transaction", data: null });
    }

    const txn = await Transaction({ amount: amount, User_id: userId, Req_type: 'deposit' });
    txn.lock = true;

    if (txn.lock) {
      txn.status = "pending";
      txn.payment_gateway = "MANNUAL";
      txn.referenceId = externalids;
      txn.order_id = utr_number;
      txn.closing_balance = user.Wallet_balance;

      const temp = new Temp({
        amount: amount,
        status: "pending",
        closing_balance: user.Wallet_balance,
        Req_type: "deposit",
        user: userId,
        txn_id: txn._id
      });

      if (req.files) {
        let path = "";
        req.files.forEach(function (file) {
          path = path + file.path + " , ";
        });
        path = path.substring(0, path.lastIndexOf(" , "));
        txn.paymentImage = path;
      }

      await temp.save();
      await txn.save();
      await user.save();

      io.emit('setDepositMannualReqAdmin',{status:true , msg: "success", data: null})
      return res.status(201).send({ status: true, msg: "success", data: null });
    } else {
      return res.status(400).send({ status: false, msg: "Transaction is locked", data: null });
    }
  } catch (error) {
    return res.status(500).send({ status: false, msg: "Internal Server Error", data: null });
  }
});

exports.approveManualRequest = catchAsync(async (req, res) => {
  const io = req.app.get('socketio');
  const { amount, utr_number, manual_status ,userId} = req.body;
  // const userId = req.user.id;
// console.log(req.user,2388)
  if (!amount) {
    return res.status(400).send({ status: false, msg: "Invalid Amount", data: null });
  }
  
  if (!utr_number) {
    return res.status(400).send({ status: false, msg: "UTR number is required", data: null });
  }

  try {
    const user = await User.findOne({ _id: userId })
    // console.log(user)
    if (!user) {
      return res.status(400).send({ status: false, msg: "No User Found", data: null });
    }
    const txn = await Transaction.findOne({ order_id: utr_number, User_id: userId });
    if (!txn) {
      return res.status(400).send({ status: false, msg: "No Transaction Found", data: null });
    }

    const temp = await Temp.findOne({ user: userId, txn_id: txn._id })

    if (txn.lock) {
      return res.status(400).send({ status: false, msg: "Transaction is locked", data: null });
    }

    txn.lock = true;

    if (manual_status === 'success') {
      txn.status = "paid";
      txn.amount = parseFloat(amount);
      user.Wallet_balance += txn.amount;
      txn.closing_balance = user.Wallet_balance;
      user.totalDeposit = user.totalDeposit + parseFloat(amount);
      temp.status = 'paid';
      temp.closing_balance = user.Wallet_balance;
    } else {
      txn.status = "reject";
      txn.amount = parseFloat(amount);
      temp.status = 'reject';
    }
    txn.action_by = req.user.id;
    txn.order_id = utr_number;
    txn.lock = false;

    await temp.save();
    await txn.save();
    await user.save();

    const socketId = liveUsers.get(userId);
    io.to(socketId).emit('setUserProfile',{status:true,msg:"success",data:user});
    return res.status(201).send({
      status: true,
      msg: manual_status === 'success' ? "success" : "rejected",
      data: null
    });

  } catch (error) {
    console.error('Error processing approval:', error);
    return res.status(500).send({ status: false, msg: "Internal Server Error", data: null });
  }
});

exports.reqManualDepositClientSide = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");
  const { amount, utr_number } = req.body;
  const userId = req.user.id;
  const user = await User.findOne({ _id: userId });
  const settings = await SiteSettings.findOne({});
  // utr_number = utr_number.trim();
  if (!amount) {
    return res.status(400).send({ status: false, msg: "Invalid Amount", data: null });
  }
  
  if (!utr_number) {
    return res.status(400).send({ status: false, msg: "UTR number is required", data: null });
  }
  
  if(amount < settings.depositlimitMin){
      return res.status(400).send({ status: false, msg: `amount must be greater than ${settings?.depositlimitMin}`, data: null });
  }
  
  if(amount > settings.depositlimitMax){
      return res.status(400).send({ status: false, msg: `amount must be less than ${settings?.depositlimitMax}`, data: null });
  }


  try {
    const uniqueId = generateUniqueId();
    const externalids = "MAN" + uniqueId;
    
    const existingTransaction = await Transaction.findOne({ order_id: utr_number.trim(), User_id: userId,status:'paid' })
    const pendingPrevTransaction = await Transaction.findOne({ order_id: utr_number.trim(), User_id: userId,status:'pending' })
    if (existingTransaction) {
      return res.status(400).send({ status: false, msg: "Invalid Transaction", data: null });
    }
    if (pendingPrevTransaction) {
      return res.status(400).send({ status: false, msg: "Invalid Transaction", data: null });
    }
    const txn = await Transaction.findOne({order_id:utr_number.trim(),amount:amount,status:"pending",User_id:null,lock:false});
    if(txn){
      txn.lock = true;
      user.Wallet_balance += parseFloat(amount);
      txn.status = "paid";
      txn.amount = parseFloat(amount);
      txn.payment_gatway = "MANNUAL";
      txn.referenceId = externalids;
      txn.order_id = utr_number.trim();
      txn.closing_balance = user.Wallet_balance;
      user.totalDeposit = user.totalDeposit + parseFloat(amount);
      txn.User_id = userId

      const temp = new Temp({
        amount: parseFloat(amount),
        status: "paid",
        closing_balance: user.Wallet_balance,
        Req_type: "deposit",
        user: userId,
        txn_id: txn._id
      });
      txn.lock = false;
      await txn.save()
      await user.save()
      await temp.save()
      const socketId = liveUsers.get(user._id.toString())
      io.to(socketId).emit('setUserProfile',{msg:"success",status:true,data:user});
      return res.status(200).send({ status: true, msg: "success", data: txn });
    }else{
      const txn = await Transaction({ amount: amount, User_id: userId, Req_type: 'deposit',lock:false });
      txn.lock = true;
      
      if (txn.lock) {
        txn.status = "pending";
        txn.payment_gatway = "MANNUAL";
        txn.referenceId = externalids;
        txn.order_id = utr_number.trim();
        txn.closing_balance = user.Wallet_balance;
        txn.User_id = userId
        txn.amount = parseFloat(amount);
        txn.action_by = userId;
        const temp = new Temp({
          amount: amount,
          status: "pending",
          closing_balance: user.Wallet_balance,
          Req_type: "deposit",
          user: userId,
          txn_id: txn._id
        });
        txn.lock = false;
        await temp.save();
        await txn.save();
        return res.status(201).send({ status: true, msg: "success", data: txn });
      } else {
        return res.status(400).send({ status: false, msg: "Transaction is locked", data: null });
      }
    }
    
  } catch (error) {
    console.log(error)
    return res.status(500).send({ status: false, msg: "Internal Server Error", data: null });
  }
});


exports.reqManualDepositAdminSide = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");
  const { amount, utr_number } = req.body;
  const userId = req.user.id;

  if (!amount || isNaN(+amount) || +amount <= 0) {
    return res.status(400).send({ status: false, msg: "Invalid Amount", data: null });
  }
  if (!utr_number || typeof utr_number !== 'string') {
    return res.status(400).send({ status: false, msg: "UTR number is required", data: null });
  }

  const amt = parseFloat(amount);
  const orderId = utr_number.trim();

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      // Hard guards that don't need a lock
      const existingPaid = await Transaction.findOne(
        { order_id: orderId, status: 'paid', User_id: { $ne: null } },
        null,
        { session }
      );
      if (existingPaid) {
        throw new Error("Invalid Transaction"); // duplicate paid UTR
      }

      const pendingPrev = await Transaction.findOne(
        { order_id: orderId, status: 'pending', amount: amt, User_id: null },
        null,
        { session }
      );
      if (pendingPrev) {
        throw new Error("Invalid Transaction");
      }

      // Try to find an existing PENDING txn with a user that we can confirm now
      // Acquire lock atomically to avoid races with delete or other confirm
      let txn = await Transaction.findOneAndUpdate(
        { order_id: orderId, amount: amt, status: "pending", User_id: { $ne: null }, lock: false },
        { $set: { lock: true } },
        { new: true, session }
      );

      if (txn) {
        // We locked an existing pending txn with a user -> confirm (pay) atomically
        const user = await User.findById(txn.User_id).session(session);
        if (!user) {
          // unlock and abort
          await Transaction.updateOne({ _id: txn._id }, { $set: { lock: false } }, { session });
          throw new Error("Invalid Transaction");
        }

        const uniqueId = generateUniqueId();
        const externalids = "MAN" + uniqueId;

        user.Wallet_balance = (parseFloat(user.Wallet_balance) || 0) + amt;
        user.totalDeposit   = (parseFloat(user.totalDeposit) || 0) + amt;

        txn.status          = "paid";
        txn.payment_gatway  = "MANNUAL";
        txn.referenceId     = externalids;
        txn.order_id        = orderId;
        txn.closing_balance = user.Wallet_balance;
        txn.action_by       = userId;

        await user.save({ session });

        // Temp may or may not exist
        const temp = await Temp.findOne({ txn_id: txn._id }).session(session);
        if (temp) {
          temp.closing_balance = user.Wallet_balance;
          temp.status = "paid";
          await temp.save({ session });
        }

        // unlock last, right before commit
        txn.lock = false;
        await txn.save({ session });

        // emit after the transaction commits
        req._postCommit = async () => {
          const socketId = liveUsers.get(String(user._id));
          if (socketId) io.to(socketId).emit('setUserProfile', { msg: "success", status: true, data: user });
        };

        res.status(200).send({ status: true, msg: "success", data: txn });
        return; // end path
      }

      // No existing pending txn with user — create a pending placeholder (admin-side)
      // Create with lock=true inside txn, set fields, then unlock
      txn = new Transaction({
        amount: amt,
        Req_type: 'deposit',
        status: 'pending',
        payment_gatway: 'MANNUAL',
        order_id: orderId,
        lock: true,
        action_by: userId
      });

      await txn.save({ session });

      // unlock and save
      txn.lock = false;
      await txn.save({ session });

      res.status(201).send({ status: true, msg: "success", data: txn });
    });
  } catch (err) {
    // Handle messages uniformly
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    if (err && err.message === "Invalid Transaction") {
      return res.status(400).send({ status: false, msg: err.message, data: null });
    }
    // Duplicate key error on unique index also means invalid duplicate paid UTR
    if (err && err.code === 11000) {
      return res.status(400).send({ status: false, msg: "Invalid Transaction", data: null });
    }
    console.error(err);
    return res.status(500).send({ status: false, msg: "Internal Server Error", data: null });
  } finally {
    await session.endSession();
    // post-commit hooks
    if (typeof req._postCommit === "function") {
      try { await req._postCommit(); } catch {}
    }
  }
});

exports.reqManualDepositAdminSideDirect = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");
  const { amount, utr_number } = req.body;
  const userId = req.user.id;

  if (!amount || isNaN(+amount) || +amount <= 0) {
    return res.status(400).send({ status: false, msg: "Invalid Amount", data: null });
  }
  if (!utr_number || typeof utr_number !== 'string') {
    return res.status(400).send({ status: false, msg: "UTR number is required", data: null });
  }

  const amt = parseFloat(amount);
  const orderId = utr_number.trim();

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      // Hard guards that don't need a lock
      const existingPaid = await Transaction.findOne(
        { order_id: orderId, status: 'paid', User_id: { $ne: null } },
        null,
        { session }
      );
      if (existingPaid) {
        throw new Error("Invalid Transaction"); // duplicate paid UTR
      }

      const pendingPrev = await Transaction.findOne(
        { order_id: orderId, status: 'pending', amount: amt, User_id: null },
        null,
        { session }
      );
      if (pendingPrev) {
        throw new Error("Invalid Transaction");
      }

      // Try to find an existing PENDING txn with a user that we can confirm now
      // Acquire lock atomically to avoid races with delete or other confirm
      let txn = await Transaction.findOneAndUpdate(
        { order_id: orderId, amount: amt, status: "pending", User_id: { $ne: null }, lock: false },
        { $set: { lock: true } },
        { new: true, session }
      );

      if (txn) {
        // We locked an existing pending txn with a user -> confirm (pay) atomically
        const user = await User.findById(txn.User_id).session(session);
        if (!user) {
          // unlock and abort
          await Transaction.updateOne({ _id: txn._id }, { $set: { lock: false } }, { session });
          throw new Error("Invalid Transaction");
        }

        const uniqueId = generateUniqueId();
        const externalids = "MAN" + uniqueId;

        user.Wallet_balance = (parseFloat(user.Wallet_balance) || 0) + amt;
        user.totalDeposit   = (parseFloat(user.totalDeposit) || 0) + amt;

        txn.status          = "paid";
        txn.payment_gatway  = "MANNUAL";
        txn.referenceId     = externalids;
        txn.order_id        = orderId;
        txn.closing_balance = user.Wallet_balance;
        txn.action_by       = userId;

        await user.save({ session });

        // Temp may or may not exist
        const temp = await Temp.findOne({ txn_id: txn._id }).session(session);
        if (temp) {
          temp.closing_balance = user.Wallet_balance;
          temp.status = "paid";
          await temp.save({ session });
        }

        // unlock last, right before commit
        txn.lock = false;
        await txn.save({ session });

        // emit after the transaction commits
        req._postCommit = async () => {
          const socketId = liveUsers.get(String(user._id));
          if (socketId) io.to(socketId).emit('setUserProfile', { msg: "success", status: true, data: user });
        };

        res.status(200).send({ status: true, msg: "success", data: txn });
        return; // end path
      }

     
    });
  } catch (err) {
    // Handle messages uniformly
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    if (err && err.message === "Invalid Transaction") {
      return res.status(400).send({ status: false, msg: err.message, data: null });
    }
    // Duplicate key error on unique index also means invalid duplicate paid UTR
    if (err && err.code === 11000) {
      return res.status(400).send({ status: false, msg: "Invalid Transaction", data: null });
    }
    console.error(err);
    return res.status(500).send({ status: false, msg: "Internal Server Error", data: null });
  } finally {
    await session.endSession();
    // post-commit hooks
    if (typeof req._postCommit === "function") {
      try { await req._postCommit(); } catch {}
    }
  }
});

exports.editAmountOpt = catchAsync(async (req, res) => {
    const txn_id = req.body.txnId;
    const amount = req.body.amount;
    const txn = await Transaction.findById({_id:txn_id});
    if(!txn){
        return res.status(400).send({ status: false, msg: "not found", data: null });
    }
    const temp = await Temp.findOne({txn_id:txn_id})
    if(!temp){
        return res.status(400).send({ status: false, msg: "not found", data: null });
    }
    txn.amount = amount;
    temp.amount = amount;
    await txn.save();
    await temp.save();
    res.status(200).json({status:true,msg:"success",data:null})
})

exports.exchangewallet = catchAsync(async (req, res) => {
        const io = req.app.get('socketio');
        const {amount,phone} = req.body;
        const socketIdFrom = liveUsers.get(req.user.id);
        const userDataFrom = await User.findById(req.user.id).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
        const userDataTo = await User.findOne({Phone:phone}).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
        if(!userDataTo){
            return res.status(400).send({status:false,msg:"Invalid Phone Number",data:null});
        }
        if(userDataTo && userDataFrom && userDataFrom.Phone === userDataTo.Phone){
            return res.status(400).send({status:false,msg:"invalid request",data:null});
        }
        if(userDataFrom.Wallet_balance < parseFloat(amount) && userDataFrom.withdrawAmount < parseFloat(amount)){
          return res.status(400).send({status:false,msg:"low balance",data:null})
        }
        const socketIdTo = liveUsers.get(userDataTo._id.toString())
        const txn = new Transaction();
        const txnTo = new Transaction();
        const settings = await SiteSettings.findOne({});
        let newAmount =  parseFloat(amount) * ((100 - settings.frndTransComission) / 100);
            if(userDataFrom.withdrawAmount > parseFloat(amount)){
              userDataFrom.withdrawAmount -=  parseFloat(amount);
              userDataFrom.Wallet_balance -=  parseFloat(amount);
              userDataFrom.totalWithdrawl += parseFloat(amount);
            }else{
              userDataFrom.Wallet_balance -= parseFloat(amount)
              userDataFrom.totalDeposit -= parseFloat(amount)
            }
            userDataTo.Wallet_balance = userDataTo.Wallet_balance + parseFloat(newAmount)
            userDataTo.totalDeposit = userDataTo.totalDeposit + parseFloat(newAmount);
            // trnsaction
            txn.amount =  parseFloat(amount);
            txn.wallet_to = userDataTo._id;
            txn.exchangeCharges =  parseFloat(amount) - newAmount;
            txnTo.amount = newAmount;
            txn.User_id = userDataFrom._id;
            txnTo.User_id = userDataTo._id;
            txn.Req_type = 'withdraw';
            txnTo.Req_type = 'deposit';
            txn.Withdraw_type = 'wallet_exchange';
            txn.payment_gatway = 'exchange';
            txnTo.payment_gatway = 'exchange';
            txn.status = 'success';
            txnTo.status = 'success';
            txn.txn_msg = 'wallet exchange successfully';
            txnTo.txn_msg = 'wallet exchange successfully';
            txn.closing_balance = userDataFrom.Wallet_balance;
            txnTo.closing_balance = userDataTo.Wallet_balance;
            const temp = await Temp({
                amount:  parseFloat(amount),
                status: 'success',
                closing_balance: userDataFrom.Wallet_balance,
                Req_type: "withdraw",
                user: userDataFrom._id,
                txn_id:txn._id
            });
            const tempTo = await Temp({
                amount:  parseFloat(amount),
                status: 'success',
                closing_balance: userDataTo.Wallet_balance,
                Req_type: "deposit",
                user: userDataTo._id,
                txn_id:txn._id
            });
            await Promise.all([txn.save(),txnTo.save(), userDataFrom.save(),userDataTo.save(),temp.save(),tempTo.save()]);
            
            // await GlobalTempForRefWalletExchange(amount-newAmount);
            // await userTempForRefReedem(userData, globalTempData,amount);
            socketIdFrom && io.to(`${socketIdFrom}`).emit('setUserProfile',responseCb(true, 'success', userDataFrom))
            socketIdTo && io.to(`${socketIdTo}`).emit('setUserProfile',responseCb(true, 'success', userDataTo));
            return res.status(200).send({status:true,msg:"success",data:null})
})

// exports.actionByAdminAmount = catchAsync(async (req, res) => {
//   const adminId = req.params.id;
//   const objectIdUserId = new mongoose.Types.ObjectId(adminId);

//   const results = await Transaction.aggregate([
//       { 
//           $match: { action_by: objectIdUserId } 
//       },
//       { 
//           $facet: {
//               deposit: [
//                   { $match: { Req_type: "deposit", payment_gatway: "MANNUAL",status:"paid" } },
//                   { 
//                       $group: { 
//                           _id: { date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: {
//                       $dateAdd: {
//                         startDate: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } },
//                         unit: "minute",
//                         amount: 30,
//                       },
//                     },
//                   },
//                 }, },
//                           total: { $sum: "$amount" },
//                           count: { $sum: 1 }
//                       }
//                   },
//                   { $sort: { "_id.date": -1 } } // Sort by date in ascending order
//               ],
//               withdraw: [
//                   { $match: { Req_type: "withdraw", payment_gatway: "MANNUAL",status:"success" } },
//                   { 
//                       $group: { 
//                           _id: { date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: {
//                       $dateAdd: {
//                         startDate: { $dateAdd: { startDate: "$updatedAt", unit: "hour", amount: 5 } },
//                         unit: "minute",
//                         amount: 30,
//                       },
//                     },
//                   },
//                 }, },
//                           total: { $sum: "$amount" },
//                           count: { $sum: 1 }
//                       }
//                   },
//                   { $sort: { "_id.date": -1 } } // Sort by date in ascending order
//               ],
//               bonus: [
//                   { $match: { Req_type: "bonus" } },
//                   { 
//                       $group: { 
//                           _id: { date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: {
//                       $dateAdd: {
//                         startDate: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } },
//                         unit: "minute",
//                         amount: 30,
//                       },
//                     },
//                   },
//                 }, },
//                           total: { $sum: "$amount" },
//                           count: { $sum: 1 }
//                       }
//                   },
//                   { $sort: { "_id.date": -1 } } // Sort by date in ascending order
//               ],
//               penalty: [
//                   { $match: { Req_type: "penalty" } },
//                   { 
//                       $group: { 
//                           _id: { date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: {
//                       $dateAdd: {
//                         startDate: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } },
//                         unit: "minute",
//                         amount: 30,
//                       },
//                     },
//                   },
//                 }, },
//                           total: { $sum: "$amount" },
//                           count: { $sum: 1 }
//                       }
//                   },
//                   { $sort: { "_id.date": -1 } } // Sort by date in ascending order
//               ]
//           }
//       }
//   ]);

//   res.json({
//       status: true,
//       msg: "success",
//       data: results[0]
//   });
// });


function normalizeDateRange(start, end) {
  if (!start || !end) return null;

  const s = new Date(start);
  const e = new Date(end);

  // start = beginning of day
  s.setHours(0, 0, 0, 0);

  // end = end of day (ALWAYS)
  e.setHours(23, 59, 59, 999);

  return { $gte: s, $lte: e };
}



exports.actionByAdminAmount = catchAsync(async (req, res) => {
  const adminId = req.params.id;
  const objectIdUserId = new mongoose.Types.ObjectId(adminId);
  const { start, end } = req.query;
  const tz = "Asia/Kolkata";

  const dateRange = normalizeDateRange(start, end);

  const results = await Transaction.aggregate([
    { $match: { action_by: objectIdUserId } },

    {
      $facet: {
        deposit: [
          {
            $match: {
              Req_type: "deposit",
              payment_gatway: "MANNUAL",
              status: "paid",
              ...(dateRange && { updatedAt: dateRange })
            }
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$updatedAt",
                    timezone: tz
                  }
                }
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ],

        withdraw: [
          {
            $match: {
              Req_type: "withdraw",
              payment_gatway: "MANNUAL",
              status: "success",
              ...(dateRange && { updatedAt: dateRange })
            }
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$updatedAt",
                    timezone: tz
                  }
                }
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ],

        bonus: [
          {
            $match: {
              Req_type: "bonus",
              ...(dateRange && { createdAt: dateRange })
            }
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: tz
                  }
                }
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ],

        penalty: [
          {
            $match: {
              Req_type: "penalty",
              ...(dateRange && { createdAt: dateRange })
            }
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: tz
                  }
                }
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 }
            }
          }
        ]
      }
    }
  ]);

  res.json({ status: true, msg: "success", data: results[0] });
});



// old perday
exports.perDayCount = catchAsync(async (req, res) => {
  const { start, end } = req.query;

  let startDate, endDate;

  if (start && end) {
    startDate = new Date(start);
    endDate = new Date(end);

    // inclusive end day
    endDate.setHours(23, 59, 59, 999);

    // 🔥 IST → UTC FIX (MOST IMPORTANT)
    startDate = new Date(startDate.getTime() - (5 * 60 + 30) * 60000);
    endDate = new Date(endDate.getTime() - (5 * 60 + 30) * 60000);
  }

  const updatedAtFilter =
    startDate && endDate
      ? { updatedAt: { $gte: startDate, $lte: endDate } }
      : {};

  const createdAtFilter =
    startDate && endDate
      ? { createdAt: { $gte: startDate, $lte: endDate } }
      : {};

  const results = await Transaction.aggregate([
    {
      $facet: {
        deposit: [
          {
            $match: {
              Req_type: "deposit",
              status: "paid",
              payment_gatway: "MANNUAL",
              ...updatedAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$updatedAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],

        depositGateway: [
          {
            $match: {
              Req_type: "deposit",
              status: "success",
              payment_gatway: "IMBPG",
              ...updatedAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$updatedAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],

        withdraw: [
          {
            $match: {
              Req_type: "withdraw",
              status: "success",
              payment_gatway: "MANNUAL",
              ...updatedAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$updatedAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],

        bonus: [
          {
            $match: {
              Req_type: "bonus",
              ...createdAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$createdAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],

        penalty: [
          {
            $match: {
              Req_type: "penalty",
              ...createdAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$createdAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],

        transfer: [
          {
            $match: {
              Req_type: "deposit",
              payment_gatway: "transfer",
              ...createdAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$createdAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],

        exchange: [
          {
            $match: {
              Req_type: "deposit",
              payment_gatway: "exchange",
              ...createdAtFilter,
            },
          },
          {
            $group: {
              _id: {
                date: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: {
                      $dateAdd: {
                        startDate: {
                          $dateAdd: {
                            startDate: "$createdAt",
                            unit: "hour",
                            amount: 5,
                          },
                        },
                        unit: "minute",
                        amount: 30,
                      },
                    },
                  },
                },
              },
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.date": -1 } },
        ],
      },
    },

    /* ================= ADMIN COMMISSION ================= */
    {
      $unionWith: {
        coll: "adminearnings",
        pipeline: [
          ...(startDate && endDate
            ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
            : []),
          {
            $facet: {
              commission: [
                {
                  $group: {
                    _id: {
                      date: {
                        $dateToString: {
                          format: "%Y-%m-%d",
                          date: {
                            $dateAdd: {
                              startDate: {
                                $dateAdd: {
                                  startDate: "$createdAt",
                                  unit: "hour",
                                  amount: 5,
                                },
                              },
                              unit: "minute",
                              amount: 30,
                            },
                          },
                        },
                      },
                    },
                    total: { $sum: "$Ammount" },
                    count: { $sum: 1 },
                  },
                },
                { $sort: { "_id.date": -1 } },
              ],
            },
          },
        ],
      },
    },

    /* ================= REFERRAL EARNINGS ================= */
    {
      $unionWith: {
        coll: "referralhis",
        pipeline: [
          ...(startDate && endDate
            ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
            : []),
          {
            $facet: {
              referalEarnings: [
                {
                  $group: {
                    _id: {
                      date: {
                        $dateToString: {
                          format: "%Y-%m-%d",
                          date: {
                            $dateAdd: {
                              startDate: {
                                $dateAdd: {
                                  startDate: "$createdAt",
                                  unit: "hour",
                                  amount: 5,
                                },
                              },
                              unit: "minute",
                              amount: 30,
                            },
                          },
                        },
                      },
                    },
                    total: { $sum: "$amount" },
                    count: { $sum: 1 },
                  },
                },
                { $sort: { "_id.date": -1 } },
              ],
            },
          },
        ],
      },
    },

    /* ================= GAME HOLD BALANCE ================= */
    {
      $unionWith: {
        coll: "games",
        pipeline: [
          ...(startDate && endDate
            ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
            : []),
          {
            $facet: {
              gameHoldBalance: [
                { $match: { Status: "completed" } },
                {
                  $group: {
                    _id: {
                      date: {
                        $dateToString: {
                          format: "%Y-%m-%d",
                          date: {
                            $dateAdd: {
                              startDate: {
                                $dateAdd: {
                                  startDate: "$createdAt",
                                  unit: "hour",
                                  amount: 5,
                                },
                              },
                              unit: "minute",
                              amount: 30,
                            },
                          },
                        },
                      },
                    },
                    total: {
                      $sum: { $multiply: ["$Game_Ammount", 2] },
                    },
                    count: { $sum: 1 },
                  },
                },
                { $sort: { "_id.date": -1 } },
              ],
            },
          },
        ],
      },
    },
  ]);

  res.json({
    status: true,
    msg: "success",
    data: results,
  });
});



// new per day 
// exports.perDayCount = catchAsync(async (req, res) => {
//   const { start, end } = req.query;

//   let startDate, endDate;
//   if (start && end) {
//     startDate = new Date(start);
//     endDate = new Date(end);
//   }

//   const results = await Transaction.aggregate([
//     {
//       $facet: {
//         deposit: [
//           ...(startDate && endDate
//             ? [{ $match: { updatedAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "deposit", status: "paid", payment_gatway: "MANNUAL" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$updatedAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ],
//         depositGateway: [
//           ...(startDate && endDate
//             ? [{ $match: { updatedAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "deposit", status: "success", payment_gatway: "IMBPG" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$updatedAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ],
//         withdraw: [
//           ...(startDate && endDate
//             ? [{ $match: { updatedAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "withdraw", status: "success", payment_gatway: "MANNUAL" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$updatedAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ],
//         bonus: [
//           ...(startDate && endDate
//             ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "bonus" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ],
//         penalty: [
//           ...(startDate && endDate
//             ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "penalty" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ],
//         transfer: [
//           ...(startDate && endDate
//             ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "deposit", payment_gatway: "transfer" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ],
//         exchange: [
//           ...(startDate && endDate
//             ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           { $match: { Req_type: "deposit", payment_gatway: "exchange" } },
//           {
//             $group: {
//               _id: {
//                 date: {
//                   $dateToString: {
//                     format: "%Y-%m-%d",
//                     date: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } }
//                   }
//                 }
//               },
//               total: { $sum: "$amount" },
//               count: { $sum: 1 }
//             }
//           },
//           { $sort: { "_id.date": -1 } }
//         ]
//       }
//     },
//     {
//       $unionWith: {
//         coll: "adminearnings",
//         pipeline: [
//           ...(startDate && endDate
//             ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           {
//             $facet: {
//               commission: [
//                 {
//                   $group: {
//                     _id: {
//                       date: {
//                         $dateToString: {
//                           format: "%Y-%m-%d",
//                           date: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } }
//                         }
//                       }
//                     },
//                     total: { $sum: "$Ammount" },
//                     count: { $sum: 1 }
//                   }
//                 },
//                 { $sort: { "_id.date": -1 } }
//               ]
//             }
//           }
//         ]
//       }
//     },
//     {
//       $unionWith: {
//         coll: "referralhis",
//         pipeline: [
//           ...(startDate && endDate
//             ? [{ $match: { createdAt: { $gte: startDate, $lte: endDate } } }]
//             : []),
//           {
//             $facet: {
//               referalEarnings: [
//                 {
//                   $group: {
//                     _id: {
//                       date: {
//                         $dateToString: {
//                           format: "%Y-%m-%d",
//                           date: { $dateAdd: { startDate: "$createdAt", unit: "hour", amount: 5 } }
//                         }
//                       }
//                     },
//                     total: { $sum: "$amount" },
//                     count: { $sum: 1 }
//                   }
//                 },
//                 { $sort: { "_id.date": -1 } }
//               ]
//             }
//           }
//         ]
//       }
//     }
//   ]);

//   res.json({ status: true, msg: "success", data: results });
// });

exports.userWithdrawlTime = catchAsync(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        return res.status(400).json({ status: false, msg: "User not found" });
    }
    
    const settings = await SiteSettings.findOne({});

    // 'withdrawTime' is in minutes; convert it to milliseconds:
    const withdrawMinutes = parseInt(req.body.withdrawTime, 10);

    if (isNaN(withdrawMinutes)) {
        return res.status(400).json({ status: false, msg: "Invalid 'withdrawTime' value" });
    }

    // If withdrawMinutes is zero, set lastWitdrawl to 0; otherwise, multiply by 60,000
    if (withdrawMinutes === 0) {
        user.lastWitdrawl = 0;
    } else {
        user.lastWitdrawl = withdrawMinutes * 60000 + Date.now() - parseInt(settings.withdrawTime);  // 1 minute = 60000 ms
    }

    await user.save();

    return res.json({ status: true, msg: 'Success' });
});






