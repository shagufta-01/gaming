const admin = require("firebase-admin");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "config.env") });

function loadServiceAccount() {
  const raw = process.env.GOOGLE_APPLICATION_CREDENTIAL?.trim();

  if (raw) {
    if (raw.startsWith("{")) {
      return JSON.parse(raw);
    }
    const credentialPath = path.isAbsolute(raw)
      ? raw
      : path.resolve(__dirname, raw);
    if (!fs.existsSync(credentialPath)) {
      throw new Error(
        `GOOGLE_APPLICATION_CREDENTIAL file not found: ${credentialPath}`
      );
    }
    return JSON.parse(fs.readFileSync(credentialPath, "utf8"));
  }

  const defaultPath = path.join(__dirname, "googleServices.json");
  if (fs.existsSync(defaultPath)) {
    return JSON.parse(fs.readFileSync(defaultPath, "utf8"));
  }

  throw new Error("GOOGLE_APPLICATION_CREDENTIAL is missing");
}

const serviceAccount = loadServiceAccount();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

module.exports = admin;