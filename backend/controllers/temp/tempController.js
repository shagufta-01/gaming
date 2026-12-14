const Temp = require('../../schema/temp/temp')
const User = require('../../schema/user')
const Transaction = require('../../schema/transaction/transaction')
const catchAsync = require('../../utils/catchAsync')
const helper = require('./../../utils/commonService')
const path = require("path")





exports.tempDeposite = catchAsync(async (req, res) => {
    const { amount, status, type } = req.body

    const aadharcard = new Temp({
        amount,
        front: req.file.path,
        user: req.user.id,
        status: "pending",
        Req_type: "deposit",
        type
    })
    aadharcard.save()
    res.send(aadharcard)
}

);


// router.get("/temp/deposite/:id", Auth, async (req, res) => {
//     await Transaction.find({ User_id: req.params.id }).sort({ createdAt: -1 }).then((ress) => {
//         res.status(200).send(ress)
//     //await Transaction.find({$and: [{ User_id: req.params.id}, {'status': {$ne : "Pending"}}]}).sort({ createdAt: -1 }).then((ress) => {
//         //res.status(200).send(ress)
//         // console.log(ress);
//     }).catch((e) => {
//         res.status(400).send(e)
//     })
// })


exports.tempDepositeById = catchAsync(async (req, res) => {
    const PAGE_SIZE = req.query._limit;
    let page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
    let total = await Transaction.countDocuments({ User_id: req.params.id });
    await Transaction.find({ User_id: req.params.id }).sort({ updatedAt: -1 }).limit(PAGE_SIZE).skip(PAGE_SIZE * page).then((ress) => {
        res.status(200).send({ totalPages: Math.ceil(total / PAGE_SIZE), ress })
    }).catch((e) => {
        res.status(400).send(e)
    })
})


exports.getTempDeposite = catchAsync(async (req, res) => {
    try {

        const data = await Temp.find({ Req_type: "deposit" }).populate("user", 'Name Phone Wallet_balance')
        res.status(200).send(data)
        // console.log(ress);
    } catch (e) {
        res.status(400).send(e)
    }
})


exports.getTempDepositePending = catchAsync(async (req, res) => {


    const data = await Temp.find({
        $and: [{ Req_type: "deposit" }, { status: "pending" }]
    }).populate("user", 'Name Phone Wallet_balance')
    res.status(200).send(helper.responseCb(true, 'success', data));
})


exports.getTempDepositeAll = catchAsync(async (req, res) => {


    const data = await Temp.find({
        $and: [
            { Req_type: "deposit" },



            { status: "success" }


        ]
    }).populate("user", 'Name Phone Wallet_balance')
    res.status(200).send(data)
    // console.log(ress);

});




exports.getTempDepositeDataAll = catchAsync(async (req, res) => {


    const data = await Temp.find().populate("user", 'Name Phone Wallet_balance')
    res.status(200).send(data)
    // console.log(ress);

});




exports.getTempWithdrawDataAll = catchAsync(async (req, res) => {
    try {

        const data = await Temp.find({


            Req_type: "withdraw"



        }).populate("user", 'Name Phone Wallet_balance')
        res.status(200).send(data)
        // console.log(ress);
    } catch (e) {
        res.status(400).send(e)
    }
})

//used==============================================================================
exports.getTempWithdrawPendingDataAll = catchAsync(async (req, res) => {
    const PAGE_SIZE = req.query._limit || 10;
    const page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
    const searchq = req.query._q;
    let query = { Req_type: "withdraw", status: "Pending" };
    if (searchq) {
        const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
            const field = Transaction.schema.paths[key];
            return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
        });
        query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
    }

    const data = await Temp.find(query).populate("user", 'Name Phone Wallet_balance').sort({ createdAt: -1 })
        .limit(PAGE_SIZE)
        .skip(PAGE_SIZE * page);
    const total = await Temp.countDocuments(query);
    const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ? Math.ceil(total / PAGE_SIZE) : 0
    res.status(200).send({ status: true, totalPages: totalPages, currentPage: page + 1,msg:"success", data })

});
//===used ===========================================================================

exports.userTxn = catchAsync(async (req, res) => {
    let query = { user: req.user.id };
    if (req.query.type === 'withdraw') {
        query['Req_type'] = 'withdraw';
    }
    if (req.query.type === 'deposit') {
        query['Req_type'] = 'deposit';
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query._limit) || 10;
    const skip = (page - 1) * limit;

    const [trans, totalEntries] = await Promise.all([
        Temp.find(query)
            .populate('user')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
        Temp.countDocuments(query)
    ]);

    if (!trans || trans.length === 0) {
        return res.status(400).send(helper.responseCb(false, "No data Found", null));
    }

    const totalPages = Math.ceil(totalEntries / limit);
    const currentPage = page;

    res.send({
        status: true,
        msg: 'success',
        data: trans,
        totalEntries: totalEntries,
        totalPages: totalPages,
        currentPage: currentPage
    });
});

  


