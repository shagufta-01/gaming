const CryptoJS = require("crypto-js");

const SECRET_KEY = process.env.SECRET_KEY || "your_secret_key"; // Use env variable for security

// 🔹 Encrypt Data
const encryptData = (data) => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
};

// 🔹 Decrypt Data
const decryptData = (cipherText) => {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    console.error("Decryption Error:", error);
    return null;
  }
};

module.exports = { encryptData, decryptData };
