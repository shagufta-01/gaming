const temp = require("./../../schema/temp/temp");
const transaction = require('./../../schema/transaction/transaction')
const { liveUsers } = require('./../../socketServer');

exports.allWithdrawRequestList =  (socket, io, liveUsers) => {
    if (socket.listenerCount('allWithdrawRequestList') > 0) {
        return;
       }
    try {
        socket.on('allWithdrawRequestList', async ({ id, _limit, page, _q }) => {
            const PAGE_SIZE = parseInt(_limit) || 10;
            const searchq = _q || '';
            const socketId = liveUsers.get(id);
            let query = { Req_type: "withdraw", status: "processed",payment_gatway:"BINGPAY" };
            if (searchq) {
                const stringFields = Object.keys(temp.schema.paths).filter(key => {
                    const field = transaction.schema.paths[key];
                    return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
                });
                query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
            }

            const total = await transaction.countDocuments(query);
            const totalPages = Math.ceil(total / PAGE_SIZE);

            const data = await transaction.find(query)
                .populate("User_id", 'Name Phone Wallet_balance')
                .limit(PAGE_SIZE)
                .skip(PAGE_SIZE * (page - 1))
                .sort({ createdAt: -1 })
                .lean();
                
            // console.log(data)
            // Emit the fetched KYC data and pagination data to the client
            io.emit('setallWithdrawRequestList', {
                status: true,
                msg:"success",
                totalPages: totalPages,
                currentPage: page,
                totalEntries: total,
                data: data,
            });
        });

    } catch (error) {
        console.error('Error fetching all withdraw Request List:', error);
        socket.emit('allWithdrawRequestList', { message: 'Error fetching all Withdraw Request' });
        return;
    };
};