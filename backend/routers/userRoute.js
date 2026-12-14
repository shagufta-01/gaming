const express = require('express');
const router = express.Router();
const userController = require("../controllers/userController");
const Auth = require('./../middlewares/auth');
const {roleBase} = require('../utils/commonService')

router.post('/login',userController.login);
router.post('/verify-bank', Auth, userController.verifyBankDetails);

router.post('/login-finish',userController.loginFinish);

router.post('/logout',Auth,userController.logout);

router.post('/register/admin',userController.registerAdmin);

router.post('/login/admin',userController.loginAdmin);

router.post('/login/admin/finish',userController.loginAdminFinish);

router.get('/user/profile',Auth,userController.userProfile);

router.get('/admin/profile',Auth,roleBase("Admin","Agent"),userController.adminProfile);
router.post('/admin/edit/commission/:id',Auth,roleBase("Admin","Agent"),userController.editUserCommission);
router.put('/admin/toggle-bank-edit',Auth,userController.toggleBankEdit);
router.get("/users-old",Auth, userController.getUsersUpdatedBeforeFiveDays);
router.post('/admin/toggle-view-site',Auth,userController.toggleViewSite);
router.get("/user-refered-list",userController.allReferedUser)
// router.post('/aadhaar/generate-otp',Auth,userController.onlineKyc);
// router.post('/aadhaar/verify-otp',Auth,userController.onlineKycVerification);

router.post('/user/profile/edit',Auth,userController.editUserProfile);

router.post('/admin/profile/edit',Auth,userController.adminProfileEdit);

router.post('/user/block/:id',Auth,roleBase("Agent","Admin"),userController.blockUser);

router.get('/admin/list/all',Auth,roleBase("Agent","Admin"),userController.allAdminList);

router.get('/user/refer/count/:id',Auth,userController.userReferCount);
router.post('/apply-refer' , Auth ,roleBase("Admin" , "Agent"), userController.applyRefer);
router.post('/change-refer' , Auth , userController.changeRefer);
//All User List
router.get("/User/all",userController.getAllUserList);

//view button in Admin Panel getting data of specific user...
router.get("/get/user/:id", Auth, roleBase("Admin", "Agent"), userController.getUserById);

//Get All Penatlty list in Dashboard.....
// router.get("/admin/User/all/panelty", Auth, roleBase("Admin","Agent"), userController.getUserAllPenalty );

//Update Secific User By Admin
router.patch('/admin/edit/user/:id', Auth, roleBase('Admin'), userController.updateUserByAdmin);

//Admin All Data On Dashboard
router.get("/admin/commision/overview/data",Auth  ,roleBase('Admin') , userController.getComissionOverview);

//Admin User Overview
router.get("/dashboard/user/overview" , Auth , roleBase('Admin') , userController.userOverview);

//Deposite
router.get("/user/deposit/:id", Auth,roleBase("Admin", "Agent"),userController.userDepositHistoryByID );

//Deposite History Mannual
router.get("/user/deposit-mannual/:id", Auth,roleBase("Admin", "Agent"),userController.userDepositHistoryMannualByID );

//user Withdraw History
router.get("/user/withdraw/history/:id", Auth,roleBase("Admin", "Agent"),userController.userWithdrawHistoryById );

//user Wallet Transfer History
router.get("/user/wallet-transfer/history/:id", Auth,roleBase("Admin", "Agent"),userController.userWalletTransferById );

//user Withdraw History Mannual
router.get("/user/withdraw-manual/history/:id", Auth,roleBase("Admin", "Agent"),userController.userWithdrawHistoryMannualById );

//User Referral History
router.get("/user/referal/history/:id", Auth,  userController.userReferralHistory);

//create Bonus to User By Admin
router.post('/create/user/bonus/:id', Auth, roleBase("Admin", "Agent"), userController.createBonusByAdmin );

//Dashboard Bonus List
router.get('/user/bonus/:id' , Auth , roleBase("Admin" , "Agent") , userController.getBonusListByUser);

//create Penalty to User By Admin
router.post('/create/user/penalty/:id', Auth, roleBase("Admin", "Agent"), userController.createPenaltyByAdmin );

router.post("/user/referal/reedem", Auth, userController.referalReedemUser );



//Dashboard Penalty List
router.get('/user/penalty/:id', Auth, roleBase("Admin", "Agent"), userController.getPenaltyListByAdmin);


//Admin Earnings
router.get("/admin/total/Earning", Auth, roleBase('Admin') , userController.getAdminEarnings )


//User Balance
router.get("/user/ballance",Auth , userController.getUserBalance);

router.get("/admin/earn",  Auth , roleBase("Admin" , "Agent")  , userController.adminEarn);

router.get("/delete/account/details/:id",  Auth , roleBase("Admin" , "Agent")  , userController.deleteAccountDetails);

router.get('/agent-admin-list' , Auth ,roleBase("Admin" , "Agent"), userController.agentAdminList);





module.exports = router;