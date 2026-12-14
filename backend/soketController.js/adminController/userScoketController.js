const moment = require('moment');
const User = require('./../../schema/user');
const activity = require('./../../schema/activity');
const Temp = require('./../../schema/temp/temp');
const Global_t_data = require('./../../schema/transaction/globalTempData');
const games = require('./../../schema/games');
const runningGame = require('./../../schema/runningGame');
const User_t_data = require('./../../schema/transaction/userTempData');
const Transaction = require('./../../schema/transaction/transaction');
const aadharcard = require('./../../schema/kyc/aadhar');
const referralHis = require('./../../schema/referral');
const adminEaring = require('./../../schema/adminEarnings');
const settings = require('./../../schema/settings');
const axios = require('axios');
const profanity = require('profanity-hindi');
const { todayDate, validateEmail, responseCb } = require('./../../utils/commonService');
const { liveUsers } = require('../../socketServer');
const panCard = require('./../../schema/kyc/panCard');
const mongoose = require('mongoose');
const gameType = require('../../schema/gameType')
const { encryptData } = require("../../utils/crypto"); 




// all admin list
exports.allAdminList = async (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('allAdminList') > 0) {
    return;
  }
  try {
    socket.on('adminList', async (id) => {
      const socketId = liveUsers.get(id);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }
      const admins = await User.find({ user_type: 'Admin' }).select('Name Phone Email verified');
      io.to(socketId).emit("setAdminList", responseCb(true, "success", admins));
      return
    });
  } catch (error) {
    console.error('Error fetching admin list:', error);
    socket.emit('adminListError', { status: false, message: 'Error fetching admin list' });
    return;
  }
};


//All User List
exports.allUserList = async (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('allUserList') > 0) {
    return;
  }

  socket.on('allUserList', async ({ adminId, _limit, page,searchValue ,_q }) => {
    const searchq = _q || '';
    const PAGE_SIZE = parseInt(_limit, 10) || 10;
    const socketId = liveUsers.get(adminId);
    const role = auth.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setallUserList', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    let matchConditions = {
      user_type: "User"
    };
    if (searchValue) {
      if (searchValue === "mismatchValue") {
        matchConditions.mismatchValue = { $gt: 0 };
      } else if (searchValue === "hold_balance"){
        matchConditions.hold_balance = { $gt: 0 };
      }
      else {
        // If searchValue is not a number, search in string fields
        matchConditions.$or = [
          { userStatus: searchValue },
          { verified: searchValue },
          { Name: { $regex: searchValue, $options: 'i' } }
        ];
       
      }
    } else if (searchq) {
      const searchNumber = Number(searchq);
      matchConditions.$or = [
        { Name: { $regex: searchq, $options: 'i' } },
        { Phone: isNaN(searchNumber) ? 0 : searchq }
      ];
    }
    try {
      const start = Date.now();

      const [data, total] = await Promise.all([
        User.find(matchConditions)
          .where('user_type').ne('Admin')
          .populate('action_by', 'Name Phone user_type')
          .select('updatedAt Name Phone Wallet_balance hold_balance lastmsg verified user_type Referred_By wonAmount loseAmount totalDeposit referral_earning totalBonus totalWithdrawl referral_wallet withdraw_holdbalance totalPenalty referral userStatus isLudoKing mismatchValue games misc_amount viewSite')
          .sort({ updatedAt: -1 })
          .skip(PAGE_SIZE * (page - 1))
          .limit(PAGE_SIZE)
          .lean(),
        User.countDocuments(matchConditions)
      ]);

      const end = Date.now();

      const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

      io.to(socketId).emit('setallUserList', {
        status: true,
        msg: "success",
        totalPages: totalPages,
        currentPage: page,
        totalEntries: total,
        data: data,
      });
    } catch (error) {
      console.error('Error fetching all Users list:', error);
      socket.to(socketId).emit('allUserListError', { message: 'Error fetching all Users list' });
    }
  });
};


// exports.allUserList = async (socket, io, liveUsers, auth) => {
//   if (socket.listenerCount('allUserList') > 0) {
//     return;
//   }

//   socket.on('allUserList', async ({ adminId, _limit, page, searchValue, _q }) => {
//     const searchq = _q || '';
//     const PAGE_SIZE = parseInt(_limit, 10) || 10;
//     const socketId = liveUsers.get(adminId);
//     const role = auth.get(adminId);

//     if (role !== 'Admin' && role !== 'Agent') {
//       socket.to(socketId).emit('setallUserList', { status: false, msg: "Unauthorized", data: null });
//       return;
//     }

//     let matchConditions = { user_type: "User" };
//     if (searchValue) {
//       if (searchValue === "mismatchValue") {
//         matchConditions.mismatchValue = { $gt: 0 };
//       } else if (searchValue === "hold_balance") {
//         matchConditions.hold_balance = { $gt: 0 };
//       } else {
//         matchConditions.$or = [
//           { userStatus: searchValue },
//           { verified: searchValue },
//           { Name: { $regex: searchValue, $options: 'i' } }
//         ];
//       }
//     } else if (searchq) {
//       const searchNumber = Number(searchq);
//       matchConditions.$or = [
//         { Name: { $regex: searchq, $options: 'i' } },
//         { Phone: isNaN(searchNumber) ? 0 : searchq }
//       ];
//     }

//     try {
//       const start = Date.now();

//       const [data, total] = await Promise.all([
//         User.find(matchConditions)
//           .where('user_type').ne('Admin')
//           .populate('action_by', 'Name Phone user_type')
//           .select('updatedAt Name Phone Wallet_balance hold_balance lastmsg verified user_type Referred_By wonAmount loseAmount totalDeposit referral_earning totalBonus totalWithdrawl referral_wallet withdraw_holdbalance totalPenalty referral userStatus isLudoKing mismatchValue games misc_amount')
//           .sort({ updatedAt: -1 })
//           .skip(PAGE_SIZE * (page - 1))
//           .limit(PAGE_SIZE)
//           .lean(),
//         User.countDocuments(matchConditions)
//       ]);
// // console.log(SECRET_KEY,"SECRET_KEY")
//     const encryptedData =  encryptData(data);

//       io.to(socketId).emit('setallUserList', {
//         status: true,
//         msg: "success",
//         totalPages: Math.ceil(total / PAGE_SIZE) || 0,
//         currentPage: page,
//         totalEntries: total,
//         data: encryptedData, // 🔹 Send Encrypted Data
//       });
//     } catch (error) {
//       console.error('Error fetching all Users list:', error);
//       socket.to(socketId).emit('allUserListError', { message: 'Error fetching all Users list' });
//     }
//   });
// };

//All Kyc List...
exports.allKycList = async (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('allKycList') > 0) {
    return;
  }
  socket.on('allKycList', async ({ adminId, _limit, page, _q, status }) => {
      try {
      const PAGE_SIZE = parseInt(_limit) || 10;
      const searchq = _q || '';
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }
     
      let query = {};
      if (status) {
        query.verified = status; // If status is provided, update the query
      }

      

      let data = await aadharcard.find(query)
        .populate('User', 'user_type Name Phone holder_name Email').populate("action_by", "Name user_type")
        .sort({ createdAt: -1 })
        .lean(); // Using lean queries for better performance

     if (searchq) {
          const searchRegex = new RegExp(searchq, 'i');
          data = data.filter(item => {
              return (item.User.Name.match(searchRegex) || item.User.Phone.toString().includes(searchq));
          });
      }
      // Re-calculate pagination after filtering
      const total = data.length;
      const totalPages = Math.ceil(total / PAGE_SIZE);
      const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

      // Emit the fetched KYC data and pagination data to the client
      io.to(socketId).emit('setallKycList', {
        status: true,
        msg: "success",
        totalPages: totalPages,
        currentPage: page,
        totalEntries: total,
        data: paginatedData,
      });
      return;
    } catch (error) {
      console.error('Error fetching all Kyc list:', error);
      socket.emit('setallKycList', { status: false, message: 'Error fetching all Kyc list' });
    }
    });
}

//All Agent List..
exports.allAgentList = async (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('allAgentList') > 0) {
    return;
  }
  try {
    socket.on('allAgentList', async ({ adminId, _limit, page, _q }) => {
      const PAGE_SIZE = parseInt(_limit) || 10;
      const searchq = _q || '';
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }
      let query = { user_type: 'Agent' };
      if (searchq) {
        const stringFields = Object.keys(User.schema.paths).filter(key => {
          const field = User.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
        });
        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
      }

      const total = await User.countDocuments(query);
      const totalPages = Math.ceil(total / PAGE_SIZE);

      const data = await User.find(query)
        .select('Name Phone user_type Register_by verified Permissions active otpMobile')
        .sort({ createdAt: -1 });

      // Emit the All Agent List data and pagination data to the client
      io.to(socketId).emit('setallAgentList', {
        status: true,
        msg: "success",
        totalPages: totalPages,
        currentPage: page,
        totalEntries: total,
        data: data,
      });
      return
    });
  } catch (error) {
    console.error('Error fetching all Agent list:', error);
    socket.emit('allAgentListError', { status: false, message: 'Error fetching all Agent list' });
    return;
  }
};

//Get User By ID
exports.userDataById = async (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('userDataById') > 0) {
    return;
  }
  try {
    socket.on('userDataById', async ({ adminId, id }) => {
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }
      const data = await User.findById(id)
        .select("-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens ")
        .populate("action_by", "Name Phone user_type ")
         .populate("referral_user", "Name Phone referral_code");

      
      // Emit the fetched KYC data and pagination data to the client
      io.to(socketId).emit('setuserDataById', {
        status: true,
        msg: "success",
        data: data,
      });
      return
    });
  } catch (error) {
    console.error('Error fetching User Data:', error);
    socket.emit('userByIdDataError', { status: false, message: 'Error fetching User Data' });

  }

};

//User Referral History
exports.userReferralHistory = (socket, io, liveUsers) => {
  if (socket.listenerCount('userReferralHistory') > 0) {
    return;
  }
  socket.on('userReferralHistory', async ({ adminId, referralCode, _limit, page, _q }) => {
      try {
      const PAGE_SIZE = parseInt(_limit) || 10;
      const searchq = _q || '';
      const socketId = liveUsers.get(adminId);
      let query = { referral_code: referralCode };
      if (searchq) {
        const stringFields = Object.keys(referralHis.schema.paths).filter(key => {
          const field = referralHis.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
        });
        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
      }

      const total = await referralHis.countDocuments(query);
      const totalPages = Math.ceil(total / PAGE_SIZE);

      const data = await referralHis.find(query)
        .populate("earned_from", 'Name Phone Email')
        .sort({ createdAt: -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * (page - 1))
        .lean();


      // Emit the fetched KYC data and pagination data to the client
      io.to(socketId).emit('setuserReferralHistory', {
        status: true,
        msg: "success",
        totalPages: totalPages,
        currentPage: page,
        totalEntries: total,
        data: data,
      });
      return
    } catch (error) {
      console.error('Error fetching User Referral History:', error);
      socket.to(socketId).emit('userReferralHistoryError', { status: false, message: 'Error fetching Referral  History' });
    }
    });
 

};

//User Bonus History
exports.userBonusHistory = (socket, io, liveUsers) => {
  if (socket.listenerCount('userBonusHistory') > 0) {
    return;
  }
  try {
    socket.on('userBonusHistory', async ({ adminId, id, _limit, page, _q }) => {
      const PAGE_SIZE = parseInt(_limit) || 10;
      const searchq = _q || '';
      const socketId = liveUsers.get(adminId);
      let query = {
        $and: [{
          User_id: id, Req_type: "bonus"
        }]
      };
      if (searchq) {
        const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
          const field = Transaction.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
        });
        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
      }

      const total = await Transaction.countDocuments(query);
      const totalPages = Math.ceil(total / PAGE_SIZE);

      const data = await Transaction.find(query)
        .populate({
          path: 'User_id',
          select: 'Name Phone',
          model: 'User'
        })
        .populate({
          path: 'action_by',
          select: 'Name',
          model: 'User'
        })
        .select("closing_balance txn_msg amount updatedAt")
        .sort({ "createdAt": -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * (page - 1))
        .lean();


      // Emit the fetched KYC data and pagination data to the client
      io.to(socketId).emit('setuserBonusHistory', {
        status: true,
        msg: "success",
        totalPages: totalPages,
        currentPage: page,
        totalEntries: total,
        data: data,
      });
      return
    });
  } catch (error) {
    console.error('Error fetching User Bonus History:', error);
    socket.emit('userBonusHistoryError', { status: false, message: 'Error fetching User Bonus  History' });
    return;
  }
};

