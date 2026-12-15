import io from "socket.io-client";

const devHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const devUrl = `http://${devHost}:5000`;
const liveUrl = 'https://gaming-1-0wbz.onrender.com';

// build ke time automatically sahi URL chunega
export const BASE_URL = import.meta.env.PROD ? liveUrl : devUrl; // CRA: process.env.NODE_ENV === 'production'
export const imageBaseUrl = BASE_URL;

const socket = io(BASE_URL, {
  transports: ["websocket"],
  query: {
    // token connect hone ke time pe padho, file load hote waqt nahi
    token: localStorage.getItem('access_token'),
  },
});

socket.on("connect_error", () => {
  socket.io.opts.transports = ["polling", "websocket"];
});

export default socket;