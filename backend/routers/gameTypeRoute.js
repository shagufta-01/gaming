const express = require('express');
const router = express.Router();
const gameTypeController = require("../controllers/gameTypeController");
const Auth = require('../middlewares/auth');
const catchAsync = require('./../utils/catchAsync')
const AppError = require('./../utils/appError');
const multer = require("multer");
const path = require("path");
const sharp = require('sharp');
const {roleBase} = require('../utils/commonService')

// const storage = multer.diskStorage({
//     destination: function (req, file, cb) {
//         cb(null, "public/gameType");
//     },
//     filename: function (req, file, cb) {
//         const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
//         cb(null, uniqueSuffix + path.extname(file.originalname));
//     },
// });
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
    
    req.file.filename = `game-type-${uniqueSuffix}.jpeg`
    req.file.path = `public/gameType/${req.file.filename}`
   
   await sharp(req.file.buffer)
    .toFormat('jpeg')
    .resize(1000 ,1000)
    .jpeg({qulaity : 90})
    .toFile(`public/gameType/${req.file.filename}`)

    next()

})

const uploadImage = upload.single("file")

router.post('/create-game-type',Auth,roleBase("Admin" , "Agent"),uploadImage,resizeGameTypeImage,gameTypeController.gameType);

router.post('/update-variant-type/:id/:variantId',Auth,roleBase("Admin" , "Agent"),uploadImage,resizeGameTypeImage,gameTypeController.updateVariant);

router.post('/delete-variant-type/:id/:variantId',Auth,roleBase("Admin" , "Agent"),gameTypeController.deleteVariant);

router.get('/game-type-list',gameTypeController.gameList);

router.post('/game-lock/:id/:variantId',gameTypeController.lockGame);




module.exports = router;