exports.getTempWithdrwaSucessDataAll = catchAsync(async (req, res) => {
    try {

        const data = await Temp.find({

            $and: [
                {
                    Req_type: "withdraw"
                },
                {
                    $or: [
                        { status: "success" },
                        { status: "reject" }
                    ]
                }
            ]



        }).populate("user", 'Name Phone Wallet_balance')
        res.status(200).send(data)
        // console.log(ress);
    } catch (e) {
        res.status(400).send(e)
    }
})


exports.updateTempDepositeDataById = catchAsync(async (req, res) => {


    const txn = await Temp.findById(req.params.id)
    const user = await User.findById(txn.user);
    user.Wallet_balance += txn.amount;
    txn.closing_balance = user.Wallet_balance;
    txn.status = 'success';
    txn.save();
    user.save();

    return res.status(200).send(helper.responseCb(true, "Approved", txn))

})


exports.createTempWithdraw = catchAsync(async (req, res) => {

    const { amount, upi, type, upi_no } = req.body
    try {
        const user = await User.findById(req.user.id);
        user.Wallet_balance -= amount;
        user.save();
        const aadharcard = new Temp({
            amount,
            upi,
            type,
            user: req.user.id,
            Req_type: 'withdraw',
            upi_no,
            closing_balance: user.Wallet_balance
        })
        aadharcard.save()
        res.send(aadharcard)
    }
    catch (e) {
        res.send(e)
        console.log(e);
    }
})



exports.updateTempWithdrawDataById = catchAsync(async (req, res) => {
    try {
        const txn = await Temp.findById(req.params.id)
        txn.status = 'success';
        txn.save();
        res.status(200).send(txn)
    } catch (e) {
        res.status(400).send(e)
    }
})


exports.rejectTempWithdrawByAdmin = catchAsync(async (req, res) => {
    try {
        const txn = await Temp.findById(req.params.id)
        txn.status = 'reject';
        txn.save();
        res.status(200).send(txn)
    } catch (e) {
        res.status(400).send(e)
    }
})


exports.checkConditionWithdrawRejectById = catchAsync(async (req, res) => {
   
        const withdraw = await Temp.findById(req.params.id)
        const user = await User.findById(withdraw.user);
        if (user.withdraw_holdbalance > 0) {
            const txn = await Transaction.findById(withdraw.txn_id);
            if (txn.status === "FAILED" || txn.status === "SUCCESS") {

                if (txn.status === "FAILED") {
                    withdraw.closing_balance = withdraw.closing_balance + withdraw.amount;
                    withdraw.status = 'FAILED';
                } else {
                    withdraw.closing_balance = withdraw.closing_balance - withdraw.amount;
                    withdraw.status = 'SUCCESS';
                }

                withdraw.save();
            } else {
                user.Wallet_balance += withdraw.amount;
                user.withdrawAmount += withdraw.amount;
                user.withdraw_holdbalance -= withdraw.amount;

                withdraw.closing_balance = withdraw.closing_balance + withdraw.amount;
                withdraw.status = 'reject';
                withdraw.save();
                user.save();

                txn.status = "FAILED";
                txn.txn_msg = "Withdraw rejected";
                txn.closing_balance = txn.closing_balance + txn.amount;
                txn.save();
            }

            res.status(200).send(helper.responseCb(true, "success" ,withdraw))
        }
        else {
            const txn = await Transaction.findById(withdraw.txn_id);
            if (txn.status != "SUCCESS" && withdraw.status == 'Pending') {

                txn.status = "FAILED";
                txn.txn_msg = "Technical Issue";
                txn.save();

                withdraw.closing_balance = withdraw.closing_balance + withdraw.amount;
                withdraw.status = 'FAILED';
                withdraw.save();
            }
            res.send(helper.responseCb( false ,'Invalid request, withdraw_holdbalance low',null))
        }
})


exports.tempDepositeCancelled = catchAsync(async (req, res) => {
    try {

        const txn = await Temp.findById(req.params.id)
        const user = await User.findById(txn.user);
        user.Wallet_balance -= txn.amount;
        txn.closing_balance = user.Wallet_balance;
        txn.status = 'pending';
        txn.save();
        user.save();

        res.status(200).send(txn)
        // console.log(ress);
    } catch (e) {
        res.status(400).send(e)
    }
})




exports.deleteTempDepositeById = catchAsync(async (req, res) => {
    try {

        const data = await Temp.findByIdAndDelete({
            _id: req.params.id
        })
        res.status(200).send("ok")
        // console.log(ress);
    } catch (e) {
        res.status(400).send(e)
    }
})

