const Transaction = require("./../../schema/transaction/transaction");
const adminEarnings = require('./../../schema/adminEarnings');
const referralHis = require('./../../schema/referral')
const user = require('./../../schema/user')
const { liveUsers } = require('./../../socketServer');
const tdsEarnings = require('./../../schema/tdsDeduction')
const games = require('./../../schema/games')
const mongoose = require('mongoose')



//Admin Bonus Report List Of All User
exports.allBonusReoprtList = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('allBonusReoprtList') > 0) {
        return;
    }

    socket.on('allBonusReoprtList', async ({ id, _limit, page, _q, FROM_DATE, TO_DATE, agentId }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit('setallBonusReoprtList', { status: false, msg: "Unauthorized", data: null });
                return;
            }

            let query = { Req_type: "bonus" };

            // ✅ Agent filter
            if (agentId) {
                query.action_by = agentId;
            }

            // ✅ Apply date filter if provided
            if (FROM_DATE && TO_DATE) {
                query.createdAt = {
                    "$gte": new Date(FROM_DATE),
                    "$lte": new Date(TO_DATE)
                };
            }

            let [data] = await Promise.all([
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);

            // ✅ Search filter
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (
                        item.User_id?.Name?.match(searchRegex) ||
                        item.User_id?.Phone?.toString().includes(searchq)
                    );
                });
            }

            // ✅ Calculate total amount
            const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

            // ✅ Pagination
            const total = data.length;
            const totalPages = Math.ceil(total / PAGE_SIZE);
            const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // ✅ Emit response
            io.to(socketId).emit('setallBonusReoprtList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });

        } catch (error) {
            console.error('Error fetching all Bonus Report list:', error);
            socket.emit('setallBonusReoprtList', { message: 'Error fetching all Bonus Report list' });
        }
    });
};


//Admin Penalty Report List Of All User
exports.allPenaltyReoprtList = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('allPenaltyReoprtList') > 0) {
        return;
    }

    socket.on('allPenaltyReoprtList', async ({ id, _limit, page, _q, FROM_DATE, TO_DATE, agentId }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit('setallPenaltyReoprtList', { status: false, msg: "Unauthorized", data: null });
                return;
            }

            let query = { Req_type: "penalty" };

            // ✅ Agent filter
            if (agentId) {
                query.action_by = agentId;
            }

            // ✅ Date filter
            if (FROM_DATE && TO_DATE) {
                query.createdAt = {
                    "$gte": new Date(FROM_DATE),
                    "$lte": new Date(TO_DATE)
                };
            }

            let [data] = await Promise.all([
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);

            // ✅ Search filter
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (
                        item.User_id?.Name?.match(searchRegex) ||
                        item.User_id?.Phone?.toString().includes(searchq)
                    );
                });
            }

            // ✅ Calculate total amount
            const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

            // ✅ Pagination
            const total = data.length;
            const totalPages = Math.ceil(total / PAGE_SIZE);
            const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // ✅ Emit result
            io.to(socketId).emit('setallPenaltyReoprtList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });

        } catch (error) {
            console.error('Error fetching all Penalty Report list:', error);
            socket.emit('allPenaltyReoprtListError', { message: 'Error fetching all Penalty Report list' });
        }
    });
};

//All Deposite Report List Of All User
exports.allDepositeReportList = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('allDepositeReportList') > 0) {
        return;
    }

    socket.on('allDepositeReportList', async ({ id, _limit, page, _q, FROM_DATE, TO_DATE, status }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit({ status: false, msg: "Unauthorized", data: null });
                return;
            }

            let query = { 
                Req_type: "deposit",
                payment_gatway: { $nin: ["transfer", 'referral_wallet'] }
            };

           
           // Add date filter if required
           if (FROM_DATE && TO_DATE) {
            query.createdAt = { "$gte": new Date(FROM_DATE), "$lte": new Date(TO_DATE) };
        }

             if (status) {
                query.status = status === 'success' ? "paid": status;
            }

            let [ data] = await Promise.all([
                
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
                });
            }

             // Calculate total amount
             const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

             // Re-calculate pagination after filtering
             const total = data.length;
             const totalPages = Math.ceil(total / PAGE_SIZE);
             const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallDepositeReportList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });

        } catch (error) {
            console.error('Error fetching all Deposite Report list:', error);
            socket.emit('allDepositeReportListError', { message: 'Error fetching all Deposite Report list' });
        }
    });
};


