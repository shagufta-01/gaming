import io from "socket.io-client";
const devHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const devUrl = `http://${devHost}:5000/`;
const liveUrl = "https://gaming-1-0wbz.onrender.com/";

const socket = io(import.meta.env.PROD ? liveUrl : devUrl, {
  transports: ["websocket"],
  query: {
    token: localStorage.getItem("access_token"),
  },
});

socket.on("connect_error", () => {
  socket.io.opts.transports = ["polling", "websocket"];
});

export default socket;
