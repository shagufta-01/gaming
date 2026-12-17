const User = require('../../schema/user');
const activity = require('../../schema/activity');
const axios = require('axios');
const Temp = require('../../schema/temp/temp');
const ReferralHis = require('../../schema/referral');
const Transaction = require('../../schema/transaction/transaction')
const profanity = require('profanity-hindi')
const {todayDate,validateEmail, responseCb} = require('../../utils/commonService');
const Global_t_data = require('../../schema/transaction/globalTempData');
const User_t_data = require('../../schema/transaction/userTempData');
const TdsEarn = require('../../schema/tdsDeduction')
const Settings = require('../../schema/settings')


exports.userProfile = (socket,io,liveUsers) => {
    if (socket.listenerCount('userProfile') > 0) {
        return;
    }
    socket.on('getUserProfile',async (id)=>{
        if (!id) return;
        const data = await User.findById(id).select('-Password -firebaseToken -otpRequests -otpConsumed -otp -rzp_contact -rzp_fund_acc -tokens -otpMobile')
        const socketId = liveUsers.get(id);
        const target = socketId ? io.to(`${socketId}`) : socket;
        target.emit("setUserProfile",responseCb(true,"success",data));
    });
};

exports.txnHistory = (socket,io,liveUsers) => {
    if (socket.listenerCount('txnHistory') > 0) {
        return;
    }
    socket.on('userTxnHistory',async (id,que)=>{
        const socketId = liveUsers.get(que.adminId ? que.adminId:id);
        let query = { user: id };
        if (que.type === 'withdraw') {
            query['Req_type'] = 'withdraw';
        }
        if (que.type === 'deposit') {
            query['Req_type'] = 'deposit';
        }
        if (que.type === 'bonus') {
            query['Req_type'] = 'bonus';
        }
        if (que.type === 'ludo') {
            query['Req_type'] = 'game';
        }
        const page = parseInt(que.page) || 1;
        const limit = parseInt(que._limit) || 10;
        const skip = (page - 1) * limit;
        const [trans, totalEntries] = await Promise.all([
            Temp.find(query)
                .populate('user').populate({path:"battleId",model:"Game",
                populate: {
                    path: "Accepetd_By",
                    model: "User",
                    select:"Name"
                },
                populate: {
                    path: "Created_by",
                    model: "User",
                    select:"Name"
                },
            }
            ).populate("txn_id")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Temp.countDocuments(query)
        ]);
    
        if (!trans || trans.length === 0) {
            socketId && io.to(socketId).emit('setUserTxnHistory',responseCb(false, "No data Found", null));
            return
        }
    
        const totalPages = Math.ceil(totalEntries / limit);
        const currentPage = page;
    
        let resp = {
            status: true,
            msg: 'success',
            data: trans,
            totalEntries: totalEntries,
            totalPages: totalPages,
            currentPage: currentPage
        }
        socketId && io.to(socketId).emit('setUserTxnHistory',resp);
    })
};

exports.userRefHistory = (socket,io,liveUsers) => {
    if (socket.listenerCount('userRefHistory') > 0) {
        return;
    }
    socket.on('userRefHistory',async (id,ref)=>{
        const socketId = liveUsers.get(id);
        const data = await ReferralHis.find({ referral_code: ref }).populate("earned_from", 'Name Phone Email').sort({ createdAt: -1 })
        socketId && io.to(socketId).emit('setUserRefHistory',responseCb(true,'success',data));
    })
};

