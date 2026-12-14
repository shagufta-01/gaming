import io from "socket.io-client";
let token = localStorage.getItem('access_token');
let devUrl = 'http://localhost:6150';
let liveUrl = 'https://gaming-1-0wbz.onrender.com';


const socket = io(devUrl, {
  transports: ["websocket"],
  query: {
    token: token
  }
});

socket.on("connect_error", () => {
  socket.io.opts.transports = ["polling", "websocket"];
});

export default socket;
