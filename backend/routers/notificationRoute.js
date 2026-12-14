const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const Auth = require('../middlewares/auth');

router.post("/save-token", notificationController.saveToken);


module.exports = router;