//Add Bonus By Admin
exports.addBonusByAdmin = (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('addBonusByAdmin') > 0) {
    return;
  }
  try {
    socket.on('addBonusByAdmin', async ({ adminId, id, bonus, reason,bonus_gatway }) => {
      const userId = id;
      const bonusAmount = parseFloat(bonus);
      const clientIp = socket.handshake.address;
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }
      const userSocketId = liveUsers.get(userId)
      
      if(bonusAmount === undefined || reason === undefined){
        io.to(socketId).emit('addBonusByAdminError', {
          status: false,
          msg: "Please Provide Bonus And Reason"
        });
        return;
      }
      if (bonusAmount != 0) {
        // Update user's wallet balance and total bonus
        const user = await User.findByIdAndUpdate(userId, {
          $inc: {
            Wallet_balance: bonusAmount,
            totalBonus: bonusAmount
          }
        }, { new: true }).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');

        // Add activity log
        const addActivity = new activity({
          User_id: userId,
          Req_type: "bonus",
          amount: bonusAmount,
          txn_msg: reason,
          actionBy: adminId,
          ip: clientIp,
          createdAt: todayDate()
        });
        await addActivity.save();

        // Create transaction record
        const txn = new Transaction({
          amount: bonusAmount,
          txn_msg: reason,
          User_id: userId,
          Req_type: 'bonus',
          action_by: adminId,
          closing_balance: user.Wallet_balance,
          status: 'Bonus by Admin',
          // bonus_gatway:'BINGPAY'
        });

        const temp = new Temp({
          Req_type: 'bonus',
          user: userId,
          closing_balance: user.Wallet_balance,
          status: 'Bonus by Admin',
          amount: bonusAmount,
        });
        await temp.save();
        await txn.save();


        // Update global transaction data
        let globalData = await Global_t_data.findOneAndUpdate(
          { createdAt: { $gte: todayDate() } },
          { $inc: { totalbonus: 1, totalbonusAmount: bonusAmount } },
          { upsert: true, new: true }
        );
        await globalData.save();

        // Update user transaction data
        let user_t_data = await User_t_data.findOneAndUpdate(
          { User_id: userId, createdAt: { $gte: todayDate() } },
          { $inc: { totalbonus: 1, totalbonusAmount: bonusAmount } },
          { upsert: true, new: true }
        );
        await user_t_data.save();
        // Emit the fetched KYC data and pagination data to the client
        io.to(userSocketId).emit('setUserProfile',{status:true,msg:'success',data:user});
        io.emit('setaddBonusByAdmin', {
          status: true,
          msg: "updated sucessfully",
          data: user,
        });
        return
      }
    });
  } catch (error) {
    console.error('Error fetching Add Bonus :', error);
    socket.to(socketId).emit('addBonusByAdminError', { status: false, message: 'Error Adding Bonus By Admin' });
    return;
  }
};

//User Penalty History
exports.userPenaltyHistory = (socket, io, liveUsers) => {
  if (socket.listenerCount('userPenaltyHistory') > 0) {
    return;
  }
  try {
    socket.on('userPenaltyHistory', async ({ adminId, id, _limit, page, _q }) => {
      const PAGE_SIZE = parseInt(_limit) || 10;
      const searchq = _q || '';
      const socketId = liveUsers.get(adminId);
      let query = {
        $and: [{
          User_id: id, Req_type: "penalty"
        }]
      };
      if (searchq) {
        const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
          const field = Transaction.schema.paths[key];
          return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
        });
        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
      }

      const total = await Transaction.countDocuments(query);
      const totalPages = Math.ceil(total / PAGE_SIZE);

      const data = await Transaction.find(query)
        .populate({
          path: 'User_id',
          select: 'Name Phone',
          model: 'User'
        })
        .populate({
          path: 'action_by',
          select: 'Name',
          model: 'User'
        })
        .select("closing_balance txn_msg amount updatedAt")
        .sort({ "createdAt": -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * (page - 1))
        .lean();


      // Emit the fetched KYC data and pagination data to the client
      io.to(socketId).emit('setuserPenaltyHistory', {
        status: true,
        msg: "success",
        totalPages: totalPages,
        currentPage: page,
        totalEntries: total,
        data: data,
      });
      return;
    });
  } catch (error) {
    console.error('Error fetching User Penalty History:', error);
    socket.emit('userPenaltyHistoryError', { status: false, message: 'Error fetching User Penalty  History' });
    return;
  }
};

//Add Penalty By Admin
exports.addPenaltyByAdmin = (socket, io, liveUsers) => {
  if (socket.listenerCount('addPenaltyByAdmin') > 0) {
    return;
  }
  try {
    socket.on('addPenaltyByAdmin', async ({ adminId, id, penalty, reason }) => {
      const userId = id;
      const penaltyAmount = parseFloat(penalty);
      const clientIp = socket.handshake.address;
      const socketId = liveUsers.get(adminId);
      const data = await User.findById(userId).select('-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
      if(penaltyAmount === undefined || reason === undefined){
        io.to(socketId).emit('addPenaltyByAdminError', {
          status: false,
          msg: "Please Provide Penalty And Reason"
        });
        return;
      }
      if (!data) {
        io.to(socketId).emit('addPenaltyByAdminError', {
          status: false,
          msg: "User Not Found"
        });
        return;
      }
      if (penaltyAmount != 0) {
        if (penaltyAmount > data.Wallet_balance) {
          io.to(socketId).emit('setaddPenaltyByAdmin', {
            status: false,
            msg: "Penalty amount exceeds user balance"
          });
          return;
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
          txn_msg: reason,
          User_id: userId,
          Req_type: 'penalty',
          action_by: adminId,
          closing_balance: data.Wallet_balance,
          status: 'Penalty by Admin'
        });
        const temp = await Temp({
          amount: penaltyAmount,
          status: 'Penalty by Admin',
          closing_balance: data.Wallet_balance,
          Req_type: "penalty",
          user: userId,
      });
      await temp.save();
        await txn.save();

        // Add activity log
        const addActivity = new activity({
          User_id: userId,
          Req_type: "penalty",
          amount: penaltyAmount,
          txn_msg: reason,
          actionBy: adminId,
          ip: clientIp,
          createdAt: todayDate()
        });
        await addActivity.save();

        // Save updated user data
        await data.save();

        // Update global data
        const today = todayDate();
        let globalData = await Global_t_data.findOneAndUpdate({ createdAt: { $gte: today } }, { $inc: { totalpenelty: 1, totalpeneltyAmount: penaltyAmount } }, { upsert: true });
        await globalData.save();

        // Update user transaction data
        let user_t_data = await User_t_data.findOneAndUpdate({ User_id: userId, createdAt: { $gte: today } }, { $inc: { totalpenelty: 1, totalpeneltyAmount: penaltyAmount } }, { upsert: true });
        await user_t_data.save();
        io.emit('setaddPenaltyByAdmin', {
          status: true,
          msg: "Success",
          data
        });
        return;

      }
      io.to(socketId).emit('setaddPenaltyByAdmin', {
        status: false,
        msg: "Please Enter Valid Amount",

      });
      return;
    })

  } catch (error) {
    console.error('Error In Adding Penalty :', error);
    socket.emit('addPenaltyByAdminError', { status: false, message: 'Error Adding Penalty By Admin' });
    return;
  }
};

//Block  And Unblock User By Admin
exports.blockAndUnblockUserByAdmin = (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('blockAndUnblockUserByAdmin') > 0) {
    return;
  }
  try {
    socket.on('blockAndUnblockUserByAdmin', async (data) => {
      const { id, adminId, userStatus, reason } = data;
      const role = auth.get(adminId);
      const socketId = liveUsers.get(adminId)
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }


      // Find the user by ID
      const user = await User.findById(id).select(
        "-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions"
      );

      // Check if the user exists
      if (!user) {
        io.to(socketId).emit('setblockAndUnblockUserByAdmin', {
          status: false,
          message: "User not found",
        });
        return;
      }

      // Check if the user is already unblocked
      if (user.userStatus === 'unblock' && userStatus !== 'block') {
        io.to(socketId).emit('setblockAndUnblockUserByAdmin', {
          status: false,
          message: "User is already unblocked",
        });
        return;
      }

      // Update user status and action log
      user.userStatus = userStatus;
      user.action_by = adminId;
      user.lastmsg = reason;
      user.tokens = [];
      await user.save();

      // Emit success message and updated user data
      const msg = userStatus === 'block' ? "User blocked" : "User unblocked";
      io.emit('setblockAndUnblockUserByAdmin', {
        status: true,
        msg: msg,
        data: user,
      });
      const userSocketId = liveUsers.get(user._id.toString());
      io.to(userSocketId).emit('setUserProfile',responseCb(true,'user blocked',user))
    });
  } catch (error) {
    console.error('Error In Block And Unblock The User:', error);
    socket.emit('blockAndUnblockUserByAdminError', {
      status: false,
      message: 'Error occurred while blocking/unblocking the user',
    });
  }

};


//Update User By Admin
exports.updateUserByAdmin = (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('updateUserByAdmin') > 0) {
    return;
  }
  socket.on('updateUserByAdmin', async (data) => {
      try {
      const { id, adminId, Wallet_balance, Name, Email, withdrawAmount, lastWitdrawl } = data;
      const clientIp = socket.handshake.address;
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
        return;
      }
     

      // Find the user by ID
      const user = await User.findById(id)
        .select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');

      // Check if the user exists
      if (!user) {
        io.to(socketId).emit('setupdateUserByAdmin', {
          status: false,
          message: "User not found",
        });
        return;
      }

      // Update The Activity
      const addActivity1 = new activity({
        User_id: id,
        Req_type: "withdrawal",
        txn_msg: `User update by: ${adminId}, new details: ${JSON.stringify(data)}`,
        actionBy: adminId,
        ip: clientIp,
        createdAt: todayDate(), // Assuming this function returns the current date
      });
      await addActivity1.save();

      // Update fields only if they are provided
      if (Name !== undefined) user.Name = Name;
      if (Email !== undefined) user.Email = Email;
      if (Wallet_balance !== undefined) {
        const diff = user.Wallet_balance - Wallet_balance;
        user.Wallet_balance = Wallet_balance;
        user.totalDeposit -= diff; // Adjust totalDeposit accordingly
      }
      if (withdrawAmount !== undefined) user.withdrawAmount = withdrawAmount;
      if (lastWitdrawl !== undefined) user.lastWitdrawl = new Date() - lastWitdrawl * 60000;
     
      await user.save();

      // Emit updated user profile to live users
      for (const [userId, socketId] of liveUsers.entries()) {
        if (userId === user._id.toString()) {
          if (socketId) {
            io.to(socketId).emit("setProfile", user);
          }
        }
      }
      io.emit('setupdateUserByAdmin', {
        status: true,
        msg: "Updated Successfully",
        data: user,
        adminId
      });
    } catch (error) {
      console.error('Error In Update The User By Admin:', error);
      socket.emit('setupdateUserByAdmin', {
        status: false,
        message: 'Error occurred while Updating the user',
      });
    }
    });
 
};

