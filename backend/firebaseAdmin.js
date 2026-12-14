const admin = require("firebase-admin");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "config.env") });

const rawServiceAccount = process.env.GOOGLE_APPLICATION_CREDENTIAL;

if (!rawServiceAccount) {
  throw new Error("GOOGLE_APPLICATION_CREDENTIAL is missing");
}

const serviceAccount = JSON.parse(rawServiceAccount);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

module.exports = admin;