//All Withdraw Report List Of All User
exports.allWithdrawReportList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allWithdrawReportList') > 0) {
        return;
      }
      socket.on('allWithdrawReportList', async ({ id, _limit, page, _q ,FROM_DATE,TO_DATE,status}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = { 
                Req_type: "withdraw",
                payment_gatway: { $nin: ["transfer", 'referral_wallet'] }
            };
            
            if(FROM_DATE && TO_DATE){
                query.updatedAt = { "$gte": new Date(FROM_DATE), "$lte": new Date(TO_DATE) };
               }
            
            if (status) {
                query.status = status;
            }

            let [ data] = await Promise.all([
                
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
                });
            }

             // Calculate total amount
             const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

             // Re-calculate pagination after filtering
             const total = data.length;
             const totalPages = Math.ceil(total / PAGE_SIZE);
             const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallWithdrawReportList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });

        } catch (error) {
            console.error('Error fetching all Deposite Report list:', error);
            socket.emit('allDepositeReportListError', { message: 'Error fetching all Dposite Report list' });
        }


        });

   
};


//All Earning Report Of Admin From All User
exports.adminEarningReport = (socket, io, liveUsers, auth) => {
    if (socket.listenerCount('adminEarningReport') > 0) {
        return;
    }

    socket.on('adminEarningReport', async ({ id, _limit, page, _q, FROM_DATE, TO_DATE }) => {
        try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);

            if (role !== 'Admin' && role !== 'Agent') {
                socket.to(socketId).emit('setadminEarningReport', { status: false, msg: "Unauthorized", data: null });
                return;
            }

            let query = {};

            // Add date filter if required
            if (FROM_DATE && TO_DATE) {
                query.createdAt = {
                    "$gte": new Date(FROM_DATE),
                    "$lte": new Date(TO_DATE)
                };
            }

            // Fetch the data with populate
            let data = await adminEarnings.find(query)
                .populate('Earned_Form', 'Name Phone')
                .sort({ updatedAt: -1 })
                .lean();

            // Apply search filter on populated fields
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (item.Earned_Form.Name.match(searchRegex) || item.Earned_Form.Phone.toString().includes(searchq));
                });
            }

            // Calculate total amount
            const totalAmount = data.reduce((acc, item) => acc + item.Ammount, 0);

            // Re-calculate pagination after filtering
            const total = data.length;
            const totalPages = Math.ceil(total / PAGE_SIZE);
            const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // Emit the fetched data to the client
            io.to(socketId).emit('setadminEarningReport', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error('Error fetching Admin Earning Report list:', error);
            socket.emit('setadminEarningReport', { message: 'Error fetching Admin Earning Report list' });
        }
    });
};


//All Referral History Report From All User
exports.allReferralReport = (socket, io, liveUsers,auth) =>{
    if (socket.listenerCount('allReferralReport') > 0) {
        return;
      }
      socket.on('allReferralReport', async ({ id, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try{
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {amount:{"$gt":0}};
          
          
             // Add date filter if required
             if (FROM_DATE && TO_DATE) {
                query.createdAt = {
                    "$gte": new Date(FROM_DATE),
                    "$lte": new Date(TO_DATE)
                };
            }
                  // Fetch the data with populate
                  let data = await referralHis.find(query)
                  .populate('earned_from', 'Name Phone')
                  .sort({ updatedAt: -1 })
                  .lean();
  
              // Apply search filter on populated fields
              if (searchq) {
                  const searchRegex = new RegExp(searchq, 'i');
                  data = data.filter(item => {
                      return (item.earned_from.Name.match(searchRegex) || item.earned_from.Phone.toString().includes(searchq));
                  });
              }
  
              // Calculate total amount
              const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);
  
              // Re-calculate pagination after filtering
              const total = data.length;
              const totalPages = Math.ceil(total / PAGE_SIZE);
              const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);
  
              // Emit the fetched data to the client
              io.to(socketId).emit('setallReferralReport', {
                  status: true,
                  msg: "success",
                  totalPages: totalPages,
                  currentPage: page,
                  totalEntries: total,
                  data: paginatedData,
                  totalAmount: totalAmount
              });
            }catch(error){
                console.error('Error fetching Admin Earning Report list:', error);
                socket.emit('allReferralReportError', { message: 'Error fetching Referral Report list' });
            }
            
        });
   
};