//Agent Permission  ....(Api to Update Agent Permission Array As Status False)
exports.adminUpdateAgentPermission = (socket, io, liveUsers) => {
  if (socket.listenerCount('adminUpdateAgentPermission') > 0) {
    return;
  }
  try {
    socket.on('adminUpdateAgentPermission', async ({ adminId, id , permissionStatus}) => {
      const socketId = liveUsers.get(adminId);
      const permissionNames = [
        'dashboard', 'earning', 'allAdmins', 'newAdmin', 'allUsers',
        'newUser', 'pendingKyc', 'completedKyc', 'rejectKyc', 'allChallenge',
        'completedChallenge', 'conflictChallenge', 'cancelledChallenge', 'runningChallenge',
        'newChallenge', 'addPenalty', 'addBonus', 'depositHistory', 'withdrawlHistory',
        'allWithdrawlReq', 'DepositeManual', 'pages', 'bonusHistory', 'bonusReport',
        'withdrawalReport', 'depositReport', 'penaltyReport', 'supportChat', 'pushNotification',
        'updateLegalData','perDayReferralEarning' , 'perDayReferralReedemEarning','completeKycReport', 'blockedUser','unblockedUser',
        'adminEarningReport','reports' ,'gamesList', 'addNewGame', 'websiteSetting', 'settings', 'gamesDetails', 'transactions' ,
        'users' ,'addNewAgent', 'allAgents', 'agents', 'home','userOverview', 'totalAgents', 'totalUser', 'totalActiveUser',
         'totalInActiveUser' , 'totalBlockedUser', 'commissionOverview' , 'totalCommission' , 'totalDepositAmount', 'totalPenalty',
          'totalBonus', 'totalWithdrawalAmount', 'totalReferralReedem', 'totalReferralWalletBalance' , 'gamesOverview' , 'totalGames' ,
           'totalSuccessGame', 'totalCancelledGame' , 'totalPendingGames' , 'depositOverview' , 'totalGatewayDeposit' , 'totalGatewayReverse' ,
            'depositRequestOverview','totalConflictGames','payoutSummary','revenue','bankDetails','withdrawlRequestOverview','totalWithdrawRequest','withdrawSuccessRequest',
            'withdrawPendingRequest','withdrawCancelRequest','withdrawholdBalance','userMobile','dashGraph','otpLockedUserReport',
            'otpUnlockedUserReport','inactiveUserReport','lockedUser','pageSetting','editCommission'
      ];

      const permissions = permissionNames.map(permission => ({ Permission: permission, Status: false }));
      // Find the user by ID

      // Toggle the "active" field between true and false
      // const isActive = permissionStatus;

      // Update the user with the new "active" field value
      if(!permissionStatus){
        const data = await User.findByIdAndUpdate(id,{ Permissions :[] },{ new: true });
        io.to(socketId).emit('setadminUpdateAgentPermission', {
          status: true,
          message: "Successfully Updated The Permission Status",
          data
        });
        const userSocketId = liveUsers.get(data?._id.toString());
        io.to(userSocketId).emit('setUserProfile',responseCb(true,'success',data));
        return;
      }else{
      const data = await User.findByIdAndUpdate(id, { Permissions: permissions, active: true }, { new: true });
      io.to(socketId).emit('setadminUpdateAgentPermission', {
        status: true,
        message: "Successfully Updated The Permission Status",
        data
      });
      const userSocketId = liveUsers.get(data?._id.toString());
      io.to(userSocketId).emit("setUserProfile",responseCb(true,'success',data));
      return;
      }
      
    })

  } catch (error) {
    console.error('Error In Update The Agent Permission:', error);
    socket.emit('adminUpdateAgentPermissionError', {
      status: false,
      message: 'Error In Update The Agent Permission:',
    });

  }

}

//Give Permission To Specific 
exports.givePermissionToAgent = (socket, io, liveUsers) => {
  if (socket.listenerCount('givePermissionToAgent') > 0) {
    return;
  }
  try {
    socket.on('givePermissionToAgent', async ({ adminId, id, Status }) => {
      const socketId = liveUsers.get(adminId)
      const data = await User.findOneAndUpdate(
        { 'Permissions._id': id },
        { 'Permissions.$.Status': Status },
        {new : true}
      ).select('-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Phone');
      io.to(socketId).emit('setgivePermissionToAgent', {
        status: true,
        msg: "SucessFully Updated The Status",
        data
      });
      const userSocketId = liveUsers.get(data?._id.toString());
      io.to(userSocketId).emit('setUserProfile',responseCb(true,'success',data));
      return;

    })
  } catch (error) {
    console.error('Error In Update The Agent Permission:', error);
    socket.emit('givePermissionToAgentError', {
      status: false,
      message: 'Error In Update The Agent Permission:',
    });
  }
}

//Agent By ID
exports.agentById = (socket, io, liveUsers) => {
  if (socket.listenerCount('agentById') > 0) {
    return;
  }
  try {
    socket.on('agentById', async ({ adminId, agentId }) => {
      const socketId = liveUsers.get(adminId)
      let query = {
        $and: [{
          _id: agentId, user_type: "Agent"
        }]
      }
      const data = await User.findOne(query)
      if (data) {
        io.to(socketId).emit('setagentById', {
          status: true,
          msg: 'success',
          data
        })
        return;
      }
      io.to(socketId).emit('agentByIdError', {
        status: false,
        msg: 'Not Found',
        data
      })
      return;
    })

  } catch (error) {
    console.error('Error In Fetching Agent By Id:', error);
    socket.emit('agentByIdError', {
      status: false,
      message: 'Error In Fetching Agent By Id:'
    });

  }

}

//User Overview Data
exports.userOverviewAdmin = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('userOverviewAdmin') > 0) {
    return;
  }

  socket.on('userOverviewAdmin', async ({ adminId }) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setuserOverviewAdmin', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    const currentDate = new Date();
    const twentyDaysAgo = new Date(currentDate);
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
   
    // const pipelineBase = [
    //   {
    //     $lookup: {
    //       from: "games",
    //       localField: "_id",
    //       foreignField: "Created_by",
    //       as: "games"
    //     }
    //   },
    //   { $unwind: { path: "$games", preserveNullAndEmptyArrays: true } },
    // ];

    const groupStage = {
      $group: {
        _id: null,
        totalAdmin: { $sum: { $cond: { if: { $eq: ["$user_type", "Admin"] }, then: 1, else: 0 } } },
        totalUser: { $sum: { $cond: { if: { $eq: ["$user_type", "User"] }, then: 1, else: 0 } } },
        totalAgent: { $sum: { $cond: { if: { $eq: ["$user_type", "Agent"] }, then: 1, else: 0 } } },
        // activeUser: { $sum: { $cond: { if: { $and: [{ $eq: ["$user_type", "User"] }, { $gte: ["$games.updatedAt", twentyDaysAgo] }] }, then: 1, else: 0 } } },
        // inactiveUser: { $sum: { $cond: { if: { $and: [{ $eq: ["$user_type", "User"] }, { $lt: ["$games.updatedAt", twentyDaysAgo] }] }, then: 1, else: 0 } } },
        blockedUser: { $sum: { $cond: { if: { $eq: ["$userStatus", "block"] }, then: 1, else: 0 } } },
        totalReferralWallet: { $sum: { $cond: { if: { $eq: ["$user_type", "User"] }, then: "$referral_wallet", else: 0 } } }
      }
    };

    const pipelineAll = [
     
      groupStage
    ];

    const pipelineToday = [
  
      {
        $match: {
          createdAt: { $gte: todayStart }
        }
      },
      groupStage
    ];

    try {
      const start = Date.now();

      const [dataResultAll, dataResultToday] = await Promise.all([
        User.aggregate(pipelineAll).exec(),
        User.aggregate(pipelineToday).exec()
      ]);

      const end = Date.now();

      socket.emit('setuserOverviewAdmin', {
        status: true,
        msg: 'success',
        dataResultAll,
        dataResultToday
       
      });
    } catch (error) {
      console.error('Error In Fetching User Overview Data:', error);
      socket.to(socketId).emit('userOverviewAdminError', {
        status: false,
        message: 'Error In Fetching User Overview Data'
      });
    }
  });
};

//Comission Overview Data
exports.comissionOverviewAdmin = (socket, io, liveUsers) => {
  if (socket.listenerCount('comissionOverviewAdmin') > 0) {
    return;
  }
  try {
    socket.on('comissionOverviewAdmin', async ({ adminId }) => {
      const socketId = liveUsers.get(adminId)
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      

      const piplineAll = await Global_t_data.aggregate([
        {
          "$group": {
            "_id": null,
            "totalgames": { "$sum": "$totalgames" },
            "games_success": { "$sum": "$games_success" },
            "games_cancel": { "$sum": "$games_cancel" },
            "games_total_amount": { "$sum": "$games_total_amount" },
            "admin_commision": { "$sum": "$admin_commision" },
            "refer_commision": { "$sum": "$refer_commision" },
            "totalUser": { "$sum": "$totalUser" },
            "referralreedem": { "$sum": "$referralreedem" },
            "totaldeposit": { "$sum": "$totaldeposit" },
            "totaldepositamount": { "$sum": "$totaldepositamount" },
            "totalEmergWithdraw": { "$sum": "$totalEmergWithdraw" },
            "totalEmergamount": { "$sum": "$totalEmergamount" },
            "totalwithdraw": { "$sum": "$totalwithdraw" },
            "totalwithdrawamount": { "$sum": "$totalwithdrawamount" },
            "totalbonus": { "$sum": "$totalbonus" },
            "totalbonusAmount": { "$sum": "$totalbonusAmount" },
            "totalpenelty": { "$sum": "$totalpenelty" },
            "totalpeneltyAmount": { "$sum": "$totalpeneltyAmount" },
            "settledAmount": { "$sum": "$settledAmount" },
            "pending_games": { "$sum": "$pending_games" },
          }
        },
      ]);

      const pipelineToday = await Global_t_data.aggregate([
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              // $lt: todayEnd
            }
          }
        },
        {
          $project: {
            totalgames: 1,
            games_success: 1,
            games_cancel: 1,
            games_total_amount: 1,
            admin_commision: 1,
            refer_commision: 1,
            referralreedem: 1,
            totaldeposit: 1,
            totaldepositamount: 1,
            totalEmergWithdraw: 1,
            totalEmergamount: 1,
            totalwithdraw: 1,
            totalwithdrawamount: 1,
            totalbonus: 1,
            totalbonusAmount: 1,
            totalpenelty: 1,
            totalpeneltyAmount: 1,
            settledAmount: 1,
            pending_games: 1
          }
        }
      ]);

      
      const weeklyData = await Global_t_data.aggregate([
        {
          // Projecting each document with the start of the week date calculated from the date field
          "$project": {
            "startOfWeek": {
              "$dateFromParts": {
                "isoWeekYear": { "$isoWeekYear": "$createdAt" },
                "isoWeek": { "$isoWeek": "$createdAt" },
                "isoDayOfWeek": 1 // Set the day of the week to the first day (Monday)
              }
            },
            "totalgames": 1,
            "games_success": 1,
            "games_cancel": 1,
            "games_total_amount": 1,
            "admin_commision": 1,
            "refer_commision": 1,
            "totalUser": 1,
            "referralreedem": 1,
            "totaldeposit": 1,
            "totaldepositamount": 1,
            "totalEmergWithdraw": 1,
            "totalEmergamount": 1,
            "totalwithdraw": 1,
            "totalwithdrawamount": 1,
            "totalbonus": 1,
            "totalbonusAmount": 1,
            "totalpenelty": 1,
            "totalpeneltyAmount": 1,
            "settledAmount": 1,
            "pending_games": 1
          }
        },
        {
          // Grouping by the calculated start of the week date
          "$group": {
            "_id": "$startOfWeek",
            "totalgames": { "$sum": "$totalgames" },
            "games_success": { "$sum": "$games_success" },
            "games_cancel": { "$sum": "$games_cancel" },
            "games_total_amount": { "$sum": "$games_total_amount" },
            "admin_commision": { "$sum": "$admin_commision" },
            "refer_commision": { "$sum": "$refer_commision" },
            "totalUser": { "$sum": "$totalUser" },
            "referralreedem": { "$sum": "$referralreedem" },
            "totaldeposit": { "$sum": "$totaldeposit" },
            "totaldepositamount": { "$sum": "$totaldepositamount" },
            "totalEmergWithdraw": { "$sum": "$totalEmergWithdraw" },
            "totalEmergamount": { "$sum": "$totalEmergamount" },
            "totalwithdraw": { "$sum": "$totalwithdraw" },
            "totalwithdrawamount": { "$sum": "$totalwithdrawamount" },
            "totalbonus": { "$sum": "$totalbonus" },
            "totalbonusAmount": { "$sum": "$totalbonusAmount" },
            "totalpenelty": { "$sum": "$totalpenelty" },
            "totalpeneltyAmount": { "$sum": "$totalpeneltyAmount" },
            "settledAmount": { "$sum": "$settledAmount" },
            "pending_games": { "$sum": "$pending_games" }
          }
        },
        {
          // Optionally sort by start of the week date if needed
          "$sort": { "_id": 1 }
        }
      ]);

      const monthlyData = await Global_t_data.aggregate([
        {
          // Projecting each document with the start of the month date calculated from the date field
          "$project": {
            "year": { "$year": "$createdAt" },    // Extract the year from the date field
            "month": { "$month": "$createdAt" },  // Extract the month from the date field
            "totalgames": 1,
            "games_success": 1,
            "games_cancel": 1,
            "games_total_amount": 1,
            "admin_commision": 1,
            "refer_commision": 1,
            "totalUser": 1,
            "referralreedem": 1,
            "totaldeposit": 1,
            "totaldepositamount": 1,
            "totalEmergWithdraw": 1,
            "totalEmergamount": 1,
            "totalwithdraw": 1,
            "totalwithdrawamount": 1,
            "totalbonus": 1,
            "totalbonusAmount": 1,
            "totalpenelty": 1,
            "totalpeneltyAmount": 1,
            "settledAmount": 1,
            "pending_games": 1
          }
        },
        {
          // Grouping by the calculated year and month
          "$group": {
            "_id": {
              "year": "$year",
              "month": "$month"
            },
            "totalgames": { "$sum": "$totalgames" },
            "games_success": { "$sum": "$games_success" },
            "games_cancel": { "$sum": "$games_cancel" },
            "games_total_amount": { "$sum": "$games_total_amount" },
            "admin_commision": { "$sum": "$admin_commision" },
            "refer_commision": { "$sum": "$refer_commision" },
            "totalUser": { "$sum": "$totalUser" },
            "referralreedem": { "$sum": "$referralreedem" },
            "totaldeposit": { "$sum": "$totaldeposit" },
            "totaldepositamount": { "$sum": "$totaldepositamount" },
            "totalEmergWithdraw": { "$sum": "$totalEmergWithdraw" },
            "totalEmergamount": { "$sum": "$totalEmergamount" },
            "totalwithdraw": { "$sum": "$totalwithdraw" },
            "totalwithdrawamount": { "$sum": "$totalwithdrawamount" },
            "totalbonus": { "$sum": "$totalbonus" },
            "totalbonusAmount": { "$sum": "$totalbonusAmount" },
            "totalpenelty": { "$sum": "$totalpenelty" },
            "totalpeneltyAmount": { "$sum": "$totalpeneltyAmount" },
            "settledAmount": { "$sum": "$settledAmount" },
            "pending_games": { "$sum": "$pending_games" }
          }
        },
        {
          // Optionally sort by year and month if needed
          "$sort": { "_id.year": 1, "_id.month": 1 }
        }
      ]);
      
      let thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const query = { "createdAt": { $gte: thirtyDaysAgo } };
      let globalData = await Global_t_data.find(query).sort({ "createdAt": -1 });


      // res.status(200).send(globalData);
      socket.emit('setcomissionOverviewAdmin', {
        status: true,
        msg: 'success',
        'commAllData': piplineAll,
        'commThirtyDaysData': globalData,
        'commTodayData': pipelineToday,
        'commweeklyData': weeklyData,
        'commMonthlyData': monthlyData
      })
      return;
    })
  } catch (error) {
    console.error('Error In Fetching Commission Overview Data:', error);
    socket.emit('comissionOverviewAdminError', {
      status: false,
      message: 'Error In Fetching Commission Overview Data'
    });
  }

}



