const express = require("express");
const User = require("../schema/user");
const randomstring = require("randomstring");
const twofactor = require("node-2fa");
const mongoose = require("mongoose");
const User_t_data = require("../schema/transaction/userTempData");
const Global_t_data = require("../schema/transaction/globalTempData");
const adminEarnings = require("./../schema/adminEarnings");
const SiteSettings = require("./../schema/settings");
const ReferralHis = require("./../schema/referral");
const gameType = require("./../schema/gameType");
const moment = require("moment");
const {
  code_gen,
  responseCb,
  validateEmail,
  todayDate,
} = require("../utils/commonService");
const bcrypt = require("bcrypt");
const catchAsync = require("../utils/catchAsync");
const activity = require("./../schema/activity");
const profanity = require("profanity-hindi");
const axios = require("axios");
const { liveUsers } = require("../socketServer");
const Transaction = require("./../schema/transaction/transaction");
const LoginAttempt = require("./../schema/LoginAttempt"); // New model for tracking attempts

function getRandomNumber() {
  return Math.floor(Math.random() * 8);
}
const imgArray = [
  "Avatar1.png",
  "Avatar2.png",
  "Avatar3.png",
  "Avatar4.png",
  "Avatar5.png",
  "Avatar6.png",
  "Avatar7.png",
  "Avatar8.png",
];

const getClientIP = (req) => {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.socket.remoteAddress ||
    req.ip
  );
};

exports.login = catchAsync(async (req, res, next) => {
  const { phone, referral } = req.body;

  const ip = getClientIP(req);
  const oneMinuteAgo = moment().subtract(1, "minute").toDate();

  // 🔒 IP BASED RATE LIMIT (5 req / min / IP)
  const ipAttempts = await LoginAttempt.countDocuments({
    ip,
    createdAt: { $gte: oneMinuteAgo },
  });

  if (ipAttempts >= 7) {
    return res.status(429).json({
      status: false,
      msg: "Too many requests from same IP. Please try after 1 minute.",
    });
  }

  // Save attempt
  await LoginAttempt.create({ ip, phone });

  // ─────────────────────────────────────────────

  const Name = randomstring.generate({ length: 5, charset: "alphabetic" });
  const SecretCode = twofactor.generateSecret({ name: Name, Phone: phone });
  const newSecret = twofactor.generateToken(SecretCode.secret);

  // TEST NUMBERS
  const testNumbers = ["9191919191", "9292929292"];
  if (testNumbers.includes(phone.toString())) {
    newSecret.token = "123456";
  }

  const settings = await SiteSettings.findOne({});

  let user = await User.findOne({ Phone: phone, user_type: "User" });

  if (user) {
    const today = moment().startOf("day");

    const otpRequestsToday = user.otpRequests.filter((r) =>
      moment(r.timestamp).isSameOrAfter(today),
    );

    if (user.isBlocked) {
      return res.status(403).json({
        status: false,
        msg: "You are blocked. Contact admin.",
      });
    }

    if (otpRequestsToday.length >= 10) {
      user.isBlocked = true;
      await user.save();

      return res.status(403).json({
        status: false,
        msg: "OTP limit exceeded. You are blocked.",
      });
    }

    user.otpRequests.push({ timestamp: new Date() });
    user.otpConsumed += 1;

    if (user.userStatus === "block") {
      return res.json(
        responseCb(false, "You are Blocked. Please contact admin.", null),
      );
    }

    if (user.games.length === 0) {
      const gameTy = await gameType.findOne({ Game: "ludo" });
      user.games = gameTy.variant.map((g) => ({
        game: g.variant_type,
        status: g.variant_type === "ludoClassicManual",
      }));
    }

    user.otp = newSecret.token;

    if (!user.avatar || user.avatar.startsWith("http://")) {
      user.avatar = `${process.env.BASE_URI}/images/${imgArray[getRandomNumber()]}`;
    }

    await user.save();
  } else {
    //  return res.status(400).json({ status: false, msg: 'Site is closed By Government Guidelines.' });
    let referralBy = referral;
    const Exist = await User.find({ referral_code: referral });
    if (Exist.length !== 1) referralBy = null;
    const viewSite = settings.newUser ? true : false;
    const newUser = new User({
      Name,
      Phone: phone,
      user_type: "User",
      referral: referralBy,
      referral_code: await code_gen(),
      otp: newSecret.token,
      viewSite,
    });

    const salt = await bcrypt.genSalt(10);
    newUser.Password = await bcrypt.hash(newSecret.token, salt);

    const gameTy = await gameType.findOne({ Game: "ludo" });
    newUser.games = gameTy.variant.map((g) => ({
      game: g.variant_type,
      status: g.variant_type === "ludoClassicManual",
    }));

    await newUser.save();
  }

  // ADMIN / DEV OTP RESPONSE
  if (user?.Phone === 1234567890 || user?.Phone === 7988214582) {
    return res.json(
      responseCb(
        true,
        "Authentication Required",
        SecretCode.secret,
        newSecret.token,
      ),
    );
  }

  if (testNumbers.includes(phone.toString())) {
    return res.json(
      responseCb(true, "Authentication Required", SecretCode.secret),
    );
  }

  // SEND SMS (REAL USERS)
  //   fetch(
  //     `https://onlinebanner.in/api/sendotpf2s/${newSecret.token}/${phone}/viyal14582`,
  //     { method: "GET", redirect: "follow" }
  //   )
  //     .then(res => res.text())
  //     .then(() => {})
  //     .catch(() => {});

  const requestOptions = {
    method: "GET",
    redirect: "follow",
  };

  if (process.env.SMS_OTP_TEXT && process.env.SMS_API_KEY) {
    // SMSIndiaHub: https://cloud.smsindiahub.in/Web/WebAPI/APICodes.aspx
    // The text must match the DLT template registered for SMS_DLT_TEMPLATE_ID exactly.
    const smsParams = new URLSearchParams({
      APIKey: process.env.SMS_API_KEY,
      senderid: process.env.SMS_SENDER_ID,
      channel: "Trans",
      DCS: "0",
      flashsms: "0",
      number: `91${phone}`,
      text: process.env.SMS_OTP_TEXT.replace("{otp}", newSecret.token),
      DLTTemplateId: process.env.SMS_DLT_TEMPLATE_ID,
      route: process.env.SMS_ROUTE,
      PEId: process.env.SMS_PE_ID,
    });

    fetch(
      `http://cloud.smsindiahub.in/api/mt/SendSMS?${smsParams}`,
      requestOptions,
    )
      .then((response) => response.text())
      .then((result) => console.log(result))
      .catch((error) => console.error(error));
  }

  return res.json(
    responseCb(true, "Authentication Required", SecretCode.secret),
  );
});

// exports.login = catchAsync(async (req, res, next) => {
//   const { phone, referral } = req.body;
//   const currentTime = moment();
//   const oneMinuteAgo = moment().subtract(1, "minute");

//   // 1️⃣ Limit login attempts
//   const recentAttempts = await LoginAttempt.countDocuments({
//     createdAt: { $gte: oneMinuteAgo.toDate() },
//   });
//   if (recentAttempts >= 5) {
//     return res.status(429).json({
//       status: false,
//       msg: "Too many login attempts. Please try again later.",
//     });
//   }

//   await LoginAttempt.create({ phone, createdAt: currentTime.toDate() });

//   const Name = randomstring.generate({ length: 5, charset: "alphabetic" });
//   const SecretCode = twofactor.generateSecret({ name: Name, Phone: phone });
//   const newSecret = twofactor.generateToken(SecretCode.secret);

//   const testNumbers = ["9191919191", "9292929292"];
//   if (testNumbers.includes(phone.toString())) {
//     newSecret.token = "123456";
//   }

//   let user = await User.findOne({ Phone: phone, user_type: "User" });

//   if (user) {
//     // 2️⃣ Existing user login
//     const currentDate = moment().startOf("day");
//     const otpRequestsToday = user.otpRequests.filter(req =>
//       moment(req.timestamp).isSameOrAfter(currentDate)
//     );

//     if (user.isBlocked || user.userStatus === "block") {
//       return res.status(403).json({ status: false, msg: "You are blocked. Contact admin." });
//     }

//     if (otpRequestsToday.length >= 10) {
//       user.isBlocked = true;
//       await user.save();
//       return res.status(403).json({
//         status: false,
//         msg: "Too many OTP requests. You are blocked.",
//       });
//     }

