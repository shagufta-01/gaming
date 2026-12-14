const { query } = require("express");
const Transaction = require("./../../schema/transaction/transaction");
const { liveUsers } = require('./../../socketServer');
const User = require('./../../schema/user')
const mongoose = require('mongoose');
const {responseCb} = require('./../../utils/commonService')
const siteSettings = require("./../../schema/settings");
const Temp = require('./../../schema/temp/temp')


//All Deposite History On Admin Dshboard
exports.allDepositeHistory = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('allDepositeHistory') > 0) {
        return;
    }

    socket.on('allDepositeHistory', async ({ id, _limit, page, _q, FROM_DATE, TO_DATE ,status}) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const currentPage = parseInt(page) || 1;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit('setallDepositeHistory', { status: false, msg: "Unauthorized", data: null });
                return;
            }

            let match = {
                Req_type: "deposit",
                payment_gatway: { $nin: ["MANNUAL", "transfer", "referral_wallet"] }
            };

            if (FROM_DATE && TO_DATE) {
                match.createdAt = {
                    $gte: new Date(FROM_DATE),
                    $lt: new Date(TO_DATE)
                };
            }
            if (status) {
                match.status = status;
            }

            const pipeline = [
                { $match: match },
                {
                    $lookup: {
                        from: 'users', // Ensure the collection name is correct
                        localField: 'User_id',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                { $unwind: '$user' },
                { $sort: { createdAt: -1 } },
                { $skip: PAGE_SIZE * (currentPage - 1) },
                { $limit: PAGE_SIZE },
                {
                    $project: {
                        User_id: 1,
                        Phone: '$user.Phone',
                        Name: '$user.Name',
                        referenceId: 1,
                        order_id: 1,
                        status: 1,
                        amount: 1,
                        gstAmount:1,
                        createdAt: 1
                    }
                }
            ];

            if (searchq) {
                const searchRegex = { $regex: searchq, $options: 'i' };
                pipeline.splice(3, 0, { // Insert search match stage before sort, skip, and limit stages
                    $match: {
                        $or: [
                            { 'user.Phone': parseInt(searchq) },
                            { 'user.Name': searchRegex },
                            { 'referenceId': searchRegex },
                            { 'order_id': searchRegex },
                            { 'status': searchRegex }
                        ]
                    }
                });
            }

            const [totalResults, data] = await Promise.all([
                Transaction.aggregate([
                    { $match: match },
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'User_id',
                            foreignField: '_id',
                            as: 'user'
                        }
                    },
                    { $unwind: '$user' },
                    ...(searchq ? [{ $match: { $or: [
                        { 'user.Phone': parseInt(searchq) },
                        { 'user.Name': { $regex: searchq, $options: 'i' } },
                        { 'referenceId': { $regex: searchq, $options: 'i' } },
                        { 'order_id': { $regex: searchq, $options: 'i' } },
                        { 'status': { $regex: searchq, $options: 'i' } }
                    ] } }] : []),
                    { $count: 'total' }
                ]),
                Transaction.aggregate(pipeline)
            ]);

            const total = totalResults.length > 0 ? totalResults[0].total : 0;
            const totalPages = Math.ceil(total / PAGE_SIZE);

            io.to(socketId).emit('setallDepositeHistory', {
                status: true,
                msg: "success",
                totalPages,
                currentPage,
                totalEntries: total,
                data,
            });

        } catch (error) {
            socket.emit('allDepositeHistoryError', { message: 'Error fetching all Deposite History' });
        }
    });
};

