const express = require('express');
const router = express.Router();
const Auth = require("./../middlewares/auth")
const reportController = require("./../controllers/reportController")

//Get Transaction All Bonus Report By Admin.... 
router.get("/txn/bonusreports/all", Auth, reportController.getTransBonusReportsAll);

//Get All Penalty Report By Admin....
router.get("/txn/penaltyreports/all", Auth, reportController.getTransacAllPenaltyReport);

//Get All Deposite Transaction report .....
router.get("/txn/depositreports/all", Auth, reportController.getAllTransacDepositeReport)

//Get All Withdrawl Transaction report....
router.get("/txn/withdrawalreports/all", Auth, reportController.getAllTransacWtihdrawlReport);

//Get All Withdrawl Charges Transaction report ....
router.get("/withdraw-charges/all", Auth, reportController.getAllWithdrawCharges);

//Get All Emergency Charges Transaction report ....
router.get("/emergency-charges/all", Auth, reportController.getEmergencyCharges);

module.exports =router;

