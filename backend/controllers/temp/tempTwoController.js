const catchAsync = require('./../../utils/catchAsync')
const Temp = require('./../../schema/temp/temp')


exports.getTempWithdrawById = catchAsync( async (req, res) => {
    await Temp.findById(req.params.id)
        res.status(200).send(ress)
        // console.log(ress);
   
});


exports.getTempWithdraw = catchAsync(async (req, res) => {
        const data = await Temp.find().populate("user",'Name Phone Wallet_balance')
        res.status(200).send(data)
        // console.log(ress);
   
});



exports.updateTempWithdrawById = catchAsync(async (req, res) => {


        const data = await Temp.findByIdAndUpdate(req.params.id, req.body, { new: true })
        res.status(200).send(data)
        // console.log(ress);
   
}); 