//Deposite Overview
// exports.depositOverviewAdmin = (socket, io, liveUsers) => {
//   if (socket.listenerCount('depositOverviewAdmin') > 0) {
//     return;
//   }
//   try {
//     socket.on('depositOverviewAdmin', async ({adminId}) => {
//       const socketId = liveUsers.get(adminId)
//       const today = new Date();
//       const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
//       const currentTime = new Date(); // Current time

//       const pipelineAll = [
//         {
//           $group: {
//             _id: null,
//             totalbonusAmount: {$sum: {
//               $cond: {
//                 if: {
//                   $eq: ["$Req_type", "bonus"] 
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalReferral: {$sum: {
//               $cond: {
//                 if: {
//                   $eq: ["$Withdraw_type", "referral"] 
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalGatewayDeposite: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "success"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalGatewayBonus: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "bonus"] },
//                       { $eq: ["$bonus_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalGatewayReverse: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "failed"] },
//                       {$eq:  ["$payment_gatway", "BINGPAY"]}
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalTransfer: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $ne: ["$payment_gateway", null] },
//                       { $eq: ["$Withdraw_type", "transfer"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "paid"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannual: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "pending"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             }
//           }
//         }
//       ];

//       const pipelineToday = [
//         {
//           $match: {
//             createdAt: {
//               $gte: todayStart,
//               $lte: currentTime
//             }
//           }
//         },
//         {
//           $group: {
//             _id: null,
//             totalbonusAmount: {$sum: {
//               $cond: {
//                 if: {
//                   $eq: ["$Req_type", "bonus"] 
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalReferral: {$sum: {
//               $cond: {
//                 if: {
//                   $eq: ["$Withdraw_type", "referral"] 
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalGatewayDeposite: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "success"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalGatewayBonus: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "bonus"] },
//                       { $eq: ["$bonus_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalGatewayReverse: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "failed"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalTransfer: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $ne: ["$payment_gatway", null] },
//                       { $eq: ["$Withdraw_type", "transfer"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "paid"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannual: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "deposit"] },
//                       { $eq: ["$status", "pending"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             }
//           }
//         }

//       ];
//       const [dataResultAll, dataResultToday] = await Promise.all([
//         Transaction.aggregate(pipelineAll),
//         Transaction.aggregate(pipelineToday)
//       ]);
     
//       io.to(socketId).emit('setdepositOverviewAdmin', {
//         status: true,
//         msg: 'success',
//         dataResultAll,
//         dataResultToday
//       })
//       return;
//     });
//   } catch (error) {
//     console.error('Error In Fetching Deposite Overview Data:', error);
//     socket.emit('depositOverviewAdminError', {
//       status: false,
//       message: 'Error In Fetching Dposite Overview Data'
//     });
//     return;
//   }

// };


exports.depositOverviewAdmin = (socket, io, liveUsers) => {
  if (socket.listenerCount('depositOverviewAdmin') > 0) {
    return;
  }
  try {
    socket.on('depositOverviewAdmin', async ({ adminId }) => {
      const socketId = liveUsers.get(adminId)
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
      const currentTime = new Date(); // Current time

      const pipelineAll = [
        {
          $group: {
            _id: null,
            totalbonusAmount: {
              $sum: {
                $cond: {
                  if: {
                    $eq: ["$Req_type", "bonus"]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalReferral: {
              $sum: {
                $cond: {
                  if: {
                    $eq: ["$Withdraw_type", "referral"]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayDeposite: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "IMBPG"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayBonus: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "bonus"] },
                      { $eq: ["$bonus_gatway", "BINGPAY"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayReverse: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "failed"] },
                      { $eq: ["$payment_gatway", "BINGPAY"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalTransfer: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $ne: ["$payment_gateway", null] },
                      { $eq: ["$Withdraw_type", "transfer"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualSuccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "paid"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannual: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualPending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            }
          }
        }
      ];

      const pipelineToday = [
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              $lte: currentTime
            }
          }
        },
        {
          $group: {
            _id: null,
            totalbonusAmount: {
              $sum: {
                $cond: {
                  if: {
                    $eq: ["$Req_type", "bonus"]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalReferral: {
              $sum: {
                $cond: {
                  if: {
                    $eq: ["$Withdraw_type", "referral"]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayDeposite: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "IMBPG"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayDepositePending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "BUSTTO"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayBonus: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "bonus"] },
                      { $eq: ["$bonus_gatway", "BINGPAY"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalGatewayReverse: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "failed"] },
                      { $eq: ["$payment_gatway", "BINGPAY"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalTransfer: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $ne: ["$payment_gatway", null] },
                      { $eq: ["$Withdraw_type", "transfer"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualSuccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "paid"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannual: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualPending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "deposit"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            }
          }
        }

      ];
      const [dataResultAll, dataResultToday] = await Promise.all([
        Transaction.aggregate(pipelineAll),
        Transaction.aggregate(pipelineToday)
      ]);

      io.to(socketId).emit('setdepositOverviewAdmin', {
        status: true,
        msg: 'success',
        dataResultAll,
        dataResultToday
      })
      return;
    });
  } catch (error) {
    console.error('Error In Fetching Deposite Overview Data:', error);
    socket.emit('depositOverviewAdminError', {
      status: false,
      message: 'Error In Fetching Dposite Overview Data'
    });
    return;
  }

};

//Agent Activity Detail
exports.agentActivityDetail = (socket ,io ,liveUsers,auth) =>{
  if (socket.listenerCount('agentActivityDetail') > 0) {
    return;
  }
  try{
    socket.on('agentActivityDetail', async ({adminId ,id}) => {
        const socketId = liveUsers.get(adminId)
        const role = auth.get(adminId);
        if(role !== 'Admin' && role !== 'Agent'){
          socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
          return;
        }
        const today = todayDate();
        
        //fetch Block User Data By Specific User
        const blockData = await User.find({ action_by: id, userStatus: { $in: ['block'] } });
        const todayBlockData = await User.find({ action_by: id, userStatus: { $in: ['block'] } , createdAt : {$gte : today}});

        //fetch UnBlock User Data By Specific User
        const unblockData = await User.find({ action_by: id, userStatus: { $in: ['unblock'] } });
        const todayUnblockData = await User.find({ action_by: id, userStatus: { $in: ['unblock'] } , createdAt : {$gte : today}});


        // Fetch Transaction data based on req_type and actionBy
        const bonusData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: ['bonus'] } 
         }).populate('User_id','Name');
        
         const todayBonusData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: ['bonus'] } ,
          createdAt : {$gte : today}
         }).populate('User_id','Name');
        
        const penaltyData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: [ 'penalty'] } 
         }).populate('User_id','Name');
        
         const todayPenaltyData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: [ 'penalty'] } ,
          createdAt : {$gte : today}
         }).populate('User_id','Name');

        const depositData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: [  'deposit'] } 
         }).populate('User_id' ,'Name Phone');

         const todayDepositData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: [  'deposit'] } ,
          createdAt : {$gte : today}
         }).populate('User_id' ,'Name Phone');

        const withdrawData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: [ 'withdraw'] } 
         }).populate('User_id' ,'Name Phone');

         const todayWithdrawData = await Transaction.find({ 
          action_by: id,
          Req_type: { $in: [ 'withdraw'] } ,
          createdAt : {$gte : today}
         }).populate('User_id' ,'Name Phone');

        // Fetch Game data based on actionBy
        const gameData = await games.find({ action_by: id }).populate('Created_by','Name').populate('Accepetd_By','Name').populate('Winner' , 'Name');
        const todayGameData = await games.find({ action_by: id ,createdAt : {$gte : today}}).populate('Created_by','Name').populate('Accepetd_By','Name').populate('Winner' , 'Name');

        // Fetch Aadhar data based on actionBy
        const aadharData = await aadharcard.find({ action_by: id }).populate('User' ,'Name Phone').sort({createdAt: -1});
        const todayAadharData = await aadharcard.find({ action_by: id ,createdAt : {$gte : today}}).populate('User' ,'Name Phone').sort({createdAt: -1});

        const panData = await panCard.find({ action_by: id }).populate('User' ,'Name Phone').sort({createdAt: -1});
        
        const todayPanData = await panCard.find({ action_by: id ,createdAt : {$gte : today}}).populate('User' ,'Name Phone').sort({createdAt: -1});

        //Fetch Pan data based on action By
       
        const allData ={
          blockData,
          unblockData,
          bonusData,
          penaltyData,
          depositData,
          withdrawData,
          gameData,
          aadharData,
          panData}
        const todayData = {todayBlockData ,todayUnblockData ,todayBonusData,todayPenaltyData, todayDepositData,  todayWithdrawData , todayGameData, todayAadharData, todayPanData}
        

        io.to(socketId).emit('setagentActivityDetail', {
          status: true,
          msg: 'success',
          allData: allData,
          todayData: todayData
        })
        return;
        
    });
  }catch(error){
    console.error('Error In Fetching Agent Activity:', error);
    socket.emit('agentActivityDetailError', {
      status: false,
      message: 'Error In Fetching Agent Activity Data'
    });
  }
};

//Withdraw Request Overview
// exports.withdrawOverviewAdmin = (socket, io, liveUsers,auth) => {
//   if (socket.listenerCount('withdrawOverviewAdmin') > 0) {
//     return;
//   }
//     socket.on('withdrawOverviewAdmin', async ({adminId}) => {
//       const socketId = liveUsers.get(adminId)
//       const today = new Date();
//       const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
//       const currentTime = new Date(); // Current time

//       const pipelineAll = [
//         {
//           $group: {
//             _id: null,
//             totalWithdrawRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and: [
//                     { $eq: ["$Req_type", "withdraw"] },
//                     { $eq: ["$payment_gatway", "BINGPAY"] }
//                   ]
//                 },
//                 then: 1,
//                 else: 0
//               }
//             }  },
//             totalSuccessRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                   {$eq: ["$Req_type", "withdraw"] },
//                   {$eq: ["$status", "success"]},
//                   { $eq: ["$payment_gatway", "BINGPAY"] }
//       ]},
//                 then: 1,
//                 else: 0
//               }
//             }  },
//             totalFailedRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                   {$eq: ["$Req_type", "withdraw"] },
//                   {$eq: ["$status", "failed"]},
//                   { $eq: ["$payment_gatway", "BINGPAY"] }
//       ]},
//                 then: 1,
//                 else: 0
//               }
//             }  },
//             totalPendingRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                   {$eq: ["$Req_type", "withdraw"] },
//                   { $in: ["$status", ["pending", "processed"]] },
//                   { $eq: ["$payment_gatway", "BINGPAY"] }
//       ]},
//                 then: 1,
//                 else: 0
//               }
//             }  }
//           }
//         }
//       ];

