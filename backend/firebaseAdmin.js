// const admin = require("firebase-admin");
// const getMessaging = require("firebase-admin/messaging")
// const dotenv = require('dotenv');
// dotenv.config({ path: './config.env' });




// const serviceAccount = process.env.GOOGLE_APPLICATION_CREDENTIAL;

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount)
// });

const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json"); // your downloaded private key

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;