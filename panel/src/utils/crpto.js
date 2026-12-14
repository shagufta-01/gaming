import CryptoJS from "crypto-js";

const SECRET_KEY = "d6a1e4c9d29c438b95a0f5f614be7e4f3e2e888923e12e9c2a4d1c462cd8271e"; 

// 🔹 Decrypt Data (Frontend)
export const decryptData = (cipherText) => {
    try {
      const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      console.error("Decryption Error:", error);
      return null;
    }
  };