//       const pipelineToday = [
//         {
//           $match: {
//             createdAt: {
//               $gte: todayStart,
//               $lte: currentTime
//             }
//           }
//         },
//         {
//           $group: {
//             _id: null,
//             totalWithdrawRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and: [
//                     { $eq: ["$Req_type", "withdraw"] },
//                     { $eq: ["$payment_gatway", "BINGPAY"] }
//                   ]
//                 },
//                 then: 1,
//                 else: 0
//               }
//             }  },
//             totalSuccessRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                   {$eq: ["$Req_type", "withdraw"] },
//                   {$eq: ["$status", "success"]},
//                   { $eq: ["$payment_gatway", "BINGPAY"] }
//       ]},
//                 then: 1,
//                 else: 0
//               }
//             }  },
//             totalFailedRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                   {$eq: ["$Req_type", "withdraw"] },
//                   {$eq: ["$status", "failed"]},
//                   { $eq: ["$payment_gatway", "BINGPAY"] }
//       ]},
//                 then: 1,
//                 else: 0
//               }
//             }  },
//             totalPendingRequest: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                   {$eq: ["$Req_type", "withdraw"] },
//                   { $in: ["$status", ["pending", "processed"]] },
//                   { $eq: ["$payment_gatway", "BINGPAY"] }
//       ]},
//                 then: 1,
//                 else: 0
//               }
//             }  }
//           }
//         }

//       ];
//       const [dataResultAll, dataResultToday] = await Promise.all([
//         Transaction.aggregate(pipelineAll),
//         Transaction.aggregate(pipelineToday)
//       ]);
//       io.to(socketId).emit('setwithdrawOverviewAdmin', {
//         status: true,
//         msg: 'success',
//         dataResultAll,
//         dataResultToday
//       })
//       return;
//     });


// };


exports.withdrawOverviewAdmin = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('withdrawOverviewAdmin') > 0) {
    return;
  }

  socket.on('withdrawOverviewAdmin', async ({ adminId }) => {
    const socketId = liveUsers.get(adminId);
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
    const currentTime = new Date(); // Current time

    const gatewayOptions = ["MYPAY", "MANNUAL"];

    const pipelineAll = [
      {
        $group: {
          _id: null,
          totalWithdrawRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          },
          totalSuccessRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $eq: ["$status", "success"] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          },
          totalFailedRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $eq: ["$status", "reject"] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          },
          totalPendingRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $in: ["$status", ["pending", "processed"]] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          }
        }
      }
    ];

    const pipelineToday = [
      {
        $match: {
          createdAt: {
            $gte: todayStart,
            $lte: currentTime
          }
        }
      },
      {
        $group: {
          _id: null,
          totalWithdrawRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          },
          totalSuccessRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $eq: ["$status", "success"] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          },
          totalFailedRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $eq: ["$status", "reject"] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          },
          totalPendingRequest: {
            $sum: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$Req_type", "withdraw"] },
                    { $in: ["$status", ["pending", "processed"]] },
                    { $in: ["$payment_gatway", gatewayOptions] }
                  ]
                },
                then: 1,
                else: 0
              }
            }
          }
        }
      }
    ];

    const [dataResultAll, dataResultToday] = await Promise.all([
      Transaction.aggregate(pipelineAll),
      Transaction.aggregate(pipelineToday)
    ]);

    io.to(socketId).emit('setwithdrawOverviewAdmin', {
      status: true,
      msg: 'success',
      dataResultAll,
      dataResultToday
    });
    return;
  });
};

//withdrawl Amount overview
// exports.withdrawlAmountAdmin = (socket, io, liveUsers) => {
//   if (socket.listenerCount('withdrawlAmountAdmin') > 0) {
//     return;
//   }
//   socket.on('withdrawlAmountAdmin', async ({adminId}) => {
//       try {
//       const socketId = liveUsers.get(adminId)
//       const today = new Date();
//       const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
//       const currentTime = new Date(); // Current time

//       const pipelineAll = [
//         {
//           $group: {
//             _id: null,
//             totalWithdrawAmount: {$sum: {
//               $cond: {
//                 if: {
//                   $and: [
//                     { $eq: ["$Req_type", "withdraw"] },
//                     { $eq: ["$payment_gatway", "BINGPAY"] }
//                   ]
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalWithdrawSuccess: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                     {$eq: ["$Req_type", "withdraw"] },
//                     {$eq: ["$status", "success"]},
//                     { $eq: ["$payment_gatway", "BINGPAY"] }
//         ]
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalWithdrawFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and :[
//                       {$eq: ["$Req_type", "withdraw"] },
//                       {$eq: ["$status", "failed"]},
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//           ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and :[
//                       {$eq: ["$Req_type", "withdraw"] },
//                       {$eq: ["$status", "pending"]},
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//           ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "success"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannual: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "pending"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "reject"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             }
//           }
//         }
//       ];

//       const pipelineToday = [
//         {
//           $match: {
//             createdAt: {
//               $gte: todayStart,
//               $lte: currentTime
//             }
//           }
//         },
//         {
//           $group: {
//             _id: null,
//             totalWithdrawAmount: {$sum: {
//               $cond: {
//                 if: {
//                   $and: [
//                     { $eq: ["$Req_type", "withdraw"] },
//                     { $eq: ["$payment_gatway", "BINGPAY"] }
//                   ]
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalWithdrawSuccess: {$sum: {
//               $cond: {
//                 if: {
//                   $and :[
//                     {$eq: ["$Req_type", "withdraw"] },
//                     {$eq: ["$status", "success"]},
//                     { $eq: ["$payment_gatway", "BINGPAY"] }
//         ]
//                 },
//                 then: "$amount",
//                 else: 0
//               }
//             }  },
//             totalWithdrawFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and :[
//                       {$eq: ["$Req_type", "withdraw"] },
//                       {$eq: ["$status", "failed"]},
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//           ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and :[
//                       {$eq: ["$Req_type", "withdraw"] },
//                       {$eq: ["$status", "pending"]},
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//           ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "success"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannual: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "pending"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "reject"]},
//                       { $eq: ["$payment_gatway", "MANNUAL"] }
                      
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             }
//           }
//         }

//       ];
//       const [dataResultAll, dataResultToday] = await Promise.all([
//         Transaction.aggregate(pipelineAll),
//         Transaction.aggregate(pipelineToday)
//       ]);
     
//       io.to(socketId).emit('setwithdrawlAmountAdmin', {
//         status: true,
//         msg: 'success',
//         dataResultAll,
//         dataResultToday
//       })
//       return;
//     } catch (error) {
//       console.error('Error In Fetching Deposite Overview Data:', error);
//       socket.emit('setwithdrawlAmountAdmin', {
//         status: false,
//         message: 'Error In Fetching Dposite Overview Data'
//       });
//       return;
//     }
//     });
 

// };

exports.withdrawlAmountAdmin = (socket, io, liveUsers) => {
  if (socket.listenerCount('withdrawlAmountAdmin') > 0) {
    return;
  }
  socket.on('withdrawlAmountAdmin', async ({ adminId }) => {
    try {
      const socketId = liveUsers.get(adminId)
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
      const currentTime = new Date(); // Current time

      const pipelineAll = [
        {
          $group: {
            _id: null,
            totalWithdrawAmount: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalWithdrawSuccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalWithdrawFailed: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "reject"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalWithdrawPending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualSuccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannual: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualPending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualFailed: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "reject"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            }
          }
        }
      ];

      const pipelineToday = [
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              $lte: currentTime
            }
          }
        },
        {
          $group: {
            _id: null,
            totalWithdrawAmount: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalWithdrawSuccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalWithdrawFailed: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "reject"] },
                      { $eq: ["$payment_gatway", "MANNUAL"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalWithdrawPending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualSuccess: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "success"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannual: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$payment_gatway", "MYPAY"] },
                      { $eq: ["$status", "success"] },
                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualPending: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "pending"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            },
            totalMannualFailed: {
              $sum: {
                $cond: {
                  if: {
                    $and: [
                      { $eq: ["$Req_type", "withdraw"] },
                      { $eq: ["$status", "reject"] },
                      { $eq: ["$payment_gatway", "MYPAY"] }

                    ]
                  },
                  then: "$amount",
                  else: 0
                }
              }
            }
          }
        }

      ];
      const [dataResultAll, dataResultToday] = await Promise.all([
        Transaction.aggregate(pipelineAll),
        Transaction.aggregate(pipelineToday)
      ]);

      io.to(socketId).emit('setwithdrawlAmountAdmin', {
        status: true,
        msg: 'success',
        dataResultAll,
        dataResultToday
      })
      return;
    } catch (error) {
      console.error('Error In Fetching Deposite Overview Data:', error);
      socket.emit('setwithdrawlAmountAdmin', {
        status: false,
        message: 'Error In Fetching Dposite Overview Data'
      });
      return;
    }
  });
  
}

// exports.withdrawlAmountAdmin = (socket, io, liveUsers) => {
//   if (socket.listenerCount('withdrawlAmountAdmin') > 0) {
//     return;
//   }
//   socket.on('withdrawlAmountAdmin', async ({ adminId }) => {
//     try {
//       const socketId = liveUsers.get(adminId)
//       const today = new Date();
//       const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
//       const currentTime = new Date(); // Current time

//       const pipelineAll = [
//         {
//           $group: {
//             _id: null,
//             totalWithdrawAmount: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "success"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "failed"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "pending"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "success"] },
//                       { $eq: ["$payment_gatway", "MANNUAL"] }

//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannual: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] },
//                       { $eq: ["$status", "success"] },
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "pending"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] }

//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "reject"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] }

//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             }
//           }
//         }
//       ];

//       const pipelineToday = [
//         {
//           $match: {
//             createdAt: {
//               $gte: todayStart,
//               $lte: currentTime
//             }
//           }
//         },
//         {
//           $group: {
//             _id: null,
//             totalWithdrawAmount: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "success"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "reject"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalWithdrawPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "pending"] },
//                       { $eq: ["$payment_gatway", "BINGPAY"] }
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualSuccess: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "success"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] }

//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannual: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] },
//                     { $eq: ["$status", "success"] },
//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualPending: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "pending"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] }

//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             },
//             totalMannualFailed: {
//               $sum: {
//                 $cond: {
//                   if: {
//                     $and: [
//                       { $eq: ["$Req_type", "withdraw"] },
//                       { $eq: ["$status", "reject"] },
//                       { $eq: ["$payment_gatway", "MYPAY"] }

//                     ]
//                   },
//                   then: "$amount",
//                   else: 0
//                 }
//               }
//             }
//           }
//         }

//       ];
//       const [dataResultAll, dataResultToday] = await Promise.all([
//         Transaction.aggregate(pipelineAll),
//         Transaction.aggregate(pipelineToday)
//       ]);

//       io.to(socketId).emit('setwithdrawlAmountAdmin', {
//         status: true,
//         msg: 'success',
//         dataResultAll,
//         dataResultToday
//       })
//       return;
//     } catch (error) {
//       console.error('Error In Fetching Deposite Overview Data:', error);
//       socket.emit('setwithdrawlAmountAdmin', {
//         status: false,
//         message: 'Error In Fetching Dposite Overview Data'
//       });
//       return;
//     }
//   });


// };
//All User Block History
exports.allUserBlockHistory = (socket, io, liveUsers) => {
  if (socket.listenerCount('allUserBlockHistory') > 0) {
    return;
  }
 
    socket.on('allUserBlockHistory', async ({adminId}) => {
      try {
        const users = await User.find({user_type:'User',isBlocked:true}).select(
          "Name Phone isBlocked updatedAt createdAt otpRequests otpConsumed"
        )
        const totalCount = await User.find({user_type:'User',isBlocked:true}).countDocuments();
        socket.emit('setAllUserBlockHistory',{status:true,msg:"success",data:users,totalCount})
      } catch (error) {
        const socketId = liveUsers.get(adminId);
        socket.to(socketId).emit('setAllUserBlockHistory',{status:false,msg:"error",data:null})
      }
    })
};

//Unlock Otp Access
exports.unlockOtp = (socket, io, liveUsers) => {
  if (socket.listenerCount('unlockOtp') > 0) {
    return;
  }
 
    socket.on('unlockOtp', async ({adminId,userId,reason}) => {
      try {
        const socketId = liveUsers.get(adminId);
        const user = await User.findById(userId).select(
          "Name Phone isBlocked updatedAt createdAt otpRequests otpConsumed"
        )
        if(!user){
          io.to(socketId).emit('setUnlockOtp',{status:false,msg:"no user found",data:null});
          return
        }
        user.isBlocked = false;
        user.otpRequests = [];
        user.action_by = adminId;
        user.lastmsg = reason;
        user.actionby_Date = Date.now();
        await user.save();
        const userSocketId = liveUsers.get(userId);
        socket.to(userSocketId).emit('setUserProfile',{status:true,msg:'suceess',data:user})
        socket.emit('setUnlockOtp',{status:true,msg:"success",data:user})
      } catch (error) {
        const socketId = liveUsers.get(adminId);
        socket.to(socketId).emit('setUnlockOtp',{status:false,msg:"error",data:null})
      }
    })
};

