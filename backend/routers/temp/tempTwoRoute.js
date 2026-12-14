const express = require('express');
const router = express.Router();
const Auth = require('./../../middlewares/auth')
const tempTwoController = require('./../../controllers/temp/tempTwoController')


router.get("/temp/withdraw/:id", Auth, tempTwoController.getTempWithdrawById);

router.get("/temp/withdraw", Auth, tempTwoController.getTempWithdraw );

router.patch("/temp/withdraw/:id", Auth, tempTwoController.updateTempWithdrawById);

module.exports = router