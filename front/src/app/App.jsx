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
    const syncAuth = () => {
      const latestToken = localStorage.getItem("access_token");
      if (latestToken) {
        setIsLoggedIn(true);
        socket.emit('joinUser', latestToken);
      }
    };

    if (socket.connected) {
      syncAuth();
    }
    socket.on("connect", syncAuth);
    return () => {
      socket.off("connect", syncAuth);
    };
  }, [token]);

 useEffect(() => {
    const handleSettingList = (res) => {
      dispatch(settingWebsite(res?.data[0]));
    };
    socket.on('setSettingList', handleSettingList);
    return () => {
      socket.off('setSettingList', handleSettingList);
    };
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchWbsiteSetting());
  }, [dispatch]);

  useEffect(() => {
    const handleProfile = (data) => {
      dispatch(globalProfileData(data));
    };
    const handleLiveUsers = (data) => {
      setTimeout(() => {
        setLiveSize(data?.size);
      });
    };

    socket.on("setProfile", handleProfile);
    socket.on("liveUsers", handleLiveUsers);

    return () => {
      socket.off("setProfile", handleProfile);
      socket.off("liveUsers", handleLiveUsers);
    };
  }, []);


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
