const express = require('express');
const http = require('http');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const connectToMongoDB = require('./utils/mongoConnect');
const errorHandler = require('./middlewares/handleError');
const bodyParser = require('body-parser');
const globalErrorhandler = require('./controllers/errorController');
require('dotenv').config();
require('dotenv').config({ path: './config.env' });
const { initializeSocket, getSocketInstance } = require('./socketServer');
const userRoute = require('./routers/userRoute');
const aadhaarRoute = require('./routers/kyc/aadharRoute');
const notificationRoute = require('./routers/notificationRoute');
const gameTypeRoute = require('./routers/gameTypeRoute');
const gameRoute = require('./routers/gameRouter');
const settingsRoute = require('./routers/settingsRoute');
const myTransactionRoute = require('./routers/myTransactionRoute');
const tempRoute = require('./routers/temp/tempRoute');
const tempTwoRoute = require('./routers/temp/tempTwoRoute');
const transactionRoute = require('./routers/transactionRoute');
const reportRoute = require('./routers/reportRoute');
const gatewayRoute = require('./routers/gatewayRoute');
const pancardRoute = require('./routers/kyc/pancardRoute');
const bustoRouter = require('./routers/payin/busto/transactionRouter');
const imageGenerateRoute = require('./routers/awsImgRote');
const dailyReportRoute = require('./routers/dailyreportRouter');

const { walletCron, deleteOldPendingDeposits, updateGameStatuses } = require('./utils/snapcron');

const AppError = require('./utils/appError');
const { txnChrone } = require('./controllers/transactionController');
const {
  moveNewBattlesToRunningCron,
  refreshPermanentRunningBattlesCron,
  removeExpiredRunningBattlesCron,
} = require('./utils/botTableCron');

const PORT = process.env.PORT || 6500;
const app = express();
const server = http.createServer(app);

app.use(errorHandler);

/* ---------------- CORS ----------------
 Render > Environment me CORS_ORIGINS set karo (comma se alag):
 CORS_ORIGINS=https://frontend-jjw8.onrender.com,https://tumhara-panel.onrender.com
 Agar set nahi hai to sab origins allow rahenge (jaise pehle tha).
*/
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // no-origin = mobile app / Postman / server-to-server (payment gateway callbacks)
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS: ' + origin));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

/* ---------------- Body parsers ---------------- */
app.use(express.json());
app.use(express.raw());
app.use(express.text());
app.use(bodyParser.urlencoded({ extended: true }));

/* ---------------- Static ---------------- */
app.use('/images', express.static(path.join(__dirname, 'localImages')));
app.use('/public', express.static('public'));

/* ---------------- Health routes ---------------- */
app.get('/', (req, res) => res.send('API is running'));
app.get('/api/test', (req, res) => {
  res.json({ message: 'This is a test API endpoint' });
});

/* ---------------- Mongo session per request ----------------
 Pehle session kabhi close nahi hota tha (leak). Ab response ke baad
 transaction abort (agar commit nahi hua) aur session end ho jata hai.
*/
app.use(async (req, res, next) => {
  try {
    const session = await mongoose.startSession();
    session.startTransaction();
    req.session = session;

    let cleaned = false;
    const cleanup = async () => {
      if (cleaned) return;
      cleaned = true;
      try {
        if (session.inTransaction()) await session.abortTransaction();
      } catch (e) {
        // ignore
      }
      session.endSession();
    };
    res.on('finish', cleanup);
    res.on('close', cleanup);

    next();
  } catch (err) {
    next(err);
  }
});

/* ---------------- Routes ---------------- */
app.use('/api', userRoute);
app.use('/api', notificationRoute);
app.use('/api', aadhaarRoute);
app.use('/api', gameTypeRoute);
app.use('/api', gameRoute);
app.use('/api', settingsRoute);
app.use('/api', myTransactionRoute);
app.use('/api', tempRoute);
app.use('/api', tempTwoRoute);
app.use('/api', gatewayRoute);
app.use('/api', transactionRoute);
app.use('/api', pancardRoute);
app.use('/api', reportRoute);
app.use('/api', bustoRouter);
app.use('/api', imageGenerateRoute);
app.use('/api', dailyReportRoute);

/* ---------------- Socket + crons ---------------- */
initializeSocket(server);
app.set('socketio', getSocketInstance());
walletCron();
txnChrone(getSocketInstance());
moveNewBattlesToRunningCron();
refreshPermanentRunningBattlesCron();
removeExpiredRunningBattlesCron();

connectToMongoDB();

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1);
});

// sirf log karo, server band mat karo
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

/* ---------------- 404 + error handler (sabse last me) ---------------- */
app.all('*', (req, res, next) => {
  next(new AppError(` can't get ${req.originalUrl} ...Please check route in server`));
});

app.use(globalErrorhandler);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});