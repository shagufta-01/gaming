const express = require('express');
const myTransactionController = require('./../controllers/myTransactionController')
const router = express.Router();
const Auth = require("./../middlewares/auth")

router.post("/myTransaction", myTransactionController.myTransaction );

router.patch('/myTransaction/bonus/:id', myTransactionController.myTransactionBonusById );

router.patch('/myTransaction/penalty/:id', myTransactionController.myTransactioPenaltyById )

router.get("/myTransaction/user/:id", Auth, myTransactionController.myTransactionUserById)

module.exports = router
