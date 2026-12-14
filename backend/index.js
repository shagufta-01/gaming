const express = require('express');
const http = require('http');
const path = require('path');
const mongoose = require('mongoose')
const cors = require("cors")
const morgan = require('morgan');
const connectToMongoDB = require('./utils/mongoConnect');
const errorHandler = require('./middlewares/handleError');
const bodyParser = require('body-parser');
const globalErrorhandler = require('./controllers/errorController')
require('dotenv').config();
require('dotenv').config({ path: './config.env' });
const { initializeSocket, getSocketInstance } = require('./socketServer');
const userRoute = require("./routers/userRoute")
const aadhaarRoute = require("./routers/kyc/aadharRoute")
const notificationRoute = require("./routers/notificationRoute")
const gameTypeRoute = require("./routers/gameTypeRoute")
const gameRoute = require("./routers/gameRouter");
const settingsRoute = require('./routers/settingsRoute')
const myTransactionRoute = require('./routers/myTransactionRoute')
const tempRoute = require('./routers/temp/tempRoute')
const tempTwoRoute = require('./routers/temp/tempTwoRoute')
const transactionRoute = require('./routers/transactionRoute')
const reportRoute = require('./routers/reportRoute')
const gatewayRoute = require('./routers/gatewayRoute')
const pancardRoute = require("./routers/kyc/pancardRoute")
const bustoRouter = require("./routers/payin/busto/transactionRouter")
const imageGenerateRoute = require("./routers/awsImgRote")
const dailyReportRoute = require("./routers/dailyreportRouter")

const {walletCron,deleteOldPendingDeposits,updateGameStatuses} = require('./utils/snapcron')

const AppError = require('./utils/appError');
const {txnChrone} = require('./controllers/transactionController');
const { moveNewBattlesToRunningCron,refreshPermanentRunningBattlesCron,removeExpiredRunningBattlesCron } = require('./utils/botTableCron');
const PORT = process.env.PORT || 6500;
const app = express();
app.use(errorHandler);
app.use(express.json())
app.use(express.raw())
app.use(express.text())
app.use(cors());
const server = http.createServer(app);


app.use((req, res, next) => {
  // Set CORS headers to allow requests from all origins
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Call next middleware
  next();
});

app.use('/images', express.static(path.join(__dirname, 'localImages')));

app.use(async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  req.session = session;
  next();
});

app.use("/public", express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/api", userRoute);
app.use("/api",notificationRoute)
app.use("/api", aadhaarRoute);
app.use("/api", gameTypeRoute);
app.use("/api", gameRoute);
app.use('/api', settingsRoute);
app.use('/api', myTransactionRoute);
app.use('/api' , tempRoute );
app.use('/api' , tempTwoRoute);
app.use('/api',gatewayRoute);
app.use('/api' , transactionRoute);
app.use('/api', pancardRoute)
app.use('/api' , reportRoute);
app.use('/api' , bustoRouter);
app.use('/api', imageGenerateRoute);
app.use('/api', dailyReportRoute);




initializeSocket(server);
app.set('socketio', getSocketInstance());
walletCron();
txnChrone(getSocketInstance())
moveNewBattlesToRunningCron()
refreshPermanentRunningBattlesCron()
removeExpiredRunningBattlesCron()

connectToMongoDB()
    // .then(() => {
    //     console.log("mongodb connected")
    // })
    // .catch(error => {
    //     console.log('Error connecting to MongoDB:', error);
    // });

process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled promise rejection:', reason);
    process.exit(1);
});

app.get('/api/test', (req, res) => {
    res.json({ message: 'This is a test API endpoint' });
});

//Handled all the route error
app.all('*', (req, res, next) => {
    next(
      new AppError(
        ` can't get ${req.originalUrl} ...Please check route in server`,
      ),
    );
  });
  
  app.use(globalErrorhandler);

server.listen(PORT, () => {
    // console.log(`Server is running on http://13.54.229.72:${PORT}`);
    console.log(`Server is running on http://localhost:${PORT}`);
});
