import { useEffect, useState } from 'react'
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap/dist/js/bootstrap.js';
import '../../public/css/base.css'
import '../App.css'
import RouteContainer from '../RouteContainer'
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

function App({ socket }) {
  const navigate = useNavigate()
  const token = localStorage.getItem("access_token");
  const [size, setSize] = useState()
  const alertVoice = useSelector(state => state?.allTransactionContentSlice?.isSound);

  useEffect(() => {
    socket.emit('connection')
  }, [])

  useEffect(() => {
    socket.emit('joinUser', token);
  }, [token])

  useEffect(() => {
    socket.on("setProfile", (data) => { })
    socket.on("liveUsers", (data) => {
      setSize(data.size)
    })
    socket.on("disconnect", () => {
      socket.emit("joinUser", token);
    });
  }, [socket, token])

  useEffect(() => {
    if (!token) {
      navigate("/")
    }
  }, [])

  // 🔊 Play alert sound when alertVoice is true
  useEffect(() => {
    if (alertVoice) {
      const audio = new Audio('/sounds/alert.mp3'); // put your sound file in "public/sounds/alert.mp3"
      audio.play().catch(err => console.log('Sound play error:', err));
    }
  }, [alertVoice])

  return (
    <>
      <RouteContainer socket={socket} size={size} />
    </>
  )
}

export default App