//All Block User List Report 
exports.allBlockUserReportList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allBlockUserReportList') > 0) {
        return;
      }
      socket.on('allBlockUserReportList', async ({ adminId, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = { userStatus: "block" };
            if (searchq) {
                const stringFields = Object.keys(user.schema.paths).filter(key => {
                    const field = user.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }

            const total = await user.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

            let data = await user.find(query)
                .populate("action_by", 'Name user_type')
                .sort({ updatedAt: -1 })
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .lean();

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallBlockUserReportList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        } catch (error) {
            console.error('Error fetching all Block User Report list:', error);
            socket.emit('allBlockUserReportListError', { message: 'Error fetching all User Block Report list' });
        }


        });

  
};


//All Unblock User List Report
exports.allUnBlockUserReportList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allUnBlockUserReportList') > 0) {
        return;
      }
      socket.on('allUnBlockUserReportList', async ({ adminId, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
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
                $and: [
                    { userStatus: "unblock" },
                    { user_type : "User" },
                    { lastmsg: { $exists: true, $ne: "" } },
                   
                ]
            };
            
            if (searchq) {
                const stringFields = Object.keys(user.schema.paths).filter(key => {
                    const field = user.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }

            const total = await user.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
          
        
            let data = await user.find(query)
                .populate({
                    path: "action_by",
                    select: 'Name user_type',
                    match: { _id: { $type: 'objectId' } } // Ensure only valid ObjectId
                })
                .sort({ updatedAt: -1 })
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .lean();
         
            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallUnBlockUserReportList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        } catch (error) {
            console.error('Error fetching all UnBlock User Report list:', error);
            socket.emit('allUnBlockUserReportListError', { message: 'Error fetching all User UnBlock Report list' });
        }


        });

   
};

