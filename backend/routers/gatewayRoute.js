const express=require("express");
const router = express.Router()
const gatewayController = require('../controllers/gatewayController')
const Auth = require("../middlewares/auth")
const multer = require("multer");
const { roleBase } = require("../utils/commonService");
const storage = multer.memoryStorage();
const upload = multer({ storage });




const uploadImages = upload.fields([{ name: "image", maxCount: 1 }])


router.post("/gateway-settings", Auth,roleBase("Admin","Agent"), gatewayController.gatewaySettings )

router.post("/gatewaysettings/change_qr",uploadImages,
gatewayController.gatewaySttingsChnageQr  
);

router.get("/gatewaysettings/data", gatewayController.gatewaySettingsData);

module.exports = router;