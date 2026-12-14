import { useEffect, useState } from 'react'
import '../App.css'
import 'bootstrap/dist/css/bootstrap.css';
import 'bootstrap/dist/js/bootstrap.js';
import RouteContainer from '../RouteContainer';
import RightConntainer from '../components/RightConntainer';
import socket from './socket';
import { BrowserRouter } from 'react-router-dom';
import { globalProfileData } from '../features/profile/profileSlice'
import { useDispatch } from 'react-redux';
import { fetchWbsiteSetting } from '../components/commonApis/commonApi';
import { settingWebsite } from '../components/commonApis/commonSlice';


function App() {
  const dispatch = useDispatch()
  const [liveSize,setLiveSize] = useState()
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    if (token) {
      setIsLoggedIn(true);
      socket.emit('joinUser', token);
    }
  }, [token]);

// useEffect(()=>{
//   socket.emit('settingList')
// },[])

 useEffect(() => {
        socket.on('setSettingList', (res) => {
            dispatch(settingWebsite(res?.data[0]));
        })
    }, [socket]);

  useEffect(() => {
    dispatch(fetchWbsiteSetting());
  }, [dispatch]);

  

  useEffect(() => {
    
    socket.on("setProfile", (data) => {
      dispatch(globalProfileData(data))
    })
    socket.on("liveUsers", (data) => {
      setTimeout(() => {
      setLiveSize(data?.size)
      },);
    })
    socket.on("loginUsers", (data) => {

    })
    socket.on("disconnect", (data) => {
      socket.emit("joinUser", token);
    });

  }, [socket])


  return (
    <>
      <BrowserRouter>
        <div className='main_parent'>
          <div className='container-fluid'>
            <div className='row '>
              <div className='col-lg-4 col-md-4 col-sm-12 p-0 left_parent_main m-auto'>
                 <RouteContainer socket={socket} liveSize={liveSize} />
              </div>
            </div>
          </div>
        </div>
      </BrowserRouter>
    </>
  )
}

export default App