exports.updateUserProfile = (socket,io,liveUsers) => {
    if (socket.listenerCount('updateUserProfile') > 0) {
        return;
    }
    socket.on('updateProfile',async (id,body)=>{
        // const data = await User.findById(id);
        for (const [user, socketId] of liveUsers.entries()) {
            if (user === id) {
            
            const addActivity1 = new activity({
                User_id: id,
                Req_type: "withdrawal",
                txn_msg: "user edit by self : " + id + ", new details: " + JSON.stringify(body),
                actionBy: id,
                ip: socket.remoteAddress,
                createdAt: todayDate(),
            });
          
            await addActivity1.save();
          
            if (body.referral) {
                const currentUser = await User.findById(id);
                const Exist = await User.find({ referral_code: body.referral });
                if (Exist.length === 1 && currentUser.referral_code !== body.referral) {
                   const userData = await User.findByIdAndUpdate(id, body, { new: true });
                    socketId && io.to(`${socketId}`).emit('setUserProfile',{status:true,msg:"referal apllied",data:userData});
                    return;
                } else if (Exist.length === 1 && currentUser.referral_code === body.referral) {
                    socketId && io.to(`${socketId}`).emit('setUserProfile',{status:false,msg:"You cannot apply your own referral code"});
                    return;
                } else {
                    socketId && io.to(`${socketId}`).emit('setUserProfile',{status:false,msg:"Invalid referral Code"});
                    return;
                }
            } else if (body.bankDetails) {
                const userData = await User.findByIdAndUpdate(id, body, { new: true }).select("-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -tokens -Permissions");
          
                if (body.type === "banktransfer") {
                    // if (!validateEmail(userData.Email)) {
                    //     socketId && io.to(`${socketId}`).emit('setUserProfile',{status:false,msg:"Please update your email"});
                    //     return;
                    // }
          
                    // if (userData.holder_name?.length < 3) {
                    //     socketId && io.to(`${socketId}`).emit('setUserProfile',{status:false,msg:"Invalid Name"});
                    //     return
                    // }
          
                    const data = JSON.stringify({
                        name: userData.holder_name,
                        email: userData.Email,
                        contact: userData.Phone,
                        type: "customer",
                        reference_id: id,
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
                            bank_account: { name: userData.holder_name, ifsc: userData.ifsc_code, account_number: userData.account_number },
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
                            id,
                            { rzp_fund_acc: response1.data.id, rzp_contact: response1.data.contact_id },
                            { new: true }
                        ).select("-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions");
                        socketId && io.to(`${socketId}`).emit('setUserProfile',{status:true,msg:"profile updated successfully",data:user1});
                        return;
                    } catch (error) {
                        socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(false, error.response?.data?.error?.description, error.response?.data));
                        return;
                    }
                } else {
                    socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(true, "Details updated successfully", user));
                    return;
                }
            } else {
                if (body.Name) {
                      if (body.Name.length > 8) {
                        socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(false ,"Name must be maximum 8 characters long") );
                        return;
                    }
                    var message = body.Name.trim();
                    var cleaned = profanity.maskBadWords(message.toString());
                    body.Name = cleaned;
          
                    const userData = await User.findOne({ Name: body.Name }).select("-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Phone -Permissions");
                    if (userData) {
                        socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(false, "User name already exists!", null));
                        return;
                    } else {
                        const updates = Object.keys(body);
                        const allowupdates = ["Name", "avatar", "Email", "Referred_By", "referral_code", "referral"];
                        const isValidUpdate = updates.every((update) => allowupdates.includes(update));
          
                        if (!isValidUpdate) {
                            socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(false, "Invalid Update", null));
                            return;
                        }
          
                        const userData = await User.findById(id);
                        updates.forEach((update) => {
                            userData[update] = body[update];
                        });
          
                        await userData.save();
                        socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(true, "success", userData));
                        return;
                    }
                } else {
                    const updates = Object.keys(body);
                    const allowupdates = ["Name", "avatar", "Email", "Referred_By", "referral_code", "referral"];
                    const isValidUpdate = updates.every((update) => allowupdates.includes(update));
                    if (!isValidUpdate) {
                        socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(false, "Invalid Update", null));
                        return;
                    }
          
                    const userData = await User.findById(id).select("-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions -Phone");
                    updates.forEach((update) => {
                        userData[update] = body[update];
                    });
          
                    await userData.save();
                    socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(true, 'success', userData));
                    return;
                }
            }
        }
    }
    })
};

