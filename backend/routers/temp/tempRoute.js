const express = require('express');
const router = express.Router();
const tempController = require('../../controllers/temp/tempController')
const Auth = require('../../middlewares/auth');
const catchAsync = require('../../utils/catchAsync')
const AppError = require('../../utils/appError');
const multer = require("multer");
const path = require("path");
const sharp = require('sharp');

const multerStorage  = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image') ) {
        cb(null, true);
    } else {
        cb(new AppError('Not an image, Please upload only images',400), false);
    }
};

const upload = multer({
    storage: multerStorage,
    fileFilter : fileFilter,
    limits: {
        fileSize: 100000000000,
    },
});

const resizeGameTypeImage = catchAsync(async(req,res,next) =>{
    
    if(!req.file) return next()

    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    
    req.file.filename = `${uniqueSuffix}.jpeg`
    req.file.path = `public/${req.file.filename}`
   
   await sharp(req.file.buffer)
    .toFormat('jpeg')
    .resize(1000 ,1000)
    .jpeg({qulaity : 90})
    .toFile(`public/${req.file.filename}`)

    next()

})

const uploadImage = upload.single("front")

router.post("/temp/deposite", Auth,uploadImage, resizeGameTypeImage , tempController.tempDeposite );

router.get("/temp/deposite/:id", Auth, tempController.tempDepositeById);

router.get("/temp/deposite", Auth, tempController.getTempDeposite);

router.get("/temp/deposit/pending", tempController.getTempDepositePending);

router.get("/temp/deposit/all", Auth, tempController.getTempDepositeAll );

router.get("/temp/deposite/all/all/all", Auth, tempController.getTempDepositeDataAll)

router.get("/temp/withdraw/all/all/all", Auth,tempController.getTempWithdrawDataAll )
//=============================used=======================================================
router.get("/temp/withdraw/all/pending", tempController.getTempWithdrawPendingDataAll)
//=============================used=======================================================
router.get("/temp/user/txn",Auth, tempController.userTxn);

router.get("/temp/withdraw/all/success",tempController.getTempWithdrwaSucessDataAll) 

router.patch("/temp/deposite/:id", Auth, tempController.updateTempDepositeDataById )

router.post("/temp/withdraw", Auth, tempController.createTempWithdraw)

router.patch("/temp/withdraw/:id", Auth, tempController.updateTempWithdrawDataById)

router.patch("/withdraw-reject/:id", tempController.updateTempWithdrawDataById)

router.patch("/temp/withdraw/reject/:id", Auth,tempController.checkConditionWithdrawRejectById )

router.patch("/temp/deposite/cancelled/:id", Auth, tempController.tempDepositeCancelled)

router.delete("/temp/deposit/delete/:id", Auth, tempController.deleteTempDepositeById)

module.exports = router




