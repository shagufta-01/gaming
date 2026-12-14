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
      audioRef.current.play();
    }
  }, [notification]);

  return (
    <>
      {token && (
        <div className="header_main_div">
          <div class="element element--1"></div>
          <div className="header_inner_main">
            <div>
              {/* <button onClick={toggleSidebar} className="hamburger-button">
                            {isOpen ? <IoMdClose /> :
                                <div className='humburger_btn'>
                                    <div></div>
                                    <div></div>
                                    <div></div>

                                </div>
                            }
                        </button> */}
              <Link to="/home">
                {" "}
                <img
                  src={
                    settingData?.Logo
                      ? `${imageBaseUrl}${settingData?.Logo}`
                      : "/images/ncr-fun-logo.jpg"
                  }
                  alt="logo"
                  className="img-fluid logo_img"
                />
              </Link>
            </div>

            <div className="">
              <nav className="header_buttons">
                {/* <DarkTheme /> */}
                {/* <NavLink
                                exact
                                to='/support'
                                activeClassName='active_link'
                                onClick={handleLinkClick}
                                className="header_whatsapp"
                            >
                                <BsWhatsapp className="icons" />
                            </NavLink> */}
                <NavLink
                  exact
                  to="/add-case"
                  activeClassName="active_link"
                  onClick={handleLinkClick}
                >
                  {/* <BiWallet className="icons" />  <p>{userProfileData?.Wallet_balance}</p> */}
                  <BiWallet className="icons" />{" "}
                  <p>{userProfileData?.Wallet_balance.toFixed(2)}</p>
                </NavLink>

                <NavLink
                  exact
                  to="/redeem"
                  activeClassName="active_link"
                  onClick={handleLinkClick}
                >
                  <FaMoneyBillWave className="icons" />{" "}
                  <p>{userProfileData?.referral_wallet}</p>
                </NavLink>
                {/* <NavLink
                                exact
                                to='/notification'
                                className='bottom_link '
                                activeClassName='active_link'
                                onClick={handleLinkClick}

                            >
                                <div className="notification_icon">
                                    {notification && notification.length > 0 ? (
                                        <>
                                            {notification.some(item => !item.isRead) ? (
                                                <IoIosNotificationsOutline style={{ color: "red" }}
                                                    className='sidebar_link_icon' />
                                            ) : (
                                                <IoIosNotifications className='sidebar_link_icon' />
                                            )}
                                            <span className="unread_count pt-1"
                                                style={{ color: notification.some(item => !item.isRead) ? "red" : "inherit" }} >
                                                {notification.filter(item => !item.isRead).length}
                                            </span>
                                            <audio ref={audioRef} src="/sounds/noti.wav" />
                                        </>
                                    ) : (
                                        <IoIosNotificationsOutline className='sidebar_link_icon' />
                                    )}
                                </div>
                            </NavLink> */}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* sidebar code */}
      <div className={isOpen ? "sidebar open" : "sidebar close"}>
        <div className="sidebar_main_div">
          <nav className="sidebar_main__nav">
            <NavLink
              exact
              to="/home"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <SlHome className="sidebar_link_icon" />
              <span> Home</span>
            </NavLink>
            <NavLink
              exact
              to="/Profile"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <FiUser className="sidebar_link_icon" />

              <span>My Profile</span>
            </NavLink>

            <NavLink
              exact
              to="/wallet"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <BsWallet className="sidebar_link_icon" />

              <span> My wallet</span>
            </NavLink>
            <NavLink
              exact
              to="/refer"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <FiUsers className="sidebar_link_icon" />

              <span> Refer & Earn</span>
            </NavLink>
            <NavLink
              exact
              to="/history"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <FaRegRectangleList className="sidebar_link_icon" />
              <span> History</span>
            </NavLink>
            <NavLink
              exact
              to="/notification"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <IoIosNotificationsOutline className="sidebar_link_icon" />
              <span> Notification</span>
            </NavLink>
            <NavLink
              exact
              to="/support"
              className="bottom_link "
              activeClassName="active_link"
              onClick={handleLinkClick}
            >
              <BiMessageSquareDetail className="sidebar_link_icon" />

              <span> Support</span>
            </NavLink>

            <a
              exact
              // to='/support'
              className="bottom_link white_link "
              activeClassName="active_link"
              // onClick={handleLinkClick}
              onClick={handleInstallClick}
              // style={{ color: "#fff" }}
            >
              <MdOutlineFileDownload className="sidebar_link_icon" />

              <span> App Download</span>
            </a>
          </nav>
        </div>
      </div>
    </>
  );
};

export default HeaderComponent;
