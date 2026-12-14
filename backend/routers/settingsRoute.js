const express = require('express');
const router = express.Router();
const settingsController = require('./../controllers/settingsController')
const Auth = require("./../middlewares/auth");
const multer = require("multer");
const { roleBase } = require('../utils/commonService');


const storage = multer.memoryStorage();
const upload = multer({ storage });


const uploadImages =  upload.fields([
  { name: 'favicon', maxCount: 1 }, 
  { name: 'Logo', maxCount: 1 }, 
  { name: 'SmallLogo', maxCount: 1 }, 
  { name: 'LandingImage1', maxCount: 1 }, 
  { name: 'LandingImage2', maxCount: 1 },
  { name: 'LandingImage3', maxCount: 1 },
  { name: 'LandingImage4', maxCount: 1 },
  { name: 'ludokingClassic', maxCount: 1 },
  { name: 'ludokingHost', maxCount: 1 },
  { name: 'ludokingPopular', maxCount: 1 },
  { name: 'ludoking1G', maxCount: 1 },
  { name: 'ludokingSnake', maxCount: 1 },
  { name: 'rkludoClassic', maxCount: 1 },
  { name: 'rkludoPopular', maxCount: 1 },
  { name: 'rkludo1G', maxCount: 1 },
  { name: 'welcomeBanner1', maxCount: 1 },
  { name: 'welcomeBanner2', maxCount: 1 },
  { name: 'welcomeBanner3', maxCount: 1 },
  { name: 'qrCodeImage', maxCount: 1},
  
   { name: 'upiQr0', maxCount: 1 },
  { name: 'upiQr1', maxCount: 1 },
  { name: 'upiQr2', maxCount: 1 },
  { name: 'upiQr3', maxCount: 1 },
  { name: 'upiQr4', maxCount: 1 },
  { name: 'upiQr5', maxCount: 1 },
  { name: 'upiQr6', maxCount: 1 },
  { name: 'upiQr7', maxCount: 1 },
  { name: 'upiQr8', maxCount: 1 },
  { name: 'upiQr9', maxCount: 1 },
  { name: 'upiQr10', maxCount: 1 }
])


router.post("/settings",Auth, roleBase("Admin","Agent"),uploadImages, settingsController.settings)


  router.get('/settings/data' , settingsController.settingsData)

  module.exports = router;