exports.referalRedeem = (socket,io,liveUsers) => {
    if (socket.listenerCount('referalRedeem') > 0) {
        return;
    }
    socket.on('referalRedeem',async (id,body)=>{
        const socketId = liveUsers.get(id);
            const amount = parseFloat(body.amount) ;
            const userData = await User.findById(id).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
            const txn = new Transaction();
            const settings = await Settings.findOne({});
            let newAmount = 100
            if (amount <= userData.referral_wallet) {
                if(amount > 9999){
                newAmount = amount * ((100 - settings.refTds) / 100);
                userData.Wallet_balance += newAmount;
                // userData.withdrawAmount += newAmount;
                userData.referral_wallet -= amount;
                txn.amount = amount;
                txn.User_id = userData._id;
                txn.Req_type = 'deposit';
                txn.Withdraw_type = 'referral';
                txn.payment_gatway = 'referral_wallet';
                txn.status = 'paid';
                txn.txn_msg = 'Referral wallet Reedem Succesfully';
                txn.closing_balance = userData.Wallet_balance;
                const tds = await TdsEarn({
                    Earned_Form : userData._id,
                    Ammount:amount - newAmount,
                    deduction : settings.refTds,
                    redeemId : txn._id,
                    type:"referral"
                })
                const temp = await Temp({
                    amount: amount,
                    status: 'referal',
                    closing_balance: userData.Wallet_balance,
                    Req_type: "penalty",
                    user: userData._id,
                    txn_id:txn._id
                });
                await Promise.all([txn.save(), userData.save(),temp(),tds.save()]);
                let globalTempData = await GlobalTempForRefReedem(amount,newAmount);
                // await userTempForRefReedem(userData, globalTempData,amount);
                socketId && io.to(`${socketId}`).emit('setReferalRedeem',responseCb(true, 'success', null))
                socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(true, 'success', userData))
                return ;
                }else{
                userData.Wallet_balance += amount;
                userData.withdrawAmount += amount;
                userData.referral_wallet -= amount;
      
                txn.amount = amount;
                txn.User_id = userData._id;
                txn.Req_type = 'deposit';
                txn.Withdraw_type = 'referral';
                txn.payment_gatway = 'referral_wallet';
                txn.status = 'paid';
                txn.txn_msg = 'Referral wallet Reedem Succesfully';
                txn.closing_balance = userData.Wallet_balance;
                const temp = await Temp({
                    amount: amount,
                    status: 'referal',
                    closing_balance: userData.Wallet_balance,
                    Req_type: "referal",
                    user: userData._id,
                    txn_id:txn._id
                });
                await Promise.all([txn.save(), userData.save(),temp.save()]);
                
                let globalTempData = await GlobalTempForRefReedem(amount,newAmount);
                // await userTempForRefReedem(userData, globalTempData,amount);
                socketId && io.to(`${socketId}`).emit('setReferalRedeem',responseCb(true, 'success', null))
                socketId && io.to(`${socketId}`).emit('setUserProfile',responseCb(true, 'success', userData))
                return ;
                }
                
            } else {
                socketId && io.to(`${socketId}`).emit('setReferalRedeem',responseCb(false, 'Invalid Amount', null))
                return ;
            }
    })
};