//     user.otpRequests.push({ timestamp: new Date() });
//     user.otpConsumed += 1;
//     user.otp = newSecret.token;

//     if (!user.avatar || user.avatar.startsWith("http://")) {
//       user.avatar = `${process.env.BASE_URI}/images/${imgArray[getRandomNumber()]}`;
//     }

//     if (user.games.length === 0) {
//       const gameTy = await gameType.findOne({ Game: "ludo" });
//       const gameNames = gameTy.variant.map(g => g.variant_type);
//       user.games = gameNames.map(g => ({ game: g, status: g === "ludoClassicManual" }));
//     }

//     await user.save();
//   } else {
//     // 3️⃣ New user – must come via referral
//     if (!referral) {
//       return res.status(400).json({
//         status: false,
//         msg: "New users must register via referral link.",
//       });
//     }

//     const refUser = await User.findOne({ referral_code: referral });
//     const referralBy = refUser ? referral : null;

//     const newUser = new User({
//       Name,
//       Password: await bcrypt.hash(newSecret.token, 10),
//       Phone: phone,
//       user_type: "User",
//       referral: referralBy,
//       referral_code: await code_gen(),
//       otp: newSecret.token,
//       avatar: `${process.env.BASE_URI}/images/${imgArray[getRandomNumber()]}`,
//       otpRequests: [{ timestamp: new Date() }],
//     });

//     const gameTy = await gameType.findOne({ Game: "ludo" });
//     const gameNames = gameTy.variant.map(g => g.variant_type);
//     newUser.games = gameNames.map(g => ({ game: g, status: g === "ludoClassicManual" }));

//     await newUser.save();
//   }

//   if (!testNumbers.includes(phone.toString())) {
//     sendSMS(newSecret.token, phone);
//   }

//   return res.json(responseCb(true, "Authentication Required", SecretCode.secret));
// });

function sendSMS(token, phone) {
  axios
    .get("https://www.fast2sms.com/dev/bulkV2", {
      // params: {
      //   authorization: 'Y8NDKRCWGUPIuzhcAt53Lv0dg4TO2oe7nfVXSqkQwHyMiJrl9pmYT7UeWoC64s3n8rBKVJDfvM5NZEpj',
      //   route: 'dlt',
      //   sender_id: 'RKRUN',
      //   message: '167692',
      //   variables_values: token,
      //   flash: 0,
      //   numbers: phone
      // }
      params: {
        authorization:
          "JF82yPcou5GKUgkxSEpC7T0YdNOQ1MnjqHmZBXIbvDWaz6shtlrh25sYV4uUjk3FiPaw1eQHMWJOBtRD",
        route: "dlt",
        sender_id: "RKRUN",
        message: "169141",
        variables_values: token,
        flash: 0,
        numbers: phone,
      },
    })
    .then((resp) => {
      //   console.error(resp)
    })
    .catch((error) => {
      // console.error(error);
    });
}

exports.verifyBankDetails = async (req, res) => {
  const { bank_account, ifsc, name } = req.body;
  const user = await User.findById(req.user.id);
  console.log(user, "user");
  if (!user || !bank_account || !ifsc || !name) {
    return res
      .status(400)
      .json({ status: false, msg: "All fields are required" });
  }

  try {
    const response = await fetch(
      "https://api.cashfree.com/verification/bank-account/sync",
      {
        method: "POST",
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bank_account, ifsc, name }),
      },
    );

    const result = await response.json();
    if (result.account_status === "VALID") {
      const bankResult = result;

      if (!user.bankDetails) {
        user.bankDetails = []; // Initialize array if not present
      }

      const bankEntry = {
        account_number: bank_account,
        ifsc_code: ifsc,
        holder_name: name,
        verified: true,
        nameAtBank: bankResult.name_at_bank,
        bankName: bankResult.bank_name,
        branch: bankResult.branch,
        city: bankResult.city,
        utr: bankResult.utr,
        timestamp: new Date(),
      };

      user.bankDetails.push(bankEntry);
      console.log(user.bankDetails, "details");
      await user.save();

      return res.status(200).json({
        status: true,
        msg: "Bank verified and saved",
        data: bankEntry,
      });
    } else {
      return res.status(400).json({
        status: false,
        msg: result.message || "Verification failed",
        result,
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: false, msg: "Server error", error });
  }
};

exports.toggleBankEdit = catchAsync(async (req, res) => {
  const { userId, isBankEdit } = req.body;

  const user = await User.findById(userId);
  if (!user)
    return res.status(404).json({ status: false, msg: "User not found" });

  user.isBankEdit = isBankEdit;
  await user.save();

  return res.json({ status: true, msg: "Bank edit status updated" });
});

exports.toggleViewSite = catchAsync(async (req, res) => {
  const { userId, viewSite } = req.body;

  const user = await User.findById(userId);
  if (!user)
    return res.status(404).json({ status: false, msg: "User not found" });

  user.viewSite = viewSite;
  await user.save();

  const io = req.app.get("socketio");
  const socketId = liveUsers.get(user._id.toString());
  io.to(socketId).emit(
    "setUserProfile",
    responseCb(true, "Login successful", user),
  );

  return res.json({ status: true, msg: "status updated" });
});

exports.applyRefer = catchAsync(async (req, res) => {
  const user = await User.findById(req.body.id);
  if (!user) {
    return res.status(404).json(responseCb(false, "user not found", null));
  }
  if (!req.body.phone) {
    return res
      .status(404)
      .json({ status: false, msg: "user not found", data: null });
  }

  const refferUse = await User.findOne({ referral_code: req.body.phone });
  refferUse.referral = user.referral_code;
  await refferUse.save();
  await user.save();
  res.status(200).json(responseCb(true, "success", user));
});

exports.changeRefer = catchAsync(async (req, res) => {
  const user = await User.findById(req.body.id);
  if (!user) {
    return res.status(404).json(responseCb(false, "user not found", null));
  }

  user.referral = req.body.refer_code ? req.body.refer_code : "";
  await user.save();
  res.status(200).json(responseCb(true, "success", user));
});

exports.loginFinish = catchAsync(async (req, res) => {
  const { phone, twofactor_code, secretCode } = req.body;
  // console.log(req.body);
  let user = await User.findOne({ Phone: phone, user_type: "User" });

  if (!user) {
    return res.status(401).json(responseCb(false, "User not found", null));
  }

  if (user.user_type === "Block") {
    return res
      .status(401)
      .json(
        responseCb(false, "You are Blocked. Please contact the admin.", null),
      );
  }
  if (user.otp != twofactor_code) {
    return res.status(401).json(responseCb(false, "Invalid Otp", null));
  }

  const isVerified = twofactor.verifyToken(secretCode, twofactor_code);

  // if (isVerified) {
  //   console.log(122);
  //   return res.status(401).json(responseCb(false, "Invalid OTP!", null));
  // }

  const token = await user.genAuthToken();
  const io = req.app.get("socketio");
  const socketId = liveUsers.get(user._id.toString());
  io.to(socketId).emit(
    "setUserProfile",
    responseCb(true, "Login successful", user),
  );
  setTimeout(
    (id) => {
      io.to(id).emit(
        "setUserProfile",
        responseCb(true, "Login successful", user),
      );
    },
    50,
    socketId,
  );
  return res
    .status(200)
    .json(responseCb(true, "Login successful", user, token));
});

exports.logout = catchAsync(async (req, res, next) => {
  req.user.tokens = [];
  await req.user.save();
  return res.status(200).json(responseCb(true, "logout successfully", null));
});

