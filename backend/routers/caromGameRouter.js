const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const caromCtrl = require('../controllers/caromGameCtrl')
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/'); // Set the upload directory
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  });
  
  const upload = multer({ storage: storage });
router.get("/get-carom/byId/:gameId", caromCtrl.getCaromGameById);

router.post("/update-room-code/:gameId", caromCtrl.updateCaromRoomCode);


router.post("/validate-room-code/:gameId", caromCtrl.validateRoomCode);


router.post("/carom-result/:id",upload.single('file'), caromCtrl.caromGameResult);




module.exports = router;