//Balance Overview For Wallet Balance And Hold Balance
exports.balanceOverview = (socket, io, liveUsers ,auth) =>{
  if (socket.listenerCount('balanceOverview') > 0) {
    return;
  }
  socket.on('balanceOverview', async ({adminId}) => {
    try {
      const role = auth.get(adminId);
      const socketId = liveUsers.get(adminId)
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
      }
      const today = new Date();
      const todayStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      // const todayEnd = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 1));
      const pipelineAll = await User.aggregate([
        {
          "$group": {
            "_id": null,
            "Wallet_balance": { "$sum": "$Wallet_balance" },
            "hold_balance": { "$sum": "$hold_balance" },
            "withdrawlHoldBalance":{"$sum": "$withdraw_holdbalance"},
            "totalHoldGame": { $sum: { $cond: { if: { $gt: ["$hold_balance",0] }, then: 1, else: 0 } } },
           
          }
        },

      ]);
      const pipelineUpToYesterday = await User.aggregate([
        {
          $match: {
            updatedAt: {
              $lt: todayStart
            }
          }
        },
        {
          "$group": {
            "_id": null,
            "Wallet_balance": { "$sum": "$Wallet_balance" },
            "hold_balance": { "$sum": "$hold_balance" },
            "withdrawlHoldBalance":{"$sum": "$withdraw_holdbalance"}
          }
        }
      ]);
      // condole.log(pipelineUpToYesterday)
      const totalIncludingToday = pipelineAll[0] || { Wallet_balance: 0, hold_balance: 0 ,withdraw_holdbalance: 0 };
      const totalUpToYesterday = pipelineUpToYesterday[0] || { Wallet_balance: 0, hold_balance: 0 ,withdraw_holdbalance: 0};

      // Calculate today's balance changes
      const todayWallet_balance = totalIncludingToday.Wallet_balance - totalUpToYesterday.Wallet_balance;
      const todayHold_balance = totalIncludingToday.hold_balance - totalUpToYesterday.hold_balance;
      const todayWithdrawlHoldBalance= totalIncludingToday.withdraw_holdbalance - totalUpToYesterday.withdraw_holdbalance;
      
      
      
      io.to(socketId).emit('setbalanceOverview', {
        status: true,
        msg: 'success',
        totalData :pipelineAll,
        todayData:{todayWallet_balance,todayHold_balance,todayWithdrawlHoldBalance}
      })
      return;
   
    } catch (error) {
      const socketId = liveUsers.get(adminId);
      io.to(socketId).emit('setbalanceOverview',{status:false,msg:"error",data:null})
    }
  })

};



//Game Overview Data
exports.gameOverview = (socket, io, liveUsers ,auth) =>{
  if (socket.listenerCount('gameOverview') > 0) {
    return;
  }
  socket.on('gameOverview', async ({adminId}) => {
    try {
      const role = auth.get(adminId);
      const socketId = liveUsers.get(adminId)
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
      }
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
      const currentTime = new Date(); // Current time
      const pipelineAll = await games.aggregate([
        {
          $group: {
            _id: null,
            totalGame: { $sum: 1 },
            sucessGame: {$sum: {
              $cond: {
                if: {
                   $eq: ["$Status", "completed"] 
                },
                then: 1,
                else: 0
              }
            }  },
            cancelledGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "cancelled"] 
                 
                },
                then: 1,
                else: 0
              }
            }  }
          }
        }

      ]);
      const pipelineToday = await games.aggregate([
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              $lte: currentTime
            }
          }
        },
        {
          $group: {
            _id: null,
            totalGame: { $sum: 1 },
            sucessGame: {$sum: {
              $cond: {
                if: {
                   $eq: ["$Status", "completed"] 
                },
                then: 1,
                else: 0
              }
            }  },
            cancelledGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "cancelled"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
           
          
          }
        }
      ]);
      const pipelineRunningAll = await runningGame.aggregate([
        {
          $group: {
            _id: null,
            newGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "new"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
            pendingGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "pending"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
            runningGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "running"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
            conflictGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "conflict"] 
                 
                },
                then: 1,
                else: 0
              }
            }  }
          }
        }

      ]);
      const pipelineRunningToday = await runningGame.aggregate([
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              $lte: currentTime
            }
          }
        },
        {
          $group: {
            _id: null,
            newGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "new"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
            pendingGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "pending"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
            runningGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "running"] 
                 
                },
                then: 1,
                else: 0
              }
            }  },
            conflictGame: {$sum: {
              $cond: {
                if: {
                  
                  $eq: ["$Status", "conflict"] 
                 
                },
                then: 1,
                else: 0
              }
            }  }
          }
        }
      ]);
        
      io.to(socketId).emit('setgameOverview', {
        status: true,
        msg: 'success',
        totalData :pipelineAll,
        todayData:pipelineToday,
        totalRunningdata :pipelineRunningAll,
        todayRunningData:pipelineRunningToday
      })
      return;
    } catch (error) {
      const socketId = liveUsers.get(adminId);
      io.to(socketId).emit('setgameOverview',{status:false,msg:"error",data:null})
    }
  })

};


exports.lockOtp = (socket, io, liveUsers) => {
  if (socket.listenerCount('lockOtp') > 0) {
    return;
  }
 
    socket.on('lockOtp', async ({adminId,userId,reason}) => {
      try {
        const socketId = liveUsers.get(adminId);
        const user = await User.findOne({user_type:'User',isBlocked:false,_id:userId}).select(
          "Name Phone isBlocked updatedAt createdAt otpRequests otpConsumed"
        )
        if(!user){
          io.to(socketId).emit('setLockOtp',{status:false,msg:"no user found",data:null});
          return
        }
        user.isBlocked = true;
        user.action_by = adminId;
        user.lastmsg = reason;
        user.actionby_Date = Date.now();
        await user.save();
        const userSocketId = liveUsers.get(userId);
        socket.to(userSocketId).emit('setUserProfile',{status:true,msg:'suceess',data:user})
        socket.emit('setLockOtp',{status:true,msg:"success",data:user})
      } catch (error) {
        const socketId = liveUsers.get(adminId);
        socket.to(socketId).emit('setLockOtp',{status:false,msg:"error",data:null})
      }
    })
}


//Admin Permission  ....(Api to Update Agent Permission Array As Status False)
exports.adminUpdateAdminPermission = (socket, io, liveUsers ,auth) => {
  if (socket.listenerCount('adminUpdateAdminPermission') > 0) {
    return;
  }
  try {
    socket.on('adminUpdateAdminPermission', async ({ adminId, id , permissionStatus}) => {
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
      }
      const permissionNames = [
        'dashboard', 'earning', 'allAdmins', 'newAdmin', 'allUsers',
        'newUser', 'pendingKyc', 'completedKyc', 'rejectKyc', 'allChallenge',
        'completedChallenge', 'conflictChallenge', 'cancelledChallenge', 'runningChallenge',
        'newChallenge', 'addPenalty', 'addBonus', 'depositHistory', 'withdrawlHistory',
        'allWithdrawlReq', 'DepositeManual', 'pages', 'bonusHistory', 'bonusReport',
        'withdrawalReport', 'depositReport', 'penaltyReport', 'supportChat', 'pushNotification',
        'updateLegalData','perDayReferralEarning' , 'perDayReferralReedemEarning','completeKycReport', 'blockedUser','unblockedUser',
        'adminEarningReport','reports' ,'gamesList', 'addNewGame', 'websiteSetting', 'settings', 'gamesDetails', 'transactions' ,
        'users' ,'addNewAgent', 'allAgents', 'agents', 'home','userOverview', 'totalAgents', 'totalUser', 'totalActiveUser',
         'totalInActiveUser' , 'totalBlockedUser', 'commissionOverview' , 'totalCommission' , 'totalDepositAmount', 'totalPenalty',
          'totalBonus', 'totalWithdrawalAmount', 'totalReferralReedem', 'totalReferralWalletBalance' , 'gamesOverview' , 'totalGames' ,
           'totalSuccessGame', 'totalCancelledGame' , 'totalPendingGames' , 'depositOverview' , 'totalGatewayDeposit' , 'totalGatewayReverse' ,
            'depositRequestOverview','totalConflictGames','payoutSummary','revenue','bankDetails','withdrawlRequestOverview','totalWithdrawRequest','withdrawSuccessRequest',
            'withdrawPendingRequest','withdrawCancelRequest','withdrawholdBalance','userMobile','dashGraph','otpLockedUserReport',
            'otpUnlockedUserReport','inactiveUserReport','lockedUser','pageSetting','editCommission'
      ];

      const permissions = permissionNames.map(permission => ({ Permission: permission, Status: false }));
      // Find the user by ID

      // Toggle the "active" field between true and false
      // const isActive = permissionStatus;

      // Update the user with the new "active" field value
      if(!permissionStatus){
        const data = await User.findByIdAndUpdate(id,{ Permissions :[] },{ new: true });
        io.to(socketId).emit('setadminUpdateAdminPermission', {
          status: true,
          message: "Successfully Updated The Permission Status",
          data
        });
        const userSocketId = liveUsers.get(data?._id.toString());
        io.to(userSocketId).emit('setUserProfile',responseCb(true,'success',data));
        return;
      }else{
      const data = await User.findByIdAndUpdate(id, { Permissions: permissions, active: true }, { new: true });
      io.to(socketId).emit('setadminUpdateAdminPermission', {
        status: true,
        message: "Successfully Updated The Permission Status",
        data
      });
      const userSocketId = liveUsers.get(data?._id.toString());
      io.to(userSocketId).emit("setUserProfile",responseCb(true,'success',data));
      return;
      }
      
    })

  } catch (error) {
    console.error('Error In Update The Agent Permission:', error);
    socket.emit('adminUpdateAdminPermissionError', {
      status: false,
      message: 'Error In Update The Agent Permission:',
    });

  }

}


//Active and Inactove Overview Data
exports.activeInactivedata = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('activeInactivedata') > 0) {
    return;
  }

  socket.on('activeInactivedata', async ({ adminId }) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setactiveInactivedata', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    const currentDate = new Date();
    const twentyDaysAgo = new Date(currentDate);
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    try {
      // Define indexes if not already created
      
      
      const start = Date.now();

      const [dataResultAll, dataResultToday] = await Promise.all([
        User.aggregate([
          {
            $lookup: {
              from: "games",
              localField: "_id",
              foreignField: "Created_by",
              as: "games"
            }
          },
          { $unwind: { path: "$games", preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: null,
              activeUser: { $sum: { $cond: { if: { $and: [{ $eq: ["$user_type", "User"] }, { $gte: ["$games.updatedAt", twentyDaysAgo] }] }, then: 1, else: 0 } } },
              inactiveUser: { $sum: { $cond: { if: { $and: [{ $eq: ["$user_type", "User"] }, { $lt: ["$games.updatedAt", twentyDaysAgo] }] }, then: 1, else: 0 } } },
            }
          }
        ]).exec(),
        User.aggregate([
          {
            $match: {
              createdAt: { $gte: todayStart }
            }
          },
          {
            $lookup: {
              from: "games",
              localField: "_id",
              foreignField: "Created_by",
              as: "games"
            }
          },
          { $unwind: { path: "$games", preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: null,
              activeUser: { $sum: { $cond: { if: { $and: [{ $eq: ["$user_type", "User"] }, { $lte: ["$games.updatedAt", twentyDaysAgo] }] }, then: 1, else: 0 } } },
              inactiveUser: { $sum: { $cond: { if: { $and: [{ $eq: ["$user_type", "User"] }, { $gt: ["$games.updatedAt", twentyDaysAgo] }] }, then: 1, else: 0 } } },
            }
          }
        ]).exec()
      ]);

      const end = Date.now();

      io.to(socketId).emit('setactiveInactivedata', {
        status: true,
        msg: 'success',
        dataResultAll,
        dataResultToday
      });
    } catch (error) {
      console.error('Error In Fetching User Overview Data:', error);
      socket.to(socketId).emit('activeInactivedataError', {
        status: false,
        message: 'Error In Fetching User Overview Data'
      });
    }
  });
};


