const express = require('express');
const router = express.Router();
const multer = require('multer');
const gameController = require("../controllers/gameController");
const botTableController = require("../controllers/botBattlesController");
// const systemLudocontroller = require("../controllers/systemLudo");
// const newGamecontroller = require("../controllers/newGameController");

const Auth = require('../middlewares/auth');
const {roleBase} = require('../utils/commonService')
const path = require('path')

const storage = multer.memoryStorage();

const upload = multer({ storage });

router.post("/create-challange",Auth,gameController.createChallange)
router.patch("/challange/roomcode/:id",Auth,gameController.generateRoomCode);
router.get("/game/status/ludoking/:gameId",Auth,gameController.checkGameStatusLudoKing);
router.get("/au-result/:id",Auth,gameController.postResult)

router.put("/accept-challange/:id",Auth,gameController.acceptChallange)

router.put("/challange/running/update/:id",Auth,gameController.updateChallange)

router.put("/challange/running/:gameType/:id",Auth,gameController.requestGameTypebattle)

router.delete("/challange/delete/:id",Auth,gameController.deleteBattle)

router.put("/challange/reject/:id",Auth,gameController.rejectBattle)

router.get("/total-user-games/:id",Auth,gameController.totalGameUsr)

router.get("/game/history/user/:id",Auth,gameController.userGameHistory)

router.get("/challange/running/all",Auth,gameController.runningBattles);

router.patch("/challange/request/running/:id",Auth,gameController.requestbattle);

// router.patch("/challange/roomcode/:id",Auth,gameController.generateRoomCode);

router.get("/challange/user/:id",Auth,gameController.getUserBattle);

router.get("/challange/open",Auth,gameController.openBattles);
router.put("/battle/update-game-status/admin/:id", Auth,roleBase('Admin','Agent'), gameController.updateGameStatusByAdmin);


//Get Challenge Data By User Id
router.get("/get_challenge/user/:id", Auth, gameController.getChallengeUserById);

// router.get("/all/challenges", Auth, gameController.getAllchallenges)
// Get All Type Of Challenges Regarding Status also in Dashboard....

router.get("/all/challenges", Auth, gameController.getAllChallengesByStatus)

// battle result 
// router.post("/battle/result/:id", Auth,upload.single('file'), gameController.challengeResult);
router.post("/battle/result/:id", Auth, gameController.challengeResult);
// router.get("/game/status/ludoking/:gameId",Auth,gameController.checkGameStatusLudoKing);

// conflict resolved admin
router.post("/battle/result/admin/:id", Auth,roleBase('Admin','Agent'), gameController.challangeResultByAdmin);

router.post("/battle/cancelled-result/admin/:id", Auth,roleBase('Admin','Agent'), gameController.challangeCancelledResultByAdmin);

router.get('/battle-challenge/:id', Auth , roleBase('Admin','Agent'), gameController.challangeById);

//Admin All Challenge Dashboard All
// router.get("/admin/challange/dashboard/all", Auth, gameController.getAdminAllChallengeDashboard);

router.get('/user/total/battles/:id',Auth,gameController.userTotalBattles);

router.get('/session',gameController.checksession);

// router.get("/game/status/ludoking/:gameId",Auth,gameController.checkGameStatusLudoKing);

// router.get('/static-ludo-battle',systemLudocontroller.createChallangeStatic)

// router.post('/ludo-match-making',systemLudocontroller.matchMaking)


// router.post('/ludo-game-cancel',systemLudocontroller.cancelGame)

// router.get('/ludo-running-battles',systemLudocontroller.runningBattlesLudo)



// router.get('/classic-ludo-battle',newGamecontroller.createChallangeClassic);

// router.post('/join-classic-battle',Auth,newGamecontroller.joinClassicbattle);

// router.get('/myrunning-battle',Auth,newGamecontroller.myRunningBattle);

// router.get('/myopen-battle',Auth,newGamecontroller.myOpenBattles);

// router.get('/otherrunning-battle',Auth,newGamecontroller.otherRunningBattles);

// router.get('/all-game-list', gameController.allGameList);

// router.get('/all-complete-Game',Auth, gameController.completeGameList);

// router.get('/all-cancelled-Game',Auth, gameController.cancelledGameList);

// router.get('/all-conflict-Game',Auth, gameController.conflictGameList);

// router.get('/all-pending-Game',Auth, gameController.pendingGameList);

// router.get('/all-running-Game',Auth, gameController.runnningGameList);

// router.get('/all-new-Game',Auth, gameController.newGameList);


router.get('/generate-battle-bot',botTableController.generateBattles);

router.get('/update-running-bot/:id',Auth,botTableController.updateBotRunning);




module.exports = router