const express = require("express");
const router = express.Router();
const transactionController = require("./../controllers/transactionController");
const Auth = require("../middlewares/auth");
const {roleBase} = require('../utils/commonService')
const multer = require('multer');
const path = require('path')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public");
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({
    storage: storage,
});



// router.post("/razor-pay-deposit",Auth, transactionController.razorPayTestReq);

router.get("/razor-pay-txn-status/:id",Auth, transactionController.razorPayTxnStatus);

router.post("/withdraw-request", Auth, transactionController.withdrawRequest);

router.post("/withdraw-request-approve", Auth , roleBase("Admin" , "Agent"), transactionController.withdrawRequestmannualApprove);

router.get("/all-deposit", Auth , roleBase("Admin" , "Agent"), transactionController.allDeposit);

router.get("/all-withdraw", Auth , roleBase("Admin" , "Agent"), transactionController.allWithdraw);

//Dashboard
router.get("/admin/total/deposite", Auth , roleBase("Admin" , "Agent")  , transactionController.getTotalDepositeAmount);

router.post('/create-order-zap', Auth, transactionController.createOrderZapupi);

router.post('/zap-webhook',transactionController.webhookZapupi);

router.post('/order-status-zap', Auth, transactionController.checkOrderStatusZapupi);
// bingPayInitiatePay

router.post('/bingpay-int-pay',Auth,transactionController.bingPayInitiatePay);

router.post('/bingpay-out',Auth,transactionController.bingPayOut);

router.get('/bingpaycb',transactionController.bingPayCallback);

router.post('/update-utr',Auth,transactionController.updateUtr);

router.post('/redeposit-clean',Auth,roleBase("Admin" , "Agent"),transactionController.re_depositPay);

router.post('/req-manual-deposit',Auth,upload.array('file'),transactionController.reqMannualDeposit);

router.post('/req-manual-approve',Auth,transactionController.withdrawRequestApprove);

router.post('/req-manual-client',Auth,transactionController.reqManualDepositClientSide);

router.post('/req-manual-admin',Auth,transactionController.reqManualDepositAdminSide);

router.post('/edit-amount-deposit',Auth,transactionController.editAmountOpt);

router.post('/req-manual-admin-direct',Auth,transactionController.reqManualDepositAdminSideDirect);

router.post('/exchange-wallet',Auth,transactionController.exchangewallet);


router.post("/withdraw-req-approve-mannual", Auth, roleBase("Admin" , "Agent") , transactionController.withdrawRequestApprove)


router.get("/action-amount-admin/:id", Auth, roleBase("Admin" , "Agent") , transactionController.actionByAdminAmount)

router.get("/per-day-record", Auth, roleBase("Admin" , "Agent") , transactionController.perDayCount)

router.get("/balance-check-mypay" , transactionController.balanceCheckMyPay)

router.get('/transaction-status-mypay',transactionController.transactionStatusMyPayout);

router.get("/mark-passed/:id" ,Auth, transactionController.markAsPassed)
// markAsPassed

router.post("/withdraw-time-user/:id", Auth, roleBase("Admin" , "Agent") , transactionController.userWithdrawlTime)


router.post("/create-order",Auth,transactionController.upiGateway);
router.post("/check-status",Auth,transactionController.checkStatus);
// router.post("/upi/callback",transactionController.upiCallback);


router.post('/create-order-imb', Auth, transactionController.createOrderImb);

router.post('/upi/callback',transactionController.webhookImb);

router.post('/order-status-imb', Auth, transactionController.checkOrderStatusImb);




module.exports = router;