//Admin Earning 
exports.adminEarningOverview = (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('adminEarningOverview') > 0) {
    return;
  }
  try {
    socket.on('adminEarningOverview', async ({ adminId }) => {
      const role = auth.get(adminId);
      const socketId = liveUsers.get(adminId)
      if (role !== 'Admin' && role !== 'Agent') {
        socket.to(socketId).emit('setadminEarningOverview', { status: false, msg: "Unauthorized", data: null });
        return;
      }
      const today = new Date();
      const todayStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      const todayEnd = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 1));
      

      const piplineAll = await adminEaring.aggregate([
        {
          "$group": {
            "_id": null,
            "totalEarning": { "$sum": "$Ammount" },
          }
        },
      ]);

      const pipelineToday = await adminEaring.aggregate([
        {
          $match: {
            createdAt: {
              $gte: todayStart,
              $lt: todayEnd
            }
          }
        },
        {
          "$group": {
            "_id": null,
            "totalEarning": { "$sum": "$Ammount" },
          }
        },
      ]);

    

      // res.status(200).send(globalData);
      io.to(socketId).emit('setadminEarningOverview', {
        status: true,
        msg: 'success',
        'commAllData': piplineAll,
        'commTodayData': pipelineToday,
      })
      return;
    })
  } catch (error) {
    console.error('Error In Fetching admin earning Overview Data:', error);
    socket.emit('adminEarningOverviewError', {
      status: false,
      message: 'Error In Fetching Admin Earning Data'
    });
  }

}

exports.gameHoldBalance = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('gameHoldBalance') > 0) {
    return;
  }

  socket.on('gameHoldBalance', async ({ adminId }) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setGameHoldBalance', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    try {
      // Get the start of today in UTC
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
      const currentTime = new Date(); // Current time

      // Get the start of tomorrow in UTC
    

      const todayQuery = { Status: { $in: ["running", "conflict", "pending"] }, createdAt: { $gte: todayStart, $lt: currentTime } };
      const totalQuery = { Status: { $in: ["running", "conflict", "pending"] } };

      const todayQuery1 = {
        $and: [
          {
            $or: [
              { Req_type: "deposit", status: "paid",payment_gatway:"MANNUAL" },
              { Req_type:"bonus"}
            ]
          },
          {
            createdAt: { $gte: todayStart, $lte: currentTime }
          }
        ]
      };

      const todayQuery2 = {
        $and: [
          { Req_type: "penalty" },
          { createdAt: { $gte: todayStart, $lte: currentTime } }
        ]
      };

      

      const [todayGames, totalGames, todayDeposit ,todayPenalty] = await Promise.all([
        runningGame.find(todayQuery),
        runningGame.find(totalQuery),
        Transaction.find(todayQuery1),
        Transaction.find(todayQuery2)

      ]);

      

      const todayHoldBalance = todayGames.reduce((sum, game) => sum + game.Game_Ammount * 2, 0);
      const todayDepositeBallance = todayDeposit.reduce((sum, transaction) => sum + transaction.amount, 0);
      const totalHoldBalance = totalGames.reduce((sum, game) => sum + game.Game_Ammount * 2, 0);
      const todayPenaltyBallance = todayPenalty.reduce((sum, transaction) => sum + transaction.amount, 0);

      const todayWalletBallance = todayDepositeBallance - todayPenaltyBallance
      
      socket.emit('setGameHoldBalance', {
        status: true,
        msg: "success",
        data: { todayHoldBalance, totalHoldBalance, todayWalletBallance }
      });
    } catch (error) {
      console.error("Error calculating hold balance:", error);
      socket.emit('setGameHoldBalance', { status: false, msg: "Error calculating hold balance", data: null });
    }
  });
};

//Admin Game Status  ....(Api to Update Game Status Array As Status False To User)
exports.gamesPermission = (socket, io, liveUsers ,auth) => {
  if (socket.listenerCount('gamesPermission') > 0) {
    return;
  }
  try {
    socket.on('gamesPermission', async ({ adminId, id , gameStatus}) => {
      const socketId = liveUsers.get(adminId);
      const role = auth.get(adminId);
      if(role !== 'Admin' && role !== 'Agent'){
        socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
      }
      const gameTy = await gameType.findOne({Game:"ludo"})
      const gameNames = gameTy.variant
                .map(game => game.variant_type);
     

      const games = gameNames.map(game => ({ game: game, status: game === 'ludoClassicManual' ? true : false }));
     

      // Update the user with the new "active" field value
      if(!gameStatus){
        const data = await User.findByIdAndUpdate(id,{ games :[] },{ new: true });
        io.to(socketId).emit('setgamesPermission', {
          status: true,
          message: "Successfully Updated The Game Status",
          data
        });
        const userSocketId = liveUsers.get(data?._id.toString());
        io.to(userSocketId).emit('setUserProfile',responseCb(true,'success',data));
        return;
      }else{
      const data = await User.findByIdAndUpdate(id, { games: games, }, { new: true });
      io.to(socketId).emit('setgamesPermission', {
        status: true,
        message: "Successfully Updated The Games Status",
        data
      });
      const userSocketId = liveUsers.get(data?._id.toString());
      io.to(userSocketId).emit("setUserProfile",responseCb(true,'success',data));
      return;
      }
      
    })

  } catch (error) {
    console.error('Error In Update The Agent Permission:', error);
    socket.emit('setgamesPermission', {
      status: false,
      message: 'Error In Update The Game Status:',
    });

  }

};


//Give Permission To Specific Games
exports.gamePermissionToUser = (socket, io, liveUsers) => {
  if (socket.listenerCount('gamePermissionToUser') > 0) {
    return;
  }
  socket.on('gamePermissionToUser', async ({ adminId, id, Status }) => {
      try {
      const socketId = liveUsers.get(adminId)
      const data = await User.findOneAndUpdate(
        { 'games._id': id },
        { 'games.$.status': Status },
        {new : true}
      ).select('-Password -Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Phone');
      io.to(socketId).emit('setgamePermissionToUser', {
        status: true,
        msg: "SucessFully Updated The Status",
        data
      });
      const userSocketId = liveUsers.get(data?._id.toString());
      io.to(userSocketId).emit('setUserProfile',responseCb(true,'success',data));
      return;
    } catch (error) {
      console.error('Error In Update User Game Permission:', error);
      socket.emit('setgamePermissionToUser', {
        status: false,
        message: 'Error In Update User Game Permission',
      });
    }

    })
 
};

exports.depositMannualReqAdmin = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('depositMannualReqAdmin') > 0) {
    return;
  }

  socket.on('depositMannualReqAdmin', async ({ adminId }) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setDepositMannualReqAdmin', { status: false, msg: "Unauthorized", data: null });
      return;
    }
    const txn = await Transaction.find({status:'pending',payment_gatway:"MANNUAL",Req_type:"deposit"}).populate('User_id');

    if(!txn){
      socket.to(socketId).emit('setDepositMannualReqAdmin', { status: false, msg: "No data Found", data: null });
      return;
    }

    socket.emit('setDepositMannualReqAdmin', { status: true, msg: "success", data: txn });
    return;

  });
};

// Assuming these are already defined somewhere in your project bootstrap:
// const mongoose = require('mongoose');
// const Transaction = mongoose.model('Transaction'); // your Transaction schema
// const User = mongoose.model('User');               // your User schema

// (Optional, global) Let Mongoose try to cast in aggregations, but we still cast explicitly below.
// mongoose.set('castAggregation', true);

exports.depositMannualHistory = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('depositMannualHistory') > 0) return;

  socket.on('depositMannualHistory', async ({ adminId, _limit, page, _q, recordId }) => {
    const tz = "Asia/Kolkata"; 
    let socketId = null;

    try {
      const role = auth.get(adminId);
      socketId = liveUsers.get(adminId);

      if (role !== 'Admin' && role !== 'Agent') {
        socket.to(socketId).emit('setDepositMannualHistory', { status: false, msg: "Unauthorized", data: null });
        return;
      }

      const PAGE_SIZE = Number.parseInt(_limit, 10) || 100;
      const currentPage = Math.max(Number.parseInt(page, 10) || 1, 1);
      const searchq = _q || '';

      const stringFields = Object.keys(Transaction.schema.paths).filter((key) => {
        const field = Transaction.schema.paths[key];
        return field?.instance === 'String' || field instanceof mongoose.Schema.Types.String;
      });

      const orSearch = searchq
        ? stringFields.map((k) => ({ [k]: { $regex: searchq, $options: 'i' } }))
        : [];

      // ✅ Fixed recordId filter with ObjectId casting
      let actionByFilter = {};
      if (recordId) {
        if (mongoose.Types.ObjectId.isValid(recordId)) {
          actionByFilter = { action_by: new mongoose.Types.ObjectId(recordId) };
        } else {
          actionByFilter = { action_by: recordId };
        }
      }

      const userColl = mongoose.model('User').collection.name;

      const baseMatch = {
        Req_type: "deposit",
        payment_gatway: { $in: ["BUSTTO", "MANNUAL"] },
        status: { $ne: "pending" },
        ...actionByFilter
      };

      const pipeline = [
        { $match: baseMatch },
        ...(orSearch.length ? [{ $match: { $or: orSearch } }] : []),

        {
          $facet: {
            meta: [{ $count: "total" }],
            data: [
              { $sort: { updatedAt: -1 } },
              { $skip: PAGE_SIZE * (currentPage - 1) },
              { $limit: PAGE_SIZE },

              // ✅ Add IST Date String
              {
                $addFields: {
                  updatedAtIST: {
                    $dateToString: {
                      date: "$updatedAt",
                      format: "%Y-%m-%d %H:%M:%S",
                      timezone: tz
                    }
                  }
                }
              },

              // Populate User_id -> Phone, Name
              {
                $lookup: {
                  from: userColl,
                  let: { uid: "$User_id" },
                  pipeline: [
                    { $match: { $expr: { $eq: ["$_id", "$$uid"] } } },
                    { $project: { Phone: 1, Name: 1 } }
                  ],
                  as: "User_id"
                }
              },
              { $unwind: { path: "$User_id", preserveNullAndEmptyArrays: true } },

              // Populate action_by -> Name, user_type
              {
                $lookup: {
                  from: userColl,
                  let: { aid: "$action_by" },
                  pipeline: [
                    { $match: { $expr: { $eq: ["$_id", "$$aid"] } } },
                    { $project: { Name: 1, user_type: 1 } }
                  ],
                  as: "action_by"
                }
              },
              { $unwind: { path: "$action_by", preserveNullAndEmptyArrays: true } },
            ]
          }
        },
        {
          $project: {
            total: { $ifNull: [{ $arrayElemAt: ["$meta.total", 0] }, 0] },
            data: 1
          }
        }
      ];

      const [agg] = await Transaction.aggregate(pipeline).allowDiskUse(true);
      const total = agg?.total || 0;
      const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
      const txn = agg?.data || [];

      if (!txn.length) {
        socket.to(socketId).emit('setDepositMannualHistory', {
          status: false,
          msg: "No data Found",
          data: null
        });
        return;
      }

      socket.emit('setDepositMannualHistory', {
        status: true,
        msg: "success",
        totalPages,
        currentPage,
        totalEntries: total,
        totalPages, // unchanged
        data: txn
      });

    } catch (err) {
      if (!socketId) socketId = liveUsers.get(adminId);
      socket.to(socketId).emit('setDepositMannualHistory', {
        status: false,
        msg: "Technical issue",
        data: null,
        error: err?.message
      });
    }
  });
};







exports.depositMannualHistoryUser = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('depositMannualHistoryUser') > 0) {
    return;
  }

  socket.on('depositMannualHistoryUser', async ({ adminId ,userId ,_limit, page, _q}) => {
    try{
    const PAGE_SIZE = parseInt(_limit) || 10;
    const searchq = _q || '';
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setDepositMannualHistoryUser', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    let query = {
      $and: [{
        Req_type:"deposit",payment_gatway:"MANNUAL",status:{$ne:"pending"},User_id:userId
      }]
    };

    if (searchq) {
      const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
    };

    const total = await Transaction.countDocuments(query);
    const totalPages = Math.ceil(total / PAGE_SIZE);

    const txn = await Transaction.find(query)
    .populate({path:"User_id",select:"Phone Name"})
    .populate("action_by", 'Name user_type')
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({ "createdAt": -1 })
    .lean();


    if(!txn){
      socket.to(socketId).emit('setDepositMannualHistoryUser', { status: false, msg: "No data Found", data: null });
      return;
    }

    io.to(socketId).emit('setDepositMannualHistoryUser', { status: true,
    msg: "success",
    totalPages: totalPages,
    currentPage: page,
    totalEntries: total,
    data: txn
   });
    return;
} catch (error) {
  console.error('Error fetching Deposite Mannual History:', error);
  socket.to(socketId).emit('setDepositMannualHistoryUser', { message: 'Error fetching Deposite Mannual History' });
}
  });
};