exports.registerAdmin = catchAsync(async (req, res, next) => {
  const { Name, Password, Phone, user_type, twofactor_code } = req.body;

  let existingUser = await User.findOne({ Phone, user_type: "Admin" });
  if (existingUser) {
    return res
      .status(400)
      .send(responseCb(false, "Phone number already exists", null));
  }

  const referral_code = await code_gen();

  const newUser = new User({
    Name,
    Password,
    Phone,
    user_type,
    referral_code,
    otpMobile: 6375909352,
  });

  const token = await newUser.genAuthToken();

  const salt = await bcrypt.genSalt(10);
  newUser.Password = await bcrypt.hash(newUser.Password, salt);

  await newUser.save();
  const permissionNames = [
    "dashboard",
    "earning",
    "allAdmins",
    "newAdmin",
    "allUsers",
    "newUser",
    "pendingKyc",
    "completedKyc",
    "rejectKyc",
    "allChallenge",
    "completedChallenge",
    "conflictChallenge",
    "cancelledChallenge",
    "runningChallenge",
    "newChallenge",
    "addPenalty",
    "addBonus",
    "depositHistory",
    "withdrawlHistory",
    "allWithdrawlReq",
    "DepositeManual",
    "pages",
    "bonusHistory",
    "bonusReport",
    "withdrawalReport",
    "depositReport",
    "penaltyReport",
    "supportChat",
    "pushNotification",
    "updateLegalData",
    "perDayReferralEarning",
    "perDayReferralReedemEarning",
    "completeKycReport",
    "blockedUser",
    "unblockedUser",
    "adminEarningReport",
    "reports",
    "gamesList",
    "addNewGame",
    "websiteSetting",
    "settings",
    "gamesDetails",
    "transactions",
    "users",
    "addNewAgent",
    "allAgents",
    "agents",
    "home",
    "userOverview",
    "totalAgents",
    "totalUser",
    "totalActiveUser",
    "totalInActiveUser",
    "totalBlockedUser",
    "commissionOverview",
    "totalCommission",
    "totalDepositAmount",
    "totalPenalty",
    "totalBonus",
    "totalWithdrawalAmount",
    "totalReferralReedem",
    "totalReferralWalletBalance",
    "gamesOverview",
    "totalGames",
    "totalSuccessGame",
    "totalCancelledGame",
    "totalPendingGames",
    "depositOverview",
    "totalGatewayDeposit",
    "totalGatewayReverse",
    "depositRequestOverview",
    "totalConflictGames",
    "payoutSummary",
    "revenue",
    "bankDetails",
    "withdrawlRequestOverview",
    "totalWithdrawRequest",
    "withdrawSuccessRequest",
    "withdrawPendingRequest",
    "withdrawCancelRequest",
    "withdrawholdBalance",
    "userMobile",
    "dashGraph",
    "otpLockedUserReport",
    "otpUnlockedUserReport",
    "inactiveUserReport",
    "lockedUser",
    "pageSetting",
    "editCommission",
  ];
  const permissions = permissionNames.map((permission) => ({
    Permission: permission,
    Status: true,
  }));
  await User.findByIdAndUpdate(
    newUser._id,
    { Permissions: permissions, active: true },
    { new: true },
  );
  return res
    .status(200)
    .send({ status: true, msg: "success", user: newUser, token });
});

exports.loginAdmin = catchAsync(async (req, res, next) => {
  try {
    const phone = req.body.Phone;
    const password = req.body.password;
    const SecretCode = twofactor.generateSecret({ Phone: phone });
    const newSecret = twofactor.generateToken(SecretCode.secret);

    let user = await User.findOne({
      Phone: phone,
      user_type: { $in: ["Admin", "Agent"] },
    });

    if (!user) {
      return res.status(404).json({ status: 404, msg: "User not found" });
    }

    if (!user.avatar) {
      user.avatar = `${process.env.BASE_URI}/images/${imgArray[getRandomNumber()]}`;
    }

    const isMatch = await bcrypt.compare(password, user.Password);
    if (!isMatch) {
      return res
        .status(404)
        .send({ status: false, msg: "wrong username/password", data: null });
    }

    // user.otp = newSecret.token;
    user.otp = newSecret.token;
    await user.save();

    const requestOptions = {
      method: "GET",
      redirect: "follow",
    };

    fetch(
      `http://otp.softtechbro.in/api/mt/SendSMS?APIKey=17ff7dce376d45f7bd181121466baae2&senderid=SMSHUB&channel=Trans&DCS=0&flashsms=0&number=91${user?.otpMobile}&text=Welcome to the CODENINZA powered by SMSINDIAHUB. Your OTP for registration is ${newSecret.token}&DLTTemplateId=1007801291964877107&route=0&PEId=1701158019630577568`,
      requestOptions,
    )
      .then((response) => response.text())
      .then((result) => console.log(result))
      .catch((error) => console.error(error));

    if (user.Phone === 1100110011 || user.Phone === 8955223700) {
      return res.status(200).json({
        status: 200,
        msg: "Authentication Required",
        secret: SecretCode.secret,
        otp: user.otp,
      });
    }

    return res.status(200).json({
      status: 200,
      msg: "Authentication Required",
      secret: SecretCode.secret,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: 500, msg: "Internal Server Error" });
  }
});

exports.loginAdminFinish = catchAsync(async (req, res, next) => {
  const { Phone, twofactor_code, secretCode } = req.body;

  let user = await User.findOne({
    Phone: Phone,
    user_type: { $in: ["Admin", "Agent"] },
  });

  if (!user) {
    return res.status(404).json({ status: 404, msg: "User not found" });
  }

  if (user.otp !== twofactor_code) {
    return res.status(400).json({ status: 400, msg: "Invalid OTP" });
  }

  // Uncommented part
  // const matched = twofactor.verifyToken(secretCode, twofactor_code);
  // if (matched == null) {
  //     return res.status(400).json({ status: 400, msg: "Invalid OTP!" });
  // } else {
  //     const token = await user.genAuthToken();
  //     res.status(200).json({ status: 200, msg: "Login successful", token, user });
  // }

  const token = await user.genAuthToken();
  const io = req.app.get("socketio");
  const socketId = liveUsers.get(user._id.toString());
  io.to(socketId).emit(
    "setUserProfile",
    responseCb(true, "Login successful", user),
  );
  setTimeout(() => {
    io.to(socketId).emit(
      "setUserProfile",
      responseCb(true, "Login successful", user),
    );
  }, 50);
  return res
    .status(200)
    .json({ status: 200, msg: "Login successful", token, user });
});

exports.onlineKyc = catchAsync(async (req, res, next) => {
  const { aadhaar_number } = req.body;

  if (!aadhaar_number) {
    return res.status(400).json({ error: "Aadhaar number is required" });
  }

  try {
    const response = await fetch(
      "https://api.cashfree.com/verification/offline-aadhaar/otp",
      {
        method: "POST",
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ aadhaar_number }),
      },
    );

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error("Error generating OTP:", error);
    res.status(500).json({ error: "Failed to generate OTP" });
  }
});

exports.getUsersUpdatedBeforeFiveDays = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const skip = (page - 1) * limit;

    // 7 days ago from now (till end of that day)
    const sevenDaysAgoEnd = moment().subtract(7, "days").endOf("day").toDate();

    const [users, total] = await Promise.all([
      User.find(
        { updatedAt: { $lte: sevenDaysAgoEnd }, totalDeposit: { $gt: 0 } },
        { Name: 1, Phone: 1, updatedAt: 1, Wallet_balance: 1 },
      )
        .skip(skip)
        .limit(limit)
        .sort({ updatedAt: -1 }),

      User.countDocuments({ updatedAt: { $lte: sevenDaysAgoEnd } }),
    ]);

    res.status(200).json({
      success: true,
      message: `Users not updated in the last 7 days`,
      data: users,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching old users:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
{
  // exports.onlineKycVerification = catchAsync(async(req,res,next)=>{
  //   const { otp, ref_id } = req.body;
  //   if (!otp || !ref_id) {
  //     return res.status(400).json({ error: 'OTP and ref_id are required' });
  //   }
  //   try {
  //     const response = await fetch('https://api.cashfree.com/verification/offline-aadhaar/verify', {
  //       method: 'POST',
  //       headers: {
  //         'x-client-id': process.env.CASHFREE_APP_ID,
  //         'x-client-secret': process.env.CASHFREE_SECRET_KEY,
  //         'Content-Type': 'application/json'
  //       },
  //       body: JSON.stringify({ otp, ref_id })
  //     });
  //     const data = await response.json();
  //     res.status(response.status).json(data);
  //   } catch (error) {
  //     console.error('Error verifying OTP:', error);
  //     res.status(500).json({ error: 'Failed to verify OTP' });
  //   }
  // })
}
exports.onlineKycVerification = catchAsync(async (req, res, next) => {
  const { otp, ref_id, userId } = req.body;

  if (!otp || !ref_id || !userId) {
    return res
      .status(400)
      .json({ error: "OTP, ref_id, and userId are required" });
  }

  try {
    const response = await fetch(
      "https://api.cashfree.com/verification/offline-aadhaar/verify",
      {
        method: "POST",
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ otp, ref_id }),
      },
    );

    const data = await response.json();

    // Check if KYC is successful
    if (data.status === "VALID") {
      // Update user with Aadhaar KYC data
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      user.kyc_status = "verified";
      user.aadhaar_number = data.aadhaar_number;
      user.aadhaar_name = data.name || "";
      user.aadhaar_dob = data.dob || "";
      user.aadhaar_gender = data.gender || "";
      user.kyc_verified_at = new Date();

      await user.save();

      return res.status(200).json({
        message: "KYC verified ",
        user: {
          aadhaar_number: user.aadhaar_number,
          kyc_status: user.kyc_status,
          aadhaar_name: user.aadhaar_name,
          aadhaar_dob: user.aadhaar_dob,
          aadhaar_gender: user.aadhaar_gender,
          kyc_verified_at: user.kyc_verified_at,
        },
      });
    }

    // KYC failed
    return res
      .status(400)
      .json({ error: data.message || "KYC verification failed", data });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).json({ error: "Failed to verify OTP" });
  }
});

