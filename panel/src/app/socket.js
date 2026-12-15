import io from "socket.io-client";
let devUrl = 'http://localhost:5000/';
let liveUrl = 'https://api.ncrfun.com/';

const socket = io(devUrl, {
  transports: ["websocket"],
});

socket.on("connect_error", () => {
  socket.io.opts.transports = ["polling", "websocket"];
});

export default socket;
