const catchAsync = require("./../../utils/catchAsync")
const panCard = require("./../../schema/kyc/panCard")

exports.createPanKyc = catchAsync(async (req, res) => {
    const { Name, FatherName, DOB, Gender, Number } = req.body
   
        const data = new panCard({
            Name,
            FatherName,
            DOB,
            Gender,
            Number,
            docs: req.file.filename,
            User: req.user.id
        })
        await data.save()
        res.status(201).send({ status : true , msg : "Kyc Details Sucessfully Uploaded" , data})
       
    
})


exports.getPancardDetailByID = catchAsync(async (req, res) => {
    const query = req.params.id;
    const data =   await panCard.findById({query});
        res.status(200).send({ststus : true , msg :"Success" , data})
       
});


