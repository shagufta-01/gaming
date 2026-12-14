const express = require('express');
const router = express.Router();
const multer = require('multer');
const Auth = require('../middlewares/auth');
const awsImgCtrl = require('../controllers/awsImageUrlCtrl');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/generate-url", upload.single('image'), awsImgCtrl.awsImageUrl);

module.exports = router;