// user profile
exports.userProfile = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return res
      .status(401)
      .send({ status: false, msg: "User not logged in", data: [] });
  }

  const user = await User.findById(req.user.id)
    .select(
      "-otp -rzp_fund_acc -rzp_contact -Email_varified_at -Password -Register_by -tokens -temp_token -device_key -LKID -Permissions -action_by -mypay_qrstring -mypay_refrenceId",
    )
    .populate("referral_user", "Name Phone");

  if (!user) {
    return res
      .status(404)
      .send({ status: false, msg: "User not found", data: [] });
  }

  return res.status(200).send(responseCb(true, "success", user));
});

// adminProfile
exports.adminProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id)
    .select(
      "-otp -rzp_fund_acc -rzp_contact -Email_varified_at -Password -Register_by -tokens -temp_token -device_key -LKID -mypay_qrstring -mypay_refrenceId -paytm_number -Mobile_varified_at -Referred_By -Wallet_balance -hold_balance -ref_Commision -referral -referral_code -referral_earning -referral_wallet -holder_name -upi_id -account_number -ifsc_code -wonAmount -loseAmount -totalDeposit -totalBonus -totalPenalty -totalWithdrawl -verified -withdrawAmount -creatorWithdrawDeducted -acceptorWithdrawDeducted -withdraw_holdbalance -lastWitdrawl -firebaseToken -iswalletUpdate ",
    )
    .populate("referral_user", "Name Phone");
  if (!user) {
    return res
      .status(404)
      .send({ status: false, msg: "User not found", data: [] });
  }
  return res.status(200).send(responseCb(true, "success", user));
});

exports.editUserCommission = catchAsync(async (req, res, next) => {
  const userId = req.params.id;
  const user = await User.findById(userId);
  const { com1, com2, com3, ref } = req.body;
  user.commissionRangeludo = com1 || 0;
  user.commissionRange2 = com2 || 0;
  user.commissionRange3 = com3 || 0;
  user.referralCommission = ref || 0;
  await user.save();
  return res.status(200).send(responseCb(true, "success", user));
});

// edit user profile
exports.editUserProfile = catchAsync(async (req, res, next) => {
  var username = "rzp_test_qKESyo51W8yuCg";
  var password = "Y6knlH9aHttA7ieZ0Xa1bIj2";
  //   const addActivity1 = new activity({
  //       User_id: req.user._id,
  //       Req_type: "withdrawal",
  //       txn_msg: "user edit by self : " + req.user._id + ", new details: " + JSON.stringify(req.body),
  //       actionBy: req.user._id,
  //       ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
  //       createdAt: todayDate(),
  //   });

  //   await addActivity1.save();

  if (req.body.referral) {
    const Exist = await User.find({ referral_code: req.body.referral });
    if (Exist.length === 1 && req.user.referral_code !== req.body.referral) {
      await User.findByIdAndUpdate(req.user._id, req.body, { new: true });
      return res
        .status(200)
        .send(responseCb(true, "Referral submitted successfully"));
    } else if (
      Exist.length === 1 &&
      req.user.referral_code === req.body.referral
    ) {
      return res
        .status(400)
        .send(
          responseCb(false, "You cannot apply your own referral code", null),
        );
    } else {
      return res.status(400).send(responseCb(false, "Invalid referral Code"));
    }
  } else if (req.body.bankDetails) {
    const user = await User.findByIdAndUpdate(req.user._id, req.body, {
      new: true,
    }).select(
      "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -tokens -Permissions",
    );

    if (req.body.type === "banktransfer") {
      //   if (!validateEmail(req.user.Email)) {
      //       return res.status(400).send(responseCb(false, "Please update your email"));
      //   }

      //   if (req?.user?.holder_name?.length < 3) {
      //       return res.status(400).send(responseCb(false, "Invalid Name"));
      //   }

      const data = JSON.stringify({
        name: user.holder_name,
        email: user.Email,
        contact: req.user.Phone,
        type: "customer",
        reference_id: req.user._id,
      });

      const config = {
        method: "post",
        maxBodyLength: Infinity,
        url: "https://api.razorpay.com/v1/contacts",
        auth: { username: username, password: password },
        headers: { "content-type": "application/json" },
        data: data,
      };

      try {
        const response = await axios.request(config);
        const data1 = JSON.stringify({
          contact_id: response.data.id,
          account_type: "bank_account",
          bank_account: {
            name: user.holder_name,
            ifsc: user.ifsc_code,
            account_number: user.account_number,
          },
        });

        const config1 = {
          method: "post",
          maxBodyLength: Infinity,
          url: "https://api.razorpay.com/v1/fund_accounts",
          auth: { username: username, password: password },
          headers: { "content-type": "application/json" },
          data: data1,
        };

        const response1 = await axios.request(config1);
        const user1 = await User.findByIdAndUpdate(
          req.user._id,
          {
            rzp_fund_acc: response1.data.id,
            rzp_contact: response1.data.contact_id,
          },
          { new: true },
        ).select(
          "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
        );
        // for (const [useritem, socketId] of liveUsers.entries()) {
        //     if (useritem === user._id.toString()) {
        //         socketId && io.to(`${socketId}`).emit("setProfile", user1);
        //     }
        // }
        return res
          .status(200)
          .send(responseCb(true, "Details updated successfully", null));
      } catch (error) {
        return res
          .status(200)
          .send(
            responseCb(
              false,
              error.response?.data?.error?.description,
              error.response?.data,
            ),
          );
      }
    } else if (req.body.type === "upitransfer" && req.body.isManualWithdraw) {
      if (!req.body.upi_id) {
        return res.status(400).send(responseCb(false, "Invalid Upi"));
      }
      const user1 = await User.findByIdAndUpdate(
        req.user._id,
        { holder_name: req.body.holder_name, upi_id: req.body.upi_id },
        { new: true },
      );
      return res
        .status(200)
        .send(responseCb(true, "Details updated successfully", null));
    } else if (req.body.type === "qrtransfer" && req.body.isManualWithdraw) {
      if (!req.body.qr_name) {
        return res.status(400).send(responseCb(false, "Invalid Name"));
      }
      if (!req.body.qr_image) {
        return res.status(400).send(responseCb(false, "Invalid QR"));
      }
      const user1 = await User.findByIdAndUpdate(
        req.user._id,
        { qr_name: req.body.qr_name, qr_image: req.body.qr_image },
        { new: true },
      );
      return res
        .status(200)
        .send(responseCb(true, "Details updated successfully", null));
    } else {
      return res
        .status(200)
        .send(responseCb(true, "Details updated successfully", user));
    }
  } else {
    if (req.body.Name) {
      var message = req.body.Name.trim();
      var cleaned = profanity.maskBadWords(message.toString());
      req.body.Name = cleaned;

      const user = await User.findOne({ Name: req.body.Name }).select(
        "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Phone -Permissions",
      );
      if (user) {
        return res.send("User name already exists!");
      } else {
        const updates = Object.keys(req.body);
        const allowupdates = [
          "Name",
          "avatar",
          "Email",
          "Referred_By",
          "referral_code",
          "referral",
        ];
        const isValidUpdate = updates.every((update) =>
          allowupdates.includes(update),
        );

        if (!isValidUpdate) {
          return res.send("Invalid Update");
        }

        const user = await User.findById(req.user._id);
        updates.forEach((update) => {
          user[update] = req.body[update];
        });

        await user.save(liveUsers);
        for (const [useritem, socketId] of liveUsers.entries()) {
          if (useritem === user._id.toString()) {
            socketId && io.to(`${socketId}`).emit("setProfile", user);
          }
        }
        return res.status(200).send(responseCb(true, "success", user));
      }
    } else {
      const updates = Object.keys(req.body);
      const allowupdates = [
        "Name",
        "avatar",
        "Email",
        "Referred_By",
        "referral_code",
        "referral",
      ];
      const isValidUpdate = updates.every((update) =>
        allowupdates.includes(update),
      );
      if (!isValidUpdate) {
        return res.status(400).send(responseCb(false, "Invalid Update", null));
      }

      const user = await User.findById(req.user._id).select(
        "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions -Phone",
      );
      updates.forEach((update) => {
        user[update] = req.body[update];
      });

      await user.save();
      return res.status(200).send(responseCb(true, "success", user));
    }
  }
});