exports.withdrawReqMannualUpi = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('withdrawReqMannualUpi') > 0) {
    return;
  }

  socket.on('withdrawReqMannualUpi', async ({userId,upiId,Name}) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(userId);

    const txn = await Transaction.find({status: {$ne: 'pending'}, payment_gateway: "MANUAL",Req_type:"deposit"});

    if(!txn){
      socket.to(socketId).emit('setDepositMannualHistoryUser', { status: false, msg: "No data Found", data: null });
      return;
    }

    socket.emit('setDepositMannualHistoryUser', { status: true, msg: "success", data: txn });
    return;

  });
};

//Deposite Mannual Request Admin
exports.depositMannualReqAdmin = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('depositMannualReqAdmin') > 0) {
    return;
  }

  socket.on('depositMannualReqAdmin', async ({ adminId }) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setDepositMannualReqAdmin', { status: false, msg: "Unauthorized", data: null });
      return;
    }
    const txn = await Transaction.find({status:'pending',payment_gatway:"MANNUAL",Req_type:"deposit"}).populate('User_id');

    if(!txn){
      socket.to(socketId).emit('setDepositMannualReqAdmin', { status: false, msg: "No data Found", data: null });
      return;
    }

    socket.emit('setDepositMannualReqAdmin', { status: true, msg: "success", data: txn });
    return;

  });
};


//Deposite Mannual Payment Pending
exports.depositMannualPaymentPending = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('depositMannualPaymentPending') > 0) {
    return;
  }

  socket.on('depositMannualPaymentPending', async ({ adminId,_limit, page, _q }) => {
    const PAGE_SIZE = parseInt(_limit) || 10;
    const searchq = _q || '';
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setDepositMannualPaymentPending', { status: false, msg: "Unauthorized", data: null });
      return;
    }
    let query = {
      $and: [{
        status: 'pending',Req_type:"deposit",payment_gatway:"MANNUAL"
      }]
    };

    if (searchq) {
      const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
    };

    const total = await Transaction.countDocuments(query);
    const totalPages = Math.ceil(total / PAGE_SIZE);

    const txn = await Transaction.find(query)
    .populate({path:"User_id", select:"Name Phone"})
    .populate('action_by',"Name user_type")
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({updatedAt:-1})
    .lean();
   


    if(!txn){
      socket.to(socketId).emit('setDepositMannualPaymentPending', { status: false, msg: "No data Found", data: null });
      return;
    }

    io.to(socketId).emit('setDepositMannualPaymentPending', { 
      status: true,
       msg: "success", 
       totalPages: totalPages,
       currentPage: page,
       totalEntries: total,
       data: txn });
    return;

  });
};

//Deposite Manual Delete...
exports.depositMannualDelete = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('depositMannualDelete') > 0) return;

  socket.on('depositMannualDelete', async ({ adminId, txn_id }) => {
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setDepositMannualDelete', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    const session = await mongoose.startSession();
    try {
      let deletedTxn = null;

      await session.withTransaction(async () => {
        // Acquire lock to prevent concurrent confirm
        const locked = await Transaction.findOneAndUpdate(
          { _id: txn_id, status: 'pending', lock: false },
          { $set: { lock: true } },
          { new: true, session }
        );

        if (!locked) {
          // Either not found, or not pending, or already locked by confirm flow
          throw new Error("Transaction cannot be deleted now");
        }

        // Delete Temp first (if present)
        await Temp.deleteOne({ txn_id }, { session });

        // Delete the transaction
        await Transaction.deleteOne({ _id: txn_id }, { session });

        deletedTxn = locked;
      });

      if (!deletedTxn) {
        socket.to(socketId).emit('setDepositMannualDelete', { status: false, msg: "No data Found", data: null });
        return;
      }

      socket.emit('setDepositMannualDelete', { status: true, msg: "success", data: deletedTxn });
    } catch (err) {
      if (err && err.message === "Transaction cannot be deleted now") {
        socket.to(socketId).emit('setDepositMannualDelete', { status: false, msg: err.message, data: null });
      } else {
        console.error(err);
        socket.to(socketId).emit('setDepositMannualDelete', { status: false, msg: "Internal Error", data: null });
      }
    } finally {
      await session.endSession();
    }
  });
};


// withdawl Manual History
exports.withdrawMannualHistory = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('withdrawMannualHistory') > 0) {
    return;
  }

  socket.on('withdrawMannualHistory', async ({ adminId,_limit, page, _q  }) => {
    const PAGE_SIZE = parseInt(_limit) || 10;
    const searchq = _q || '';
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setWithdrawMannualHistory', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    let query = {
      $and: [
        { payment_gatway: "MANNUAL" },
        { Req_type: "withdraw" }
      ]
    };

    if (searchq) {
      const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
    };

    const total = await Transaction.countDocuments(query);
    const totalPages = Math.ceil(total / PAGE_SIZE);
    const txn = await Transaction.find(query)
    .populate({path:"User_id", select:"Phone Name upi_id account_number ifsc_code"})
    .populate("action_by","Name user_type")
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({createdAt:-1})
    .lean();
    


    if(!txn){
      socket.to(socketId).emit('setWithdrawMannualHistory', { status: false, msg: "No data Found", data: null });
      return;
    }
   
    io.to(socketId).emit('setWithdrawMannualHistory', { 
    status: true,
    msg: "success",
    totalPages: totalPages,
    currentPage: page,
    totalEntries: total,
    data: txn 
  });
    return;

  });
};

//Withdrawl Manual History For Specific User
exports.withdrawMannualHistoryUser = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('withdrawMannualHistoryUser') > 0) {
    return;
  }

  socket.on('withdrawMannualHistoryUser', async ({ adminId ,userId}) => {
    try{
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setWithdrawMannualHistoryUser', { status: false, msg: "Unauthorized", data: null });
      return;
    }
    const txn = await Transaction.find({status: {$ne: 'pending'}, payment_gatway: "MANNUAL",Req_type:"withdraw",User_id:userId}).populate("User_id","Name Phone").populate("action_by","Name user_type");

    if(!txn){
      socket.to(socketId).emit('setWithdrawMannualHistoryUser', { status: false, msg: "No data Found", data: null });
      return;
    }

    io.to(socketId).emit('setWithdrawMannualHistoryUser', { status: true, msg: "success", data: txn });
    return;
  } catch (error) {
    console.error('Error fetching withdraw Mannual History:', error);
    socket.to(socketId).emit('setWithdrawMannualHistoryUser', { message: 'Error fetching withdraw Mannual History' });
  }
  });
};

//withdrawl Manual Payment Pending 
exports.withdrawMannualPaymentPending = (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('withdrawMannualPaymentPending') > 0) {
    return;
  }

  socket.on('withdrawMannualPaymentPending', async ({ adminId,_limit, page, _q }) => {
    const PAGE_SIZE = parseInt(_limit) || 10;
    const searchq = _q || '';
    const role = auth.get(adminId);
    const socketId = liveUsers.get(adminId);
    
    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setWithdrawMannualPaymentPending', { status: false, msg: "Unauthorized", data: null });
      return;
    }
    let query ={
      $and: [{
        status: 'pending',Req_type:"withdraw",payment_gatway:"MYPAY" 
      }]
    }

    if (searchq) {
      const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
      });
      query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
    };

    const total = await Transaction.countDocuments(query);
    const totalPages = Math.ceil(total / PAGE_SIZE);

    const txn = await Transaction.find(query)
    .populate('User_id',"Name Phone upi_id account_number ifsc_code qr_name qr_image holder_name")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .sort({ "createdAt": -1 })
    .lean();


    if(!txn){
      socket.to(socketId).emit('setWithdrawMannualPaymentPending', { status: false, msg: "No data Found", data: null });
      return;
    }

    socket.emit('setWithdrawMannualPaymentPending', { status: true, 
    msg: "success",
    totalPages: totalPages,
    currentPage: page,
    totalEntries: total,
    data: txn
   });
    return;

  });
};

//New User List
exports.newAllUserList = async (socket, io, liveUsers, auth) => {
  if (socket.listenerCount('newAllUserList') > 0) return;

  socket.on('newAllUserList', async ({ adminId, _limit, page, searchValue, _q }) => {
    const searchq = _q || '';
    const PAGE_SIZE = parseInt(_limit, 10) || 10;
    const socketId = liveUsers.get(adminId);
    const role = auth.get(adminId);

    if (role !== 'Admin' && role !== 'Agent') {
      socket.to(socketId).emit('setnewAllUserList', { status: false, msg: "Unauthorized", data: null });
      return;
    }

    // ✅ Filter users created *today only*
    const startOfToday = moment().startOf('day').toDate();
    const endOfToday = moment().endOf('day').toDate();

    let matchConditions = {
      user_type: "User",
      createdAt: { $gte: startOfToday, $lte: endOfToday }
    };

    // Apply search filters
    if (searchValue) {
      if (searchValue === "mismatchValue") {
        matchConditions.mismatchValue = { $gt: 0 };
      } else if (searchValue === "hold_balance") {
        matchConditions.hold_balance = { $gt: 0 };
      } else {
        matchConditions.$or = [
          { userStatus: searchValue },
          { verified: searchValue },
          { Name: { $regex: searchValue, $options: 'i' } }
        ];
      }
    } else if (searchq) {
      const searchNumber = Number(searchq);
      matchConditions.$or = [
        { Name: { $regex: searchq, $options: 'i' } },
        { Phone: isNaN(searchNumber) ? 0 : searchq }
      ];
    }

    try {
      const [data, total] = await Promise.all([
        User.find(matchConditions)
          .where('user_type').ne('Admin')
          .populate('action_by', 'Name Phone user_type')
          .select('updatedAt Name Phone Wallet_balance hold_balance lastmsg verified user_type Referred_By wonAmount loseAmount totalDeposit referral_earning totalBonus totalWithdrawl referral_wallet withdraw_holdbalance totalPenalty referral userStatus isLudoKing mismatchValue games')
          .sort({ updatedAt: -1 })
          .skip(PAGE_SIZE * (page - 1))
          .limit(PAGE_SIZE)
          .lean(),
        User.countDocuments(matchConditions)
      ]);

      const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

      io.emit('setnewAllUserList', {
        status: true,
        msg: "success",
        totalPages,
        currentPage: page,
        totalEntries: total,
        data
      });
    } catch (error) {
      console.error('Error fetching today’s Users list:', error);
      socket.to(socketId).emit('setnewAllUserList', { message: 'Error fetching today’s Users list' });
    }
  });
};


//Hold Balance Overview
exports.holdBalanceOverview = (socket, io, liveUsers,auth) => {
  if (socket.listenerCount('holdBalanceOverview') > 0) {
    return;
  }
  try {
    socket.on('holdBalanceOverview', async ({ adminId }) => {
      const role = auth.get(adminId);
      const socketId = liveUsers.get(adminId)
      if (role !== 'Admin' && role !== 'Agent') {
        socket.to(socketId).emit('setholdBalanceOverview', { status: false, msg: "Unauthorized", data: null });
        return;
      }
      const today = new Date()
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0); // Start of the day at 12 AM
      const currentTime = new Date(); // Current time
      

      const piplineAll = await User.aggregate([
        {
          "$group": {
            "_id": null,
            totalHoldGame: { $sum: { $cond: { if: { $gt: ["$hold_balance",0] }, then: 1, else: 0 } } },
            totalwithdrawlHoldBalance: { $sum: { $cond: { if: { $gt: ["$withdraw_holdbalance",0] }, then: 1, else: 0 } } },
          }
        },
      ]);

      const pipelineToday = await User.aggregate([
        {
          $match: {
            updatedAt: {
              $gte: todayStart,
              $lte: currentTime
            }
          }
        },
        {
          "$group": {
            "_id": null,
            totalHoldGame: { $sum: { $cond: { if: { $gt: ["$hold_balance",0] }, then: 1, else: 0 } } },
            totalwithdrawlHoldBalance: { $sum: { $cond: { if: { $gt: ["$withdraw_holdbalance",0] }, then: 1, else: 0 } } },
          }
        },
      ]);

    

      // res.status(200).send(globalData);
      io.to(socketId).emit('setholdBalanceOverview', {
        status: true,
        msg: 'success',
        'Data': piplineAll,
        'TodayData': pipelineToday,
      })
      return;
    })
  } catch (error) {
    console.error('Error In Hold Balance Overview Data:', error);
    socket.emit('setholdBalanceOverview', {
      status: false,
      message: 'Error In Fetching Admin Earning Data'
    });
  }

}



































