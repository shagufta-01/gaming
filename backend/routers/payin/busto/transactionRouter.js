const express = require('express');
const router = express.Router();
const transactionController = require('../../../controllers/payin/Busto/trabsaction');
const Auth = require('../../../middlewares/auth');
const transactionAController = require('../../../controllers/payout/Busto/transaction')


router.post('/initiate-order-busto',Auth,transactionController.initiateOrder);


router.post('/cb/bustto',transactionController.busttoCb);

router.get('/order-status/bustto/:transactionId',transactionController.orderStatus);

router.post('/payour-check/',transactionAController.withdrawRequestApprove);

router.get('/balance-check-paywize/',transactionAController.balanceCheckPaywize);

router.post('/busto/cb/payout',transactionAController.callbackPayOutPaywize);






module.exports = router;