//Transfer Amont To friend
exports.frndTransferAmount = (socket,io,liveUsers) => {
    if (socket.listenerCount('frndTransferAmount') > 0) {
        console.log('Event listener for frndTransferAmount is already attached.');
        return;
    }
    socket.on('frndTransferAmount',async ({id,Amount,phone})=>{
        const socketIdFrom = liveUsers.get(id);
            const userDataFrom = await User.findById(id).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
            const userDataTo = await User.findOne({Phone:phone}).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
            if(!userDataTo){
                io.to(socketIdFrom).emit('setfrndTransferAmount',{status:false,msg:"Invalid Phone Number",data:null});
                return
            }
            if(userDataTo && userDataFrom && userDataFrom.Phone === userDataTo.Phone){
                io.to(socketIdFrom).emit('setfrndTransferAmount',{status:false,msg:"Invalid Phone Number",data:null});
                return
            }
            const socketIdTo = liveUsers.get(userDataTo._id.toString());
            const amount = parseFloat(Amount);
            const txn = new Transaction();
            const txnTo = new Transaction();
            const settings = await Settings.findOne({});
            let newAmount = amount * ((100 - settings.frndTransComission) / 100);
            if (amount <= userDataFrom.Wallet_balance) {
                userDataFrom.Wallet_balance -= amount;
                userDataFrom.withdrawAmount -= amount;
                userDataTo.Wallet_balance += Math.round(newAmount);
                userDataTo.totalDeposit = userDataTo.totalDeposit + Math.round(newAmount);
                // trnsaction
                txn.amount = amount;
                txnTo.amount = Math.round(newAmount);
                txn.User_id = userDataFrom._id;
                txnTo.User_id = userDataTo._id;
                txn.Req_type = 'withdraw';
                txnTo.Req_type = 'deposit';
                txn.Withdraw_type = 'wallet_exchange';
                txn.payment_gatway = 'exchange_wallet';
                txnTo.payment_gatway = 'exchange_wallet';
                txn.status = 'paid';
                txnTo.status = 'paid';
                txn.txn_msg = 'wallet exchange successfully';
                txnTo.txn_msg = 'wallet exchange successfully';
                txn.closing_balance = userDataFrom.Wallet_balance;
                txnTo.closing_balance = userDataTo.Wallet_balance;
                const temp = await Temp({
                    amount: amount,
                    status: 'exchange',
                    closing_balance: userDataFrom.Wallet_balance,
                    Req_type: "exchange",
                    user: userDataFrom._id,
                    txn_id:txn._id
                });
                const tempTo = await Temp({
                    amount: Math.round(newAmount),
                    status: 'exchange',
                    closing_balance: userDataTo.Wallet_balance,
                    Req_type: "exchange",
                    user: userDataTo._id,
                    txn_id:txn._id
                });
                await Promise.all([txn.save(),txnTo.save(), userDataFrom.save(),temp.save(),tempTo.save()]);
                
                await GlobalTempForRefWalletExchange(amount-Math.round(newAmount));
                // await userTempForRefReedem(userData, globalTempData,amount);
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setfrndTransferAmount',responseCb(true, 'success', null))
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setUserProfile',responseCb(true, 'success', userDataFrom))
                socketIdTo && io.to(`${socketIdTo}`).emit('setUserProfile',responseCb(true, 'success', userDataTo))
                return ;
                
            } else {
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setfrndTransferAmount',responseCb(false, 'Invalid Amount', null))
                return ;
            }
    })
};

