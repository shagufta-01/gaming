const express = require('express');
const router = express.Router();
const Auth = require('./../../middlewares/auth')
const multer = require("multer");
const catchAsync = require('./../../utils/catchAsync')
const AppError = require('./../../utils/appError');
const sharp = require('sharp');
const pancardController = require('./../../controllers/kyc/pancardController')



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

const resizePanKyc = catchAsync(async(req,res,next) =>{
    
    if(!req.file) return next()

    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    
    req.file.filename = `kyc-pan-${uniqueSuffix}.jpeg`
    req.file.path = `public/kycdoc/aadharKyc/${req.file.filename}`
   
   await sharp(req.file.buffer)
    .toFormat('jpeg')
    .resize(1000 ,1000)
    .jpeg({qulaity : 90})
    .toFile(`public/kycdoc/aadharKyc/${req.file.filename}`)

    next()

});

const uploadImage = upload.single("docs")

router.post("/pancard/kyc", Auth, uploadImage, resizePanKyc, pancardController.createPanKyc);

router.get("/pancard/detail/:id", Auth, pancardController.getPancardDetailByID);

module.exports = router