// edit admin profile
exports.adminProfileEdit = catchAsync(async (req, res, next) => {
  const io = req.app.get("socketio");
  const user = await User.findById(req.params.id).select(
    "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
  );

  if (user) {
    var addActivity1 = new activity({
      User_id: req.params.id,
      Req_type: "withdrawal",
      txn_msg:
        "user update  by : " +
        req.user._id +
        ", new details: " +
        JSON.stringify(req.body),
      actionBy: req.user._id,
      ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
      createdAt: todayDate(),
    });
    await addActivity1.save();

    const diff = user.Wallet_balance - req.body.Wallet_balance;
    user.Name = req.body.Name;
    user.Wallet_balance = req.body.Wallet_balance;
    user.withdrawAmount = req.body.withdrawAmount;
    var currentTime = new Date();
    user.lastWitdrawl = currentTime - req.body.lastWitdrawl * 60000;
    user.totalDeposit = parseInt(user.totalDeposit) - parseInt(diff);
    await user.save();

    for (const [useritem, socketId] of liveUsers.entries()) {
      if (useritem === user._id.toString()) {
        socketId && io.to(`${socketId}`).emit("setProfile", user);
      }
    }

    res.status(200).send(user);
  } else {
    return res.send("User not found");
  }
});

// block user by admin
exports.blockUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id).select(
    "-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
  );
  if (!user["userStatus"]) {
    user["userStatus"] = "unblock";
    await user.save();
  }
  if (user.userStatus === "block") {
    user.userStatus = "unblock";
    await user.save();
    return res.send(responseCb(true, "user unblock", user));
  }

  if (req.body.userStatus === "" && req.body.reason === "") {
    return res
      .status(400)
      .send(responseCb(false, "user_status or reason missing", null));
  } else {
    user.userStatus = req.body.userStatus;
    user.action_by = req.user._id;
    user.lastmsg = req.body.reason;
    user.tokens = [];
    user.save();
    res.send(responseCb(true, "user blocked", user));
  }
});

// all admin list
exports.allAdminList = catchAsync(async (req, res, next) => {
  const admin = await User.find({ user_type: "Admin" }).select(
    "Name Phone Email verified",
  );
  res.status(200).send(responseCb("true", "success", admin));
});

exports.allReferedUser = catchAsync(async (req, res, next) => {
  const matchStage = { user_type: "User" };

  // Pagination setup
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, parseInt(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  // Search params
  const mainPhone = req.query.mainPhone
    ? String(req.query.mainPhone).trim()
    : null;
  const refPhone = req.query.refPhone
    ? String(req.query.refPhone).trim()
    : null;
  const refCode = req.query.refCode ? String(req.query.refCode).trim() : null;

  // Escape regex
  const escapeForRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const mainEsc = mainPhone ? escapeForRegex(mainPhone) : null;
  const refEsc = refPhone ? escapeForRegex(refPhone) : null;
  const refCodeEsc = refCode ? escapeForRegex(refCode) : null;

  // Base pipeline
  const basePipeline = [
    { $match: matchStage },

    {
      $project: {
        Name: 1,
        Phone: 1,
        createdAt: 1,
        updatedAt: 1,
        referral_code: 1,
      },
    },

    {
      $lookup: {
        from: "users",
        let: { refcode: "$referral_code" },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $ne: ["$referral", null] },
                  { $eq: ["$referral", "$$refcode"] },
                ],
              },
            },
          },
          {
            $project: {
              Name: 1,
              Phone: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          },
        ],
        as: "referral_user",
      },
    },

    {
      $match: {
        $expr: { $gt: [{ $size: "$referral_user" }, 0] },
      },
    },
  ];

  // Search conditions
  const searchMatches = [];

  // ✅ main user phone
  if (mainEsc) {
    searchMatches.push({
      $expr: {
        $regexMatch: {
          input: { $toString: "$Phone" },
          regex: mainEsc,
          options: "i",
        },
      },
    });
  }

  // ✅ referral user phone
  if (refEsc) {
    searchMatches.push({
      $expr: {
        $gt: [
          {
            $size: {
              $filter: {
                input: "$referral_user",
                as: "r",
                cond: {
                  $regexMatch: {
                    input: { $toString: "$$r.Phone" },
                    regex: refEsc,
                    options: "i",
                  },
                },
              },
            },
          },
          0,
        ],
      },
    });
  }

  // ✅ NEW: referral_code search
  if (refCodeEsc) {
    searchMatches.push({
      $expr: {
        $regexMatch: {
          input: { $toString: "$referral_code" },
          regex: refCodeEsc,
          options: "i",
        },
      },
    });
  }

  // ✅ Apply search
  if (searchMatches.length === 1) {
    basePipeline.push({ $match: searchMatches[0] });
  } else if (searchMatches.length > 1) {
    basePipeline.push({ $match: { $or: searchMatches } });
  }

  // Final projection
  basePipeline.push({ $project: { referral_code: 0 } });

  // Total count
  const totalPipeline = [...basePipeline, { $count: "total" }];
  const totalResult = await User.aggregate(totalPipeline).allowDiskUse(true);
  const total = totalResult[0]?.total || 0;

  // Pagination
  const paginatedPipeline = [
    ...basePipeline.slice(0, -1),
    { $sort: { updatedAt: -1 } },
    { $skip: skip },
    { $limit: limit },
    { $project: { referral_code: 0 } },
  ];

  const users = await User.aggregate(paginatedPipeline).allowDiskUse(true);

  return res.status(200).send(
    responseCb(true, "success", {
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      count: users.length,
      data: users,
    }),
  );
});

// user refer count
exports.userReferCount = catchAsync(async (req, res, next) => {
  const data = await User.find({ referral: req.params.id }).countDocuments();
  res.send(responseCb("true", "success", data));
});

//view all user with react paginate

