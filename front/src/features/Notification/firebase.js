// src/firebase.js
import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

// ✅ Your Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyCNfVEXeUuOxC9owJXkhsGSWP9e5ydWjJ8",
  authDomain: "livefun-3d20b.firebaseapp.com",
  projectId: "livefun-3d20b",
  storageBucket: "livefun-3d20b.appspot.com",
  messagingSenderId: "590651913500",
  appId: "1:590651913500:web:41d4424672673e033a76d9",
  measurementId: "G-TXLJ9Z9F9L"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Export messaging
const messaging = getMessaging(app);
export { messaging };