// All Data From Failed Utr
exports.reDepositeHistory = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('reDepositeHistory') > 0) {
        console.log('Event listener for reDepositeHistory is already attached.');
        return;
    }

    socket.on('reDepositeHistory', async ({ id, _limit, page, _q }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const currentPage = parseInt(page) || 1;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit('setReDepositHistory', { status: false, msg: "Unauthorized", data: null });
                return;
            }

            let match = {
                Req_type: "deposit",
                re_deposit: true
            };

            const pipeline = [
                { $match: match },
                {
                    $lookup: {
                        from: 'users', // Ensure the collection name is correct
                        localField: 'User_id',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                { $unwind: '$user' },
                { $sort: { createdAt: -1 } },
                { $skip: PAGE_SIZE * (currentPage - 1) },
                { $limit: PAGE_SIZE },
                {
                    $project: {
                        User_id: 1,
                        Phone: '$user.Phone',
                        Name: '$user.Name',
                        referenceId: 1,
                        order_id: 1,
                        status: 1,
                        amount: 1,
                        createdAt: 1
                    }
                }
            ];

            if (searchq) {
                const searchRegex = { $regex: searchq, $options: 'i' };
                pipeline.splice(3, 0, { // Insert search match stage before sort, skip, and limit stages
                    $match: {
                        $or: [
                            { 'user.Phone': parseInt(searchq) },
                            { 'user.Name': searchRegex },
                            { 'referenceId': searchRegex },
                            { 'order_id': searchRegex },
                            { 'status': searchRegex }
                        ]
                    }
                });
            }

            const [totalResults, data] = await Promise.all([
                Transaction.aggregate([
                    { $match: match },
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'User_id',
                            foreignField: '_id',
                            as: 'user'
                        }
                    },
                    { $unwind: '$user' },
                    ...(searchq ? [{ $match: { $or: [
                        { 'user.Phone': parseInt(searchq) },
                        { 'user.Name': { $regex: searchq, $options: 'i' } },
                        { 'referenceId': { $regex: searchq, $options: 'i' } },
                        { 'order_id': { $regex: searchq, $options: 'i' } },
                        { 'status': { $regex: searchq, $options: 'i' } }
                    ] } }] : []),
                    { $count: 'total' }
                ]),
                Transaction.aggregate(pipeline)
            ]);

            const total = totalResults.length > 0 ? totalResults[0].total : 0;
            const totalPages = Math.ceil(total / PAGE_SIZE);

            io.to(socketId).emit('setReDepositHistory', {
                status: true,
                msg: "success",
                totalPages,
                currentPage,
                totalEntries: total,
                data,
            });

        } catch (error) {
            console.error('Error fetching all ReDeposit History:', error);
            socket.emit('reDepositeHistoryError', { message: 'Error fetching all ReDeposit History' });
        }
    });
};


//All Withdrawl History on Admin Dashboard..
exports.allWithdrwaHistory = (socket, io, liveUsers, auth) => {
    try {
        socket.on('allWithdrawHistory', async ({ id, _limit, page, _q, status }) => {

            const PAGE_SIZE = parseInt(_limit) || 10;
            const currentPage = parseInt(page) || 1;
            const searchq = _q ? _q.trim() : '';

            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit('setallWithdrawHistory', {
                    status: false,
                    msg: "Unauthorized",
                    totalPages: 0,
                    currentPage: 1,
                    totalEntries: 0,
                    data: null
                });
                return;
            }

            let query = {
                Req_type: "withdraw",
                payment_gatway: { $nin: ["exchange"] }
            };

            if (status) {
                query.status = status;
            }

            // 🔥 Search optimization (DB level)
            if (searchq) {
                query.$or = [
                    { "User_id.Name": { $regex: searchq, $options: 'i' } },
                    { "User_id.Phone": { $regex: searchq, $options: 'i' } }
                ];
            }

            const skip = PAGE_SIZE * (currentPage - 1);

            // 🔥 Run count and data query in parallel
            const [total, data] = await Promise.all([
                Transaction.countDocuments(query),
                Transaction.find(query)
                    .populate("User_id", 'Phone Name')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .skip(skip)
                    .limit(PAGE_SIZE)
                    .lean()
            ]);

            const totalPages = Math.ceil(total / PAGE_SIZE);

            io.to(socketId).emit('setallWithdrawHistory', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: currentPage,
                totalEntries: total,
                data: data,
            });

        });

    } catch (error) {
        console.error('Error fetching all Deposite History:', error);
        socket.emit('allWithdrawHistory', { message: 'Error fetching all Deposite History' });
    }
};

//Specific User Deposite Hisory
exports.userDepositeHistory = (socket, io, liveUsers,auth) => {
    try {
        socket.on('userDepositeHistory', async ({ id, adminId, _limit, page, _q }) => {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {
                $and: [{
                    User_id: id, Req_type: "deposit",Withdraw_type:{$ne:"transfer"} ,payment_gatway :{$ne:"MANNUAL"}
                }]
            }
            
            if (searchq) {
                const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
                    const field = Transaction.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }

            const total = await Transaction.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE);

            const data = await Transaction.find(query).populate("User_id", 'Name ')
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .sort({ createdAt: -1 });

            // Emit the fetched KYC data and pagination data to the client
            io.to(socketId).emit('setuserDepositeHistory', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        });

    } catch (error) {
        console.error('Error fetching all Deposite History:', error);
        socket.emit('userDepositeHistoryError', { message: 'Error fetching User Deposite History' });
    };
};

//Specific User Withdrawl History
exports.userWithdrawlHistory = (socket, io, liveUsers,auth) => {
    socket.on('userWithdrawlHistory', async ({ id, adminId, _limit, page, _q }) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {
                $and: [{
                    User_id: id, Req_type: "withdraw", payment_gatway: { $ne: "MANNUAL" }, status: { $ne: "processed" }
                }]
            }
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
            .populate("User_id", 'Name Phone')
            .populate("action_by", 'Name user_type')
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .sort({ createdAt: -1 });

            // Emit the fetched KYC data and pagination data to the client
            io.to(socketId).emit('setuserWithdrawlHistory', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        } catch (error) {
            console.error('Error fetching all Deposite History:', error);
            socket.emit('setuserWithdrawlHistory', { message: 'Error fetching User Deposite History' });
        };
        });

   
};

// Function to generate a serial invoice ID (example: using current timestamp)
function generateInvoiceId() {
    return Date.now().toString();
}

//Per User Transaction Invoice Data
exports.userDepositeTrxn = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('userDepositeTrxn') > 0) {
        return;
    }

    socket.on('userDepositeTrxn', async ({ id, adminId }) => {
        try {
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = { _id: id };

            const transaction = await Transaction.findOne(query);

            if (!transaction) {
                // Transaction not found
                io.to(socketId).emit('setuserDepositeTrxn', {
                    status: false,
                    msg: "Transaction not found",
                    data: null,
                });
                return;
            }

            // Generate serial invoice ID (example: using current timestamp)
            if(transaction.invoiceId === ''){
              const invoiceId = generateInvoiceId();

              // Update the transaction with the generated invoice ID
              transaction.invoiceId = invoiceId;
              await transaction.save();
            }
          

            // Fetch updated transaction data with populated user details
            const updatedTransaction = await Transaction.findById(transaction._id).populate("User_id", 'Name Email Phone');

            // Emit the updated transaction data to the client
            io.to(socketId).emit('setuserDepositeTrxn', {
                status: true,
                msg: "success",
                data :updatedTransaction,
            });
        } catch (error) {
            console.error('Error fetching Deposite Transaction:', error);
            socket.emit('userDepositeTrxnError', { message: 'Error fetching User Deposite Transaction' });
        }
    });
};

//Specific User Deposite Hisory
exports.userDepositeTransferHistory = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('userDepositeTransferHistory') > 0) {
        return;
      }
    socket.on('userDepositeTransferHistory', async ({ id, adminId, _limit, page, _q }) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {
                $and: [{
                    User_id: id, Req_type: "deposit",Withdraw_type:{$eq:"transfer"}
                }]
            }
            if (searchq) {
                const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
                    const field = Transaction.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            
            const total = await Transaction.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE);

            const data = await Transaction.find(query).populate("User_id", 'Name Phone')
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .sort({ createdAt: -1 });

            // Emit the fetched KYC data and pagination data to the client
            io.to(socketId).emit('setuserDepositeTransferHistory', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        } catch (error) {
            console.error('Error fetching all Deposite History:', error);
            socket.emit('setuserDepositeTransferHistory', { message: 'Error fetching User Deposit Transfer History' });
        }
        });  
};

exports.userWalletToWalletTransfer = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('userWalletToWalletTransfer') > 0) {
        return;
      }
    socket.on('userWalletToWalletTransfer', async ({ id, adminId, _limit, page, _q }) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {
                $and: [{
                    User_id: id, Req_type: "withdraw",Withdraw_type:{$eq:"wallet_exchange"}
                }]
            }
            if (searchq) {
                const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
                    const field = Transaction.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            
            const total = await Transaction.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE);

            const data = await Transaction.find(query).populate("User_id", 'Name Phone')
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .sort({ createdAt: -1 });

            // Emit the fetched KYC data and pagination data to the client
            io.to(socketId).emit('setUserWalletToWalletTransfer', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        } catch (error) {
            console.error('Error fetching all Deposite History:', error);
            socket.emit('setUserWalletToWalletTransfer', { message: 'Error fetching User Deposit Transfer History' });
        }
        });  
};