exports.getAllUserList = catchAsync(async (req, res) => {
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = (parseInt(req.query.page) || 1) - 1;
  const searchq = req.query._q || "";
  const searchbystatus = req.query._status || "";
  let query = {};

  // Build Query Based on status
  if (searchbystatus === "negative_wallet") {
    query.Wallet_balance = { $lt: 0 };
  } else if (searchbystatus === "negative_hold") {
    query.hold_balance = { $lt: 0 };
  } else if (searchbystatus === "block") {
    query.user_type = "block";
  } else if (searchbystatus === "hold_balance") {
    query.hold_balance = { $gt: 0 };
  } else if (searchbystatus === "mismatch") {
    query = {
      $expr: {
        $ne: [
          {
            $subtract: [
              "$Wallet_balance",
              {
                $subtract: [
                  {
                    $add: [
                      "$wonAmount",
                      "$loseAmount",
                      "$totalDeposit",
                      "$referral_earning",
                      "$totalBonus",
                    ],
                  },
                  {
                    $add: [
                      "$totalWithdrawl",
                      "$referral_wallet",
                      "$withdraw_holdbalance",
                      "$hold_balance",
                      "$totalPenalty",
                    ],
                  },
                ],
              },
            ],
          },
          0,
        ],
      },
    };
  }

  if (searchq) {
    const stringFields = Object.keys(User.schema.paths).filter((key) => {
      const field = User.schema.paths[key];
      return (
        field instanceof mongoose.Schema.Types.String ||
        field.instance === "String"
      );
    });
    query.$or = stringFields.map((key) => ({
      [key]: { $regex: searchq, $options: "i" },
    }));
  }

  const total = await User.countDocuments(query);
  const totalPages =
    Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

  let admin = await User.find(query)
    .where("user_type")
    .ne("Admin")
    .populate("action_by", "Name Phone user_type")
    .select(
      "Name Phone Wallet_balance hold_balance lastmsg verified user_type Referred_By wonAmount loseAmount totalDeposit referral_earning totalBonus totalWithdrawl referral_wallet withdraw_holdbalance totalPenalty referral userStatus",
    )
    .sort({ updatedAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * page);

  return res.status(200).send(
    responseCb({
      status: true,
      totalPages: totalPages,
      currentPage: page + 1,
      totalEntries: total,
      data: admin,
    }),
  );
});

//view button in Admin Panel getting data of specific user...

exports.getUserById = catchAsync(async (req, res) => {
  const addActivity = new activity({
    User_id: req.params.id,
    Req_type: "fraud",
    txn_msg: `${req.user._id} - ${req.user.Name} check profile.`,
    actionBy: "63998a90bb964a22ec8b0e11",
  });
  await addActivity.save();

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const query = { User_id: req.params.id, createdAt: { $gte: thirtyDaysAgo } };
  const user30DayData = await User_t_data.find(query)
    .sort({ createdAt: -1 })
    .exec();

  const user = await User.findById(req.params.id)
    .select(
      "-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens ",
    )
    .populate("action_by", "Name Phone user_type")
    .populate("referral_user", "Name Phone");

  const data = {
    ...user._doc,
    user30DayData: user30DayData,
  };

  res.status(200).send(responseCb(true, "success", data));
});

//Get All Penatlty list in Dashboard.....
// exports.getUserAllPenalty = catchAsync(async (req, res) => {
//   const searchq = req.query._q;
//   const PAGE_SIZE = req.query._limit;
//   let page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
//     let query = {};
//     if (searchq) {
//       const stringFields = Object.keys(User.schema.paths).filter(key => {
//           const field = User.schema.paths[key];
//           return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
//       });
//       query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
//   }

//     const total = await User.countDocuments(query);
//     const data = await User.find(query)
//     .where("user_type")
//     .ne("Admin")
//     .limit(PAGE_SIZE)
//     .skip(PAGE_SIZE * page)
//     .select('Name Phone Email Wallet_balance verified ');
//     const totalPages =  Math.ceil(total / PAGE_SIZE) > 0 ?  Math.ceil(total / PAGE_SIZE) : 0
//     res.status(200).send({ count : totalPages, data })

// });

//create User Bonus By (Admin , Agent)
exports.createBonusByAdmin = catchAsync(async (req, res) => {
  const userId = req.params.id;
  const bonusAmount = req.body.bonus;

  // Update user's wallet balance and total bonus
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $inc: {
        Wallet_balance: bonusAmount,
        totalBonus: bonusAmount,
      },
    },
    { new: true },
  ).select(
    "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
  );

  // Add activity log
  const addActivity = new activity({
    User_id: userId,
    Req_type: "bonus",
    amount: req.body.bonus,
    txn_msg: req.body.reason,
    actionBy: req.user._id,
    ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
    createdAt: todayDate(),
  });
  await addActivity.save();

  // Create transaction record
  const txn = new Transaction({
    amount: bonusAmount,
    txn_msg: req.body.reason,
    User_id: userId,
    Req_type: "bonus",
    action_by: req.user._id,
    closing_balance: user.Wallet_balance,
    status: "Bonus by Admin",
  });
  await txn.save();

  // Update global transaction data
  let globalData = await Global_t_data.findOneAndUpdate(
    { createdAt: { $gte: todayDate() } },
    { $inc: { totalbonus: 1, totalbonusAmount: bonusAmount } },
    { upsert: true, new: true },
  );
  await globalData.save();

  // Update user transaction data
  let user_t_data = await User_t_data.findOneAndUpdate(
    { User_id: userId, createdAt: { $gte: todayDate() } },
    { $inc: { totalbonus: 1, totalbonusAmount: bonusAmount } },
    { upsert: true, new: true },
  );
  await user_t_data.save();

  // Return updated user data
  res
    .status(200)
    .send({ status: true, msg: "updated sucessfully", data: user });
});

//Dashboard Bonus List By User
exports.getBonusListByUser = catchAsync(async (req, res) => {
  const data = await Transaction.find({
    $and: [
      {
        User_id: req.params.id,
        Req_type: "bonus",
      },
    ],
  })
    .populate({
      path: "User_id",
      select: "Name Phone",
      model: "User",
    })
    .populate({
      path: "action_by",
      select: "Name",
      model: "User",
    })
    .select("closing_balance txn_msg amount updatedAt")
    .sort({ createdAt: -1 });

  res.status(200).send({ status: true, msg: "success", data });
});

//create Penalty By Admin
exports.createPenaltyByAdmin = catchAsync(async (req, res) => {
  const data = await User.findById(req.params.id).select(
    "-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
  );

  if (!data) {
    return res.status(404).send({ message: "User not found" });
  }

  const penaltyAmount = req.body.penalty;

  if (penaltyAmount > data.Wallet_balance) {
    return res
      .status(400)
      .send({ message: "Penalty amount exceeds user balance" });
  }

  // Deduct penalty amount from user's wallet balance
  data.Wallet_balance -= penaltyAmount;
  data.withdrawAmount -= penaltyAmount;
  data.totalPenalty += penaltyAmount;
  if (data.withdrawAmount < 0) {
    data.withdrawAmount = 0;
  }

  // Create a new transaction
  const txn = new Transaction({
    amount: penaltyAmount,
    txn_msg: req.body.reason,
    User_id: req.params.id,
    Req_type: "penalty",
    action_by: req.user._id,
    closing_balance: data.Wallet_balance,
    status: "Penalty by Admin",
  });
  await txn.save();

  // Add activity log
  const addActivity = new activity({
    User_id: req.params.id,
    Req_type: "penalty",
    amount: req.body.penalty,
    txn_msg: req.body.reason,
    actionBy: req.user._id,
    ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
    createdAt: todayDate(),
  });
  await addActivity.save();

  // Save updated user data
  await data.save();

  // Update global data
  const today = todayDate();
  let globalData = await Global_t_data.findOneAndUpdate(
    { createdAt: { $gte: today } },
    { $inc: { totalpenelty: 1, totalpeneltyAmount: penaltyAmount } },
    { upsert: true },
  );
  await globalData.save();

  // Update user transaction data
  let user_t_data = await User_t_data.findOneAndUpdate(
    { User_id: req.params.id, createdAt: { $gte: today } },
    { $inc: { totalpenelty: 1, totalpeneltyAmount: penaltyAmount } },
    { upsert: true },
  );
  await user_t_data.save();
  res.status(200).send({ status: true, msg: "success", data });
});

//Dashboard Penalty List By User
exports.getPenaltyListByAdmin = catchAsync(async (req, res) => {
  const data = await Transaction.find({
    $and: [
      {
        User_id: req.params.id,
        Req_type: "penalty",
      },
    ],
  })
    .populate({
      path: "User_id",
      select: "Name Phone",
      model: "User",
    })
    .populate({
      path: "action_by",
      select: "Name",
      model: "User",
    })
    .select("closing_balance txn_msg amount updatedAt")
    .sort({ createdAt: -1 });

  res.status(200).send({ status: true, msg: "success", data });
});

//Update Specific User By Admin

exports.updateUserByAdmin = catchAsync(async (req, res) => {
  const io = req.app.get("socketio");

  const user = await User.findById(req.params.id).select(
    "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
  );

  if (!user) {
    return res.status(404).send("User not found");
  }

  const addActivity1 = new activity({
    User_id: req.params.id,
    Req_type: "withdrawal",
    txn_msg: `User update by: ${req.user._id}, new details: ${JSON.stringify(req.body)}`,
    actionBy: req.user._id,
    ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
    createdAt: todayDate(), // Assuming this function returns the current date
  });
  await addActivity1.save();

  const diff = user.Wallet_balance - req.body.Wallet_balance;
  user.Name = req.body.Name;
  user.Email = req.body.Email;
  user.Wallet_balance = req.body.Wallet_balance;
  user.withdrawAmount = req.body.withdrawAmount;
  user.lastWitdrawl = new Date() - req.body.lastWitdrawl * 60000;
  user.totalDeposit -= diff;
  await user.save();

  // Emit updated user profile to live users
  for (const [userId, socketId] of liveUsers.entries()) {
    if (userId === user._id.toString()) {
      if (socketId) {
        io.to(socketId).emit("setProfile", user);
      }
    }
  }

  res.status(200).send(responseCb(true, "Sucessfully Updated", user)); // I assume `count = user.letngh` was intended as `length` but it's unclear
});