//All Unblock User List Report
exports.allUserOtpBlockedReport = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allUserOtpBlockedReport') > 0) {
        return;
      }
    try {
        socket.on('allUserOtpBlockedReport', async ({ adminId, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {
                $and: [
                    { isBlocked: true},
                    { user_type : "User" }
                ]
            };
            
            if (searchq) {
                const stringFields = Object.keys(user.schema.paths).filter(key => {
                    const field = user.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }

            const total = await user.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
          
        
            let data = await user.find(query).select("Name Phone updatedAt")
                .populate("action_by", 'Name user_type')
                .sort({ updatedAt: -1 })
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .lean();
         
            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setAllUserOtpBlockedReport', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });


        });

    } catch (error) {
        console.error('Error fetching all UnBlock User Report list:', error);
        socket.emit('allUnBlockUserReportListError', { message: 'Error fetching all User UnBlock Report list' });
    }
};

exports.allUserOtpUnBlockedReport = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allUserOtpUnBlockedReport') > 0) {
        return;
      }
      socket.on('allUserOtpUnBlockedReport', async ({ adminId, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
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
                $and: [
                    { isBlocked: false},
                    { user_type : "User" },
                    { lastmsg: { $exists: true, $ne: "" } }
                ]
            };
            
            if (searchq) {
                const stringFields = Object.keys(user.schema.paths).filter(key => {
                    const field = user.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }

            const total = await user.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;
          
        
            let data = await user.find(query)
                .populate("action_by", 'Name user_type')
                .sort({ updatedAt: -1 })
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .lean();
            
            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setAllUserOtpUnBlockedReport', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        } catch (error) {
            console.error('Error fetching all UnBlock User Report list:', error);
            socket.emit('setAllUserOtpUnBlockedReport', { message: 'Error fetching all User UnBlock Report list' });
        }


        });

  
};

exports.allReferralRedeemReport = (socket, io, liveUsers) => {
    if (socket.listenerCount('allReferralRedeemReport') > 0) {
        return;
      }
      socket.on('allReferralRedeemReport', async ({ adminId, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            let query = { payment_gatway: "referral_wallet" };
          
            if (FROM_DATE && TO_DATE) {
                query.createdAt = {
                    "$gte": new Date(FROM_DATE),
                    "$lte": new Date(TO_DATE)
                };
            }

               let data = await Transaction.find(query)
               .populate('User_id', 'Name Phone')
               .sort({ updatedAt: -1 })
               .lean();

           // Apply search filter on populated fields
           if (searchq) {
               const searchRegex = new RegExp(searchq, 'i');
               data = data.filter(item => {
                   return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
               });
           }

           // Calculate total amount
           const totalAmount = data.reduce((acc, item) => acc + item.Ammount, 0);

           // Re-calculate pagination after filtering
           const total = data.length;
           const totalPages = Math.ceil(total / PAGE_SIZE);
           const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

           // Emit the fetched data to the client
           io.to(socketId).emit('setallReferralRedeemReport', {
               status: true,
               msg: "success",
               totalPages: totalPages,
               currentPage: page,
               totalEntries: total,
               data: paginatedData,
               totalAmount: totalAmount
            });
        } catch (error) {
            console.error('Error fetching all Referral Redeem Report list:', error);
            socket.emit('allReferralRedeemReportError', { message: 'Error fetching all Referral Redeem Report list' });
        }
        });

   
};


//TDS Report
exports.adminTdsReport =  (socket, io, liveUsers) =>{
    if (socket.listenerCount('adminTdsReport') > 0) {
        return;
      }
      socket.on('adminTdsReport', async ({ adminId, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(adminId);
            let query = {};
            if (searchq) {
                const stringFields = Object.keys(tdsEarnings.schema.paths).filter(key => {
                    const field = tdsEarnings.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }

            const total = await tdsEarnings.countDocuments(query);

            const aggregationResult = await tdsEarnings.aggregate([
                { $match: query }, // Apply the filter criteria
                { $group: { _id: null, totalAmount: { $sum: "$Ammount" } } } // Sum the total amount
            ]);
            const totalAmount = aggregationResult.length > 0 ? aggregationResult[0].totalAmount : 0;
            const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0;

            let data = await tdsEarnings.find(query).populate('Earned_Form', 'Name')
                .sort({ updatedAt: -1 })
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .lean();

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setadminTdsReport', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
                totalAmount:totalAmount
            });
        } catch (error) {
            console.error('Error fetching Admin TDS Report list:', error);
            socket.emit('adminTdsReportError', { message: 'Error fetching Admin TDS Report list' });
        }
        });
   

};

//Inactive User Report
exports.inactiveUserReport =  (socket, io, liveUsers) =>{
    if (socket.listenerCount('inactiveUserReport') > 0) {
        return;
      }
      socket.on('inactiveUserReport', async ({ adminId, _limit }) => {
            try {
            const socketId = liveUsers.get(adminId);
            const PAGE_SIZE = parseInt(_limit) || 10;
            const twentyDaysAgo = new Date();
            twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);
            const inactiveUsers = await games.aggregate([
                // Match games played before 20 days ago
                {
                    $match: {
                        createdAt: { $gt: twentyDaysAgo }
                    }
                },
                // Group by Created_by and Accepted_by fields to get unique user IDs
                {
                    $group: {
                        _id: { $ifNull: ["$Created_by", "$Accepted_by"] }
                    }
                },
                // Replace _id field with userId for clarity
                {
                    $project: {
                        userId: "$_id"
                    }
                },
                // Lookup user details for each user ID
                {
                    $lookup: {
                        from: "users", // Assuming your user collection is named "users"
                        localField: "userId",
                        foreignField: "_id",
                        as: "user"
                    }
                },
                // Unwind the user array to get individual user documents
                {
                    $unwind: "$user"
                },
                // Project only the necessary fields from the user document
                {
                    $project: {
                        _id: "$user._id",
                        Name: "$user.Name",
                        Phone: "$user.Phone",
                        Balance :"$user.Wallet_balance",
                        Status :"$user.verified"
                    }
                }
            ]);
        
            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setinactiveUserReport', {
                status: true,
                msg: "success",
                data: inactiveUsers,
            });
        } catch (error) {
            console.error('Error fetching Inactive User Report list:', error);
            socket.emit('inactiveUserReportError', { message: 'Error fetching Admin TDS Report list' });
        }
        });
};


//All Deposite Transfer Report List
exports.allDepositeTransferReportList = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allDepositeTransferReportList') > 0) {
        return;
      }
      socket.on('allDepositeTransferReportList', async ({ id, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {Req_type:"deposit",Withdraw_type: "transfer" };
            
          
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }
               let [ data] = await Promise.all([
                
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
                });
            }

             // Calculate total amount
             const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

             // Re-calculate pagination after filtering
             const total = data.length;
             const totalPages = Math.ceil(total / PAGE_SIZE);
             const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallDepositeTransferReportList', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error('Error fetching all Deposite Report list:', error);
            socket.emit('setallDepositeTransferReportList', { message: 'Error fetching all Dposite Transfer Report list' });
        }
        }); 
};

