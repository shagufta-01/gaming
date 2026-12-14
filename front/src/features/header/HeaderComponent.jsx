import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { RxHamburgerMenu } from "react-icons/rx";
import { NavLink } from "react-router-dom";
import { SlHome } from "react-icons/sl";
import { BsWallet, BsWhatsapp } from "react-icons/bs";
import { FiUser, FiUsers } from "react-icons/fi";
import { BiMessageSquareDetail } from "react-icons/bi";
import {
  IoMdClose,
  IoIosNotificationsOutline,
  IoIosNotifications,
} from "react-icons/io";
import { FaRegRectangleList } from "react-icons/fa6";
import { MdOutlineFileDownload, MdOutlineDarkMode } from "react-icons/md";
import { HiDownload, HiOutlineClipboardList } from "react-icons/hi";
import { useDispatch, useSelector } from "react-redux";
import { BiWallet } from "react-icons/bi";
import { FaMoneyBillWave } from "react-icons/fa6";
import { imageBaseUrl } from "../../utils/helperFunction";
import Cookies from "js-cookie";
import DarkTheme from "../../components/DarkTheme";
import { usePWAInstallPrompt } from "../../components/DownloadButton";

const HeaderComponent = ({ socket, liveUsers, userProfileData }) => {
  const navigate = useNavigate()
  const { isInstallable, handleInstallClick } = usePWAInstallPrompt();
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent,
  );
  const settingData = websiteSetting?.data || websiteSetting;

  const audioRef = useRef();
  // const [userProfileData, setuserProfileData] = useState(null)
  const [notification, setNotification] = useState(null);
  // const [settingData, setSettngData] = useState();

  const data = useSelector((state) => state.updateContentSlice);
  const [isOpen, setIsOpen] = useState(false);

  const token = localStorage.getItem("access_token");
  const userId = localStorage.getItem("udata");

  // useEffect(() => {
  //     socket.emit('getUserProfile', userId)
  // }, [liveUsers]);
  // //get user profile data socket ======================
  // useEffect(() => {
  //     socket.on('setUserProfile', (data) => {
  //         if (data?.data) {
  //             setuserProfileData(data.data);
  //         }

  //     })
  // }, [socket])

  // const cockieProfile = Cookies.get('user') && JSON.parse(Cookies.get('user'))
  let cockieProfile = null;

  const userCookie = Cookies.get("user"); // Get cookie value

  if (userCookie) {
    try {
      cockieProfile = JSON.parse(userCookie); // Parse only if valid JSON
    } catch (error) {
      console.error("Error parsing cookie:", error);
      cockieProfile = null;
    }
  }

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const handleLinkClick = () => {
    socket.emit("readNotification", userId);
    setIsOpen(false);
  };

  const [isdropdownVisible, setIsdropdownVisible] = useState(false);

  const toggleDiv = () => {
    setIsdropdownVisible(!isdropdownVisible);
  };

  useEffect(() => {
    socket.emit("reciveNotification", userId);
  }, [userId, liveUsers]);

  useEffect(() => {
    socket.on("setReciveNotification", (res) => {
      setNotification(res?.data);
    });
  }, [socket]);

  // useEffect(() => {
  //     socket.emit('settingList', null);
  // }, []);

  // useEffect(() => {
  //     socket.on('setSettingList', (res) => {
  //         setSettngData(res?.data[0])
  //     });
  // }, [socket]);

  useEffect(() => {
    if (
      notification &&
      notification.length > 0 &&
      notification.some((item) => !item.isRead)
    ) {
      audioRef?.current?.play();
    }
  }, [notification]);
  return (
    <>
      {token && (
        <div className="simple_header">
          <div className="logo_section">
            <Link to="/home">
              {" "}
              <img
                src="/images/ncr-fun-logo.png"
                alt="logo"
                className="img-fluid logo_img"
              />
            </Link>
          </div>

          {/* <div className="header_buttons_right">
        <div className="header_btn wallet_btn">
          <BiWallet className="btn_icon" />
          <span>{userProfileData?.Wallet_balance.toFixed(2)}</span>
        </div> */}

          <div className="wallet_income_container">
            <NavLink exact to="/add-case" activeClassName="active_link">
              <div className="wallet_btn">
                {/* <img src="https://cdn-icons-png.flaticon.com/128/584/584026.png" /> */}
                <div className="text">
                  <span className="title">Wallet Balance</span>
                  <span className="amount">
                    ₹ {userProfileData?.Wallet_balance.toFixed(2)}
                  </span>
                </div>
              </div>
            </NavLink>

            <NavLink exact to="/redeem" activeClassName="active_link">
              <div className="wallet_btn">
                {/* <img src="https://cdn-icons-png.flaticon.com/128/584/584026.png" /> */}
                <div className="text">
                  <span className="title">Income</span>
                  <span className="amount">
                    ₹ {userProfileData?.referral_wallet}
                  </span>
                </div>
              </div>
            </NavLink>
          </div>
          <div
  className="noti_simple_wrapper"
  onClick={() => {
    socket.emit("readNotification", userId); // mark read
    setNotification((prev) =>
      prev?.map((item) => ({ ...item, isRead: true }))
    ); // UI instantly update
    navigate("/notification"); // go to page
  }}
>
  {notification?.some((item) => !item.isRead) ? (
    <IoIosNotifications className="noti_simple_icon active" />
  ) : (
    <IoIosNotificationsOutline className="noti_simple_icon" />
  )}

  {notification?.filter((item) => !item.isRead).length > 0 && (
    <span className="noti_simple_badge">
      {notification.filter((item) => !item.isRead).length}
    </span>
  )}
</div>
        </div>
      )}
    </>
  );
};

export default HeaderComponent;