// Admin Comission Overview Data
exports.getComissionOverview = catchAsync(async (req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const piplineAll = await Global_t_data.aggregate([
    {
      $group: {
        _id: null,
        totalgames: { $sum: "$totalgames" },
        games_success: { $sum: "$games_success" },
        games_cancel: { $sum: "$games_cancel" },
        games_total_amount: { $sum: "$games_total_amount" },
        admin_commision: { $sum: "$admin_commision" },
        refer_commision: { $sum: "$refer_commision" },
        totalUser: { $sum: "$totalUser" },
        referralreedem: { $sum: "$referralreedem" },
        totaldeposit: { $sum: "$totaldeposit" },
        totaldepositamount: { $sum: "$totaldepositamount" },
        totalEmergWithdraw: { $sum: "$totalEmergWithdraw" },
        totalEmergamount: { $sum: "$totalEmergamount" },
        totalwithdraw: { $sum: "$totalwithdraw" },
        totalwithdrawamount: { $sum: "$totalwithdrawamount" },
        totalbonus: { $sum: "$totalbonus" },
        totalbonusAmount: { $sum: "$totalbonusAmount" },
        totalpenelty: { $sum: "$totalpenelty" },
        totalpeneltyAmount: { $sum: "$totalpeneltyAmount" },
        settledAmount: { $sum: "$settledAmount" },
        pending_games: { $sum: "$pending_games" },
      },
    },
  ]);

  const pipelineToday = await Global_t_data.aggregate([
    {
      $match: {
        $or: [{ createdAt: { $gte: todayStart } }],
      },
    },
    {
      $group: {
        _id: null,
        totalgames: { $sum: "$totalgames" },
        games_success: { $sum: "$games_success" },
        games_cancel: { $sum: "$games_cancel" },
        games_total_amount: { $sum: "$games_total_amount" },
        admin_commision: { $sum: "$admin_commision" },
        refer_commision: { $sum: "$refer_commision" },
        referralreedem: { $sum: "$referralreedem" },
        totaldeposit: { $sum: "$totaldeposit" },
        totaldepositamount: { $sum: "$totaldepositamount" },
        totalEmergWithdraw: { $sum: "$totalEmergWithdraw" },
        totalEmergamount: { $sum: "$totalEmergamount" },
        totalwithdraw: { $sum: "$totalwithdraw" },
        totalwithdrawamount: { $sum: "$totalwithdrawamount" },
        totalbonus: { $sum: "$totalbonus" },
        totalbonusAmount: { $sum: "$totalbonusAmount" },
        totalpenelty: { $sum: "$totalpenelty" },
        totalpeneltyAmount: { $sum: "$totalpeneltyAmount" },
        settledAmount: { $sum: "$settledAmount" },
        pending_games: { $sum: "$pending_games" },
      },
    },
  ]);

  let thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const query = { createdAt: { $gte: thirtyDaysAgo } };
  let globalData = await Global_t_data.find(query).sort({ createdAt: -1 });

  // res.status(200).send(globalData);
  res.status(200).send({
    commThirtyDaysData: globalData,
    commAllData: piplineAll,
    commTodayData: pipelineToday,
  });
});

//Admin User Overview
exports.userOverview = catchAsync(async (req, res) => {
  const currentDate = new Date();
  const twentyDaysAgo = new Date(currentDate);
  twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20); // Calculate 20 days ago

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const pipelineAll = [
    // Lookup stage to fetch data from the related schema
    {
      $lookup: {
        from: "games", // Replace "otherSchema" with the name of your other schema
        localField: "_id", // Field in User schema to match
        foreignField: "Created_by", // Field in other schema to match
        as: "games", // Output array field name
      },
    },

    // Group stage to calculate aggregate values
    {
      $group: {
        _id: null,
        totalAdmin: {
          $sum: {
            $cond: { if: { $eq: ["$user_type", "Admin"] }, then: 1, else: 0 },
          },
        },
        totalUser: {
          $sum: {
            $cond: { if: { $eq: ["$user_type", "User"] }, then: 1, else: 0 },
          },
        },
        totalAgent: {
          $sum: {
            $cond: { if: { $eq: ["$user_type", "Agent"] }, then: 1, else: 0 },
          },
        },
        activeUser: {
          $sum: {
            $cond: {
              if: { $gte: ["$games.updatedAt", twentyDaysAgo] },
              then: 1,
              else: 0,
            },
          },
        },
        inactiveUser: {
          $sum: {
            $cond: {
              if: { $lt: ["$games.updatedAt", twentyDaysAgo] },
              then: 1,
              else: 0,
            },
          },
        },
        blockedUser: {
          $sum: {
            $cond: { if: { $eq: ["$userStatus", "block"] }, then: 1, else: 0 },
          },
        },
      },
    },
  ];
  const pipelineToday = [
    // Lookup stage to fetch data from the related schema
    {
      $lookup: {
        from: "games", // Replace "otherSchema" with the name of your other schema
        localField: "_id", // Field in User schema to match
        foreignField: "Created_by", // Field in other schema to match
        as: "games", // Output array field name
      },
    },
    // Match stage to filter documents created or updated today
    {
      $match: {
        $or: [{ createdAt: { $gte: todayStart } }],
      },
    },
    // Group stage to calculate aggregate values for documents created or updated today
    {
      $group: {
        _id: null,
        totalAdmin: {
          $sum: {
            $cond: { if: { $eq: ["$user_type", "Admin"] }, then: 1, else: 0 },
          },
        },
        totalUser: {
          $sum: {
            $cond: { if: { $eq: ["$user_type", "User"] }, then: 1, else: 0 },
          },
        },
        totalAgent: {
          $sum: {
            $cond: { if: { $eq: ["$user_type", "Agent"] }, then: 1, else: 0 },
          },
        },
        activeUser: {
          $sum: {
            $cond: {
              if: { $gte: ["$games.updatedAt", twentyDaysAgo] },
              then: 1,
              else: 0,
            },
          },
        },
        inactiveUser: {
          $sum: {
            $cond: {
              if: { $lt: ["$games.updatedAt", twentyDaysAgo] },
              then: 1,
              else: 0,
            },
          },
        },
        blockedUser: {
          $sum: {
            $cond: { if: { $eq: ["$userStatus", "block"] }, then: 1, else: 0 },
          },
        },
      },
    },
  ];

  const [userResultAll, userResultToday] = await Promise.all([
    User.aggregate(pipelineAll),
    User.aggregate(pipelineToday),
  ]);

  res.status(200).send({
    userResultAll,
    userResultToday,
  });
});

//User Deposite History
exports.userDepositHistoryByID = catchAsync(async (req, res) => {
  const id = req.params.id;
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = parseInt(req.query.page) || 0;

  let query = {
    User_id: id,
    Req_type: "deposit",
    Withdraw_type: { $ne: "transfer" },
    payment_gatway: { $ne: "MANNUAL" },
  };

  const total = await Transaction.countDocuments(query);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const data = await Transaction.find(query)
    .populate("User_id", "Name ")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1));

  res.send({
    totalPages,
    currentPage: page, // Adding 1 to convert from zero-based to one-based index
    data: data,
    status: true,
    msg: "success",
  });
});

//User Deposite History
exports.userDepositHistoryMannualByID = catchAsync(async (req, res) => {
  const id = req.params.id;
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = parseInt(req.query.page) || 0;

  //   let query = {
  //     User_id: id,
  //     Req_type: "deposit",
  //     payment_gatway: { $eq: "BUSTTO" }
  // }

  let query = {
    User_id: id,
    Req_type: "deposit",
    payment_gatway: { $in: ["BUSTTO", "MANNUAL"] },
  };

  const total = await Transaction.countDocuments(query);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const data = await Transaction.find(query)
    .populate("User_id", "Name Phone")
    .populate("action_by", "Name user_type")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1));

  res.send({
    totalPages,
    currentPage: page, // Adding 1 to convert from zero-based to one-based index
    data: data,
    status: true,
    msg: "success",
  });
});

//User withdraw History
exports.userWithdrawHistoryById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = parseInt(req.query.page) || 0;

  let query = {
    $and: [
      {
        User_id: id,
        Req_type: "withdraw",
        payment_gatway: { $in: ["MANNUAL", "MYPAY"] },
        status: { $ne: "processed" },
      },
    ],
  };

  const total = await Transaction.countDocuments(query);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const data = await Transaction.find(query)
    .populate("User_id", "Name Phone")
    .populate("action_by", "Name user_type")
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({ createdAt: -1 });

  res.send({
    totalPages,
    currentPage: page, // Adding 1 to convert from zero-based to one-based index
    data: data,
    status: true,
    msg: "success",
  });
});