exports.userWalletToWalletTransfer = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('userWalletToWalletTransfer') > 0) {
        return;
      }
      socket.on('userWalletToWalletTransfer', async ({ id, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
        try {
        const PAGE_SIZE = parseInt(_limit) || 10;
        const searchq = _q || '';
        const socketId = liveUsers.get(id);
        const role = auth.get(id);
        if(role !== 'Admin' && role !== 'Agent'){
          socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
          return;
        }
        let query = {Req_type:"withdraw",Withdraw_type: "wallet_exchange" };
        
      
        if(FROM_DATE && TO_DATE){
            query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
           }
           let [ data] = await Promise.all([
            
            Transaction.find(query)
                .populate("User_id", 'Name Phone')
                .populate("action_by", 'Name user_type')
                .populate("wallet_to","Name Phone")
                .sort({ updatedAt: -1 })
                .lean(),
        ]);
        if (searchq) {
            const searchRegex = new RegExp(searchq, 'i');
            data = data.filter(item => {
                return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
            });
        }

         // Calculate total amount
         const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

         // Re-calculate pagination after filtering
         const total = data.length;
         const totalPages = Math.ceil(total / PAGE_SIZE);
         const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

        // Emit the fetched users and pagination data to the client
        io.to(socketId).emit('setUserWalletToWalletTransfer', {
            status: true,
            msg: "success",
            totalPages: totalPages,
            currentPage: page,
            totalEntries: total,
            data: paginatedData,
            totalAmount: totalAmount
        });
    } catch (error) {
        console.error('Error fetching all Deposite Report list:', error);
        socket.emit('userWalletToWalletTransfer', { message: 'Error fetching all Dposite Transfer Report list' });
    }
    }); 
};

//All Gst Bonus Report List
exports.allGstBonusReport = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allGstBonusReport') > 0) {
        return;
      }
      socket.on('allGstBonusReport', async ({ id, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {Req_type:"bonus",txn_msg: "bonus on deposit" };
            
          
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }
               let [ data] = await Promise.all([
                
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
                });
            }

             // Calculate total amount
             const totalAmount = data.reduce((acc, item) => acc + item.amount, 0);

             // Re-calculate pagination after filtering
             const total = data.length;
             const totalPages = Math.ceil(total / PAGE_SIZE);
             const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallGstBonusReport', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error('Error fetching all Gst Bonus Report list:', error);
            socket.emit('setallGstBonusReport', { message: 'Error fetching all Gst Bonus Report list' });
        }
        }); 
};

//All Gst Bonus Report List
exports.allGstDepositReport = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('allGstDepositReport') > 0) {
        return;
      }
      socket.on('allGstDepositReport', async ({ id, _limit, page, _q ,FROM_DATE,TO_DATE}) => {
            try {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            const role = auth.get(id);
            if(role !== 'Admin' && role !== 'Agent'){
              socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
              return;
            }
            let query = {
                "Req_type": "deposit",
                "gstAmount": { "$gt": 0 },
                "payment_gatway": "BINGPAY",
                "status":"success"
              }
            
          
            if(FROM_DATE && TO_DATE){
                query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
               }
               let [ data] = await Promise.all([
                
                Transaction.find(query)
                    .populate("User_id", 'Name Phone')
                    .populate("action_by", 'Name user_type')
                    .sort({ updatedAt: -1 })
                    .lean(),
            ]);
            if (searchq) {
                const searchRegex = new RegExp(searchq, 'i');
                data = data.filter(item => {
                    return (item.User_id.Name.match(searchRegex) || item.User_id.Phone.toString().includes(searchq));
                });
            }

             // Calculate total amount
             const totalAmount = data.reduce((acc, item) => acc + (item.amount- item.gstAmount), 0);

             // Re-calculate pagination after filtering
             const total = data.length;
             const totalPages = Math.ceil(total / PAGE_SIZE);
             const paginatedData = data.slice(PAGE_SIZE * (page - 1), PAGE_SIZE * page);

            // Emit the fetched users and pagination data to the client
            io.to(socketId).emit('setallGstDepositReport', {
                status: true,
                msg: "success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: paginatedData,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error('Error fetching all Gst Deposit Report list:', error);
            socket.emit('setallGstDepositReport', { message: 'Error fetching all Gst Deposit Report list' });
        }
        }); 
};