let lock = false;
exports.selfTransferAmount = (socket, io, liveUsers) => {
    if (socket.listenerCount('selfTransferAmount') > 0) {
        console.log('Event listener for selfTransferAmount is already attached.');
        return;
    }

    socket.on('selfTransferAmount', async (body) => {
        if (lock) {
            console.log('Request is already being processed.');
            return;
        }

        lock = true;
        
        try {
            const id = body.id;
            const socketIdFrom = liveUsers.get(id);
            const amount = parseFloat(body.amount);
            
            // Check if the amount is a multiple of 10

            if (!amount) {
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Invalid amount', null));
                return;
            }

            if (amount % 50 !== 0) {
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Amount must be a multiple of 50', null));
                return;
            }
            

            const userDataFrom = await User.findById(id).select('-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions');
            const mismatchValue = userDataFrom.Wallet_balance - (((userDataFrom.wonAmount - userDataFrom.loseAmount) + userDataFrom.totalDeposit + userDataFrom.referral_earning + userDataFrom.totalBonus) - (userDataFrom.totalWithdrawl + userDataFrom.referral_wallet + userDataFrom.withdraw_holdbalance + userDataFrom.hold_balance + userDataFrom.totalPenalty));
            // if (userDataFrom.verified !== "verified") {
            //     socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Kyc pending', null));
            //     return
            // }
            if (userDataFrom.hold_balance < 0) {
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Negative hold exist,please contact support', null));
                return
            }
            if (mismatchValue !== 0) {
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Mismatch exist please contact support', null));
                return
            }
            
            const txn = new Transaction();
            const settings = await Settings.findOne({});
            let newAmount = amount * ((100 + settings.selfTransComission) / 100);
            if(amount > userDataFrom.withdrawAmount){
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Insufficient Amount', null));
                return;
            }
            if (amount <= userDataFrom.withdrawAmount) {
                userDataFrom.Wallet_balance += Math.round(newAmount)-amount
                userDataFrom.withdrawAmount -= amount;
                userDataFrom.totalDeposit = userDataFrom.totalDeposit + Math.round(newAmount)-amount;
                txn.transferedAmt = Math.round(newAmount)-amount
                txn.amount = amount;
                txn.User_id = userDataFrom._id;
                txn.Req_type = 'deposit';
                txn.Withdraw_type = 'transfer';
                txn.payment_gatway = 'transfer';
                txn.status = 'paid';
                txn.txn_msg = 'wallet transfer successfully';
                txn.closing_balance = userDataFrom.Wallet_balance;
                
                const temp = new Temp({
                    amount: Math.round(newAmount),
                    status: 'tranfer',
                    closing_balance: userDataFrom.Wallet_balance,
                    Req_type: "transfer",
                    user: userDataFrom._id,
                    txn_id: txn._id
                });

                await Promise.all([txn.save(), userDataFrom.save(), temp.save()]);

                await GlobalTempForRefWalletTransfer(Math.round(newAmount) - amount);
                
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(true, 'success', null));
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setUserProfile', responseCb(true, 'success', userDataFrom));
                return;
            } else {
                socketIdFrom && io.to(`${socketIdFrom}`).emit('setSelfTransferAmount', responseCb(false, 'Invalid Amount', null));
                return;
            }
        } catch (error) {
            console.error('Error processing selfTransferAmount:', error);
        } finally {
            lock = false;
        }
    });
};




async function GlobalTempForRefReedem(amount,newAmount) {
    let globalData = await Global_t_data.findOne({ createdAt: { $gte: todayDate() } });
  
    if (globalData) {
      globalData.referralreedem += amount;
      globalData.admin_commision += amount - newAmount;

      await globalData.save();
      return globalData;
    } else {
      const globalData1 = new Global_t_data({
        referralreedem: amount,
        admin_commision:amount - newAmount
      });
      await globalData1.save();
      return globalData1;
    }
};
async function GlobalTempForRefWalletExchange(amount) {
    let globalData = await Global_t_data.findOne({ createdAt: { $gte: todayDate() } });
  
    if (globalData) {
      globalData.admin_commision += amount;
      await globalData.save();
      return globalData;
    } else {
      const globalData1 = new Global_t_data({
        admin_commision:amount
      });
      await globalData1.save();
      return globalData1;
    }
};
async function GlobalTempForRefWalletTransfer(amount) {
    let globalData = await Global_t_data.findOne({ createdAt: { $gte: todayDate() } });
  
    if (globalData) {
      globalData.admin_commision -= amount;
      await globalData.save();
      return globalData;
    } else {
      const globalData1 = new Global_t_data({
        admin_commision:-amount
      });
      await globalData1.save();
      return globalData1;
    }
};

async function userTempForRefReedem(user,globalData,amount) {
    let user_t_data = await User_t_data.findOne({
      User_id: user?._id,
      createdAt: { $gte: todayDate() }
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
};