//User withdraw History Mannual
exports.userWithdrawHistoryMannualById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = parseInt(req.query.page) || 0;

  let query = {
    $and: [
      {
        User_id: id,
        Req_type: "withdraw",
        payment_gatway: { $in: ["MANNUAL", "MYPAY"] },
        status: { $ne: "processed" },
      },
    ],
  };

  const total = await Transaction.countDocuments(query);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const data = await Transaction.find(query)
    .populate("User_id", "Name Phone")
    .populate("action_by", "Name user_type")
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({ createdAt: -1 });

  res.send({
    totalPages,
    currentPage: page, // Adding 1 to convert from zero-based to one-based index
    data: data,
    status: true,
    msg: "success",
  });
});

//User Referal History
exports.userReferralHistory = catchAsync(async (req, res) => {
  const data = await ReferralHis.find({ referral_code: req.params.id })
    .populate("earned_from", "Name Phone Email")
    .sort({ createdAt: -1 });
  res.status(200).send(responseCb(true, "success", data));
});

//User Wallet To Wallet Transfer
exports.userWalletTransferById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const page = parseInt(req.query.page) || 0;

  let query = {
    $and: [
      {
        User_id: id,
        Req_type: "withdraw",
        payment_gatway: { $eq: "exchange" },
        status: { $ne: "processed" },
      },
    ],
  };

  const total = await Transaction.countDocuments(query);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const data = await Transaction.find(query)
    .populate("User_id", "Name Phone")
    .populate("wallet_to", "Name Phone")
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({ createdAt: -1 });

  res.send({
    totalPages,
    currentPage: page, // Adding 1 to convert from zero-based to one-based index
    data: data,
    status: true,
    msg: "success",
  });
});

//Admin Deposite Oerview

// router.get("/count/rejected/deposit", Auth, RoleBase("Admin", "Agent"), async (req, res) => {
//   try {
//       const countDeposit = await Transaction.find({
//           $and: [
//               { Req_type: "deposit" },
//               { status: "FAILED" }
//           ]
//       }).countDocuments();
//       let total = parseInt(countDeposit);
//       res.status(200).send({ "count": total });
//       // console.log(ress);
//   } catch (e) {
//       res.status(400).send(e)
//       console.log(e);
//   }
// });

//Admin Earnings

exports.getAdminEarnings = catchAsync(async (req, res) => {
  const PAGE_SIZE = req.query._limit || 10;
  const page = req.query.page == 0 ? 0 : parseInt(req.query.page - 1);
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;

  let query = {};
  if (searchq) {
    const stringFields = Object.keys(adminEarnings.schema.paths).filter(
      (key) => {
        const field = adminEarnings.schema.paths[key];
        return (
          field instanceof mongoose.Schema.Types.String ||
          field.instance === "String"
        );
      },
    );
    query.$or = stringFields.map((key) => ({
      [key]: { $regex: searchq, $options: "i" },
    }));
  }

  if (req.query.FROM_DATE && req.query.TO_DATE) {
    query.createdAt = { $gte: new Date(FROM_DATE), $lt: new Date(TO_DATE) };
  }
  const total = await adminEarnings.countDocuments(query);
  const data = await adminEarnings
    .find(query)
    .sort({ updatedAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * page);

  const totalPages =
    Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

  return res.status(200).send({
    status: true,
    msg: "success",
    currentPage: page + 1,
    totalPages,
    data,
  });
});

// router.get("/count/new/deposit", Auth, RoleBase("Admin", "Agent"), async (req, res) => {
//   try {
//       const countDeposit = await Transaction.find({
//           $and: [
//               { Req_type: "deposit" },
//               { status: "Pending" }
//           ]
//       }).countDocuments();
//       let total = parseInt(countDeposit);
//       res.status(200).send({ "count": total });
//       // console.log(ress);
//   } catch (e) {
//       res.status(400).send(e)
//       console.log(e);
//   }
// });

// redeem referal by user
exports.referalReedemUser = catchAsync(async (req, res) => {
  if (req.user) {
    const amount = parseFloat(req.body.amount);
    const userData = await User.findById(req.user.id).select(
      "-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions",
    );
    let userId = userData._id;

    const txn = new Transaction();
    if (amount <= userData.referral_wallet) {
      userData.Wallet_balance += amount;
      userData.withdrawAmount += amount;
      userData.referral_wallet -= amount;

      txn.amount = amount;
      txn.User_id = userData._id;
      txn.Req_type = "deposit";
      txn.Withdraw_type = "referral";
      txn.payment_gatway = "referral_wallet";
      txn.status = "paid";
      txn.txn_msg = "Referral wallet Reedem Succesfully";
      txn.closing_balance = userData.Wallet_balance;

      await Promise.all([txn.save(), userData.save()]);

      let globalTempData = await GlobalTempForRefReedem(amount);
      await userTempForRefReedem(userData, globalTempData, amount);

      const io = req.app.get("socketio");
      for (const [user, socketId] of liveUsers.entries()) {
        if (user.toString() === userId.toString()) {
          socketId && io.to(`${socketId}`).emit("setProfile", userData);
        }
      }
      return res.send(responseCb(true, "success", null));
    } else {
      return res.send(responseCb(false, "Invalid Amount", null));
    }
  } else {
    return res.send(responseCb(false, "User not authenticated", null));
  }
});

exports.getUserBalance = catchAsync(async (req, res) => {
  const userId = req.user.id;
  console.log(userId);
  const data = await User.findById(userId).select(
    "Wallet_balance referral_earning",
  );
  res.status(200).send(responseCb(true, "success", data));
});

// exports.applyRefer = catchAsync(async(req,res) =>{
//     const user = await User.findById(req.body.id);
// //     if(!user){
// //      return res.status(404).json({
// //   status: false,
// //   msg: 'user not found',
// //   data: null
// // });

// //     }

//     user.referral = req.body.referral;
//     res.status(200).json(responseCb(true,'success',user))
// })

// exports.applyRefer = catchAsync(async(req,res) =>{
// const user = await User.findById(req.body.id);
// //     if(!user){
// //      return res.status(404).json({
// //   status: false,
// //   msg: 'user not found',
// //   data: null
// // });

// //     }

//     user.referral = req.body.referral;
//     res.status(200).json(responseCb(true,'success',user))

// })

async function GlobalTempForRefReedem(amount) {
  let globalData = await Global_t_data.findOne({
    createdAt: { $gte: todayDate() },
  });

  if (globalData) {
    globalData.referralreedem += amount;
    await globalData.save();
    return globalData;
  } else {
    const globalData1 = new Global_t_data({
      referralreedem: amount,
    });
    await globalData1.save();
    return globalData1;
  }
}

async function userTempForRefReedem(user, globalData, amount) {
  let user_t_data = await User_t_data.findOne({
    User_id: user?._id,
    createdAt: { $gte: todayDate() },
  });

  if (user_t_data) {
    user_t_data.referralreedem += amount;

    await user_t_data.save();
  } else {
    const userData1 = new User_t_data({
      User_id: user?._id,
      global_t_data_id: globalData._id,
      referralreedem: amount,
    });
    await userData1.save();
  }
}

exports.adminEarn = catchAsync(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const data = await adminEarnings.aggregate([
    {
      $group: {
        _id: null,
        totalEarning: { $sum: "$Ammount" },
        todayEarning: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gte: ["$createdAt", startOfToday] },
                  { $lt: ["$createdAt", endOfToday] },
                ],
              },
              "$Ammount",
              0,
            ],
          },
        },
      },
    },
  ]);

  if (data.length > 0) {
    return res.send({
      status: true,
      msg: "success",
      totalEarning: data[0].totalEarning,
      todayEarning: data[0].todayEarning,
    });
  } else {
    return res.send({
      status: true,
      msg: "success",
      totalEarning: 0,
      todayEarning: 0,
    });
  }
});

exports.agentAdminList = catchAsync(async (req, res) => {
  const user = await User.find({
    $or: [{ user_type: "Admin" }, { user_type: "Agent" }],
  }).select("Name _id");
  res.json({ status: true, msg: "sucess", data: user });
});

exports.deleteAccountDetails = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  user.upi_id = "";
  user.holder_name = "";
  user.ifsc_code = "";
  user.isBankEdit = true;
  user.account_number = null;
  await user.save();
  res.json({ status: true, msg: "sucess", data: user });
});
