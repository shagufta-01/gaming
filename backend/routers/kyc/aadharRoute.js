const express = require('express');
const router = express.Router();
const aadharController = require("../../controllers/kyc/aadharController");
const Auth = require('../../middlewares/auth');
const aadharValidation = require("../../validations/kyc/aadhar");
const helper = require("../../utils/commonService")
const {roleBase} = require('../../utils/commonService')


const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/aadhar-auto-verify-otp',Auth,aadharValidation.validateAadharForOtp,aadharController.autoAadharOtp);

router.post('/aadhar-auto-verify',Auth,aadharValidation.validateAadharForVerify,aadharController.autoAadharVerify);

router.get('/aadhar-details/:id',Auth,aadharController.getAadhar);

router.post('/offline-kyc',Auth,upload.fields([{ name: 'front', maxCount: 1 }, { name: 'back', maxCount: 1 }]),aadharValidation.validateOfflineAadharKyc,aadharController.offlineAadharKyc);

router.post('/verify-offline-kyc/:id',Auth,aadharController.verifyOfflineKyc);

router.get('/aadhar-kyc-list',Auth,aadharController.allAadharVerified);

router.delete('/delete-aadhar-kyc/:id',Auth,helper.roleBase("Admin","Agent"),aadharController.deleteKyc);

router.get("/admin/user/kyc/:id", Auth, roleBase("Admin","Agent"), aadharController.getDataByAdminKycById);

//Pending Kyc List in Dashboard
router.get("/get-kyc-list", Auth, roleBase("Admin","Agent"), aadharController.getAllTypeKycList);

//completed Kyc List in dashboard 
// router.get("/completed-kyc-all", Auth, roleBase("Admin","Agent"),aadharController.getCompletedKycList);







module.exports = router;

