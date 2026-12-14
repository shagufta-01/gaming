import React, { useEffect, useState } from "react";
import LudoGameList from "./LudoGameList";
import CardGameList from "./CardGameList";
import CricketGameList from "./CricketGameList";
import { useSelector } from "react-redux";
import { usePWAInstallPrompt } from "../../components/DownloadButton";
import { HiDownload } from "react-icons/hi";
import { Carousel } from "react-bootstrap";
import KycModel from "../kyc/KycCompo";
import { Link } from "react-router-dom";

const LandingComponent = ({ socket, liveUsers }) => {
  const { isInstallable, handleInstallClick } = usePWAInstallPrompt();

  const [userProfileData, setUserProfileData] = useState(null);
  const [showKyc, setShowKyc] = useState(false);
  const [gameType, setGameType] = useState("ludo");
  const [gameList, setGameList] = useState([]);

  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent,
  );
  const settingData = websiteSetting?.data || websiteSetting;

  const { isLoading } = useSelector((state) => state.gameShowContentSlice);

  const userId = localStorage.getItem("udata");
  const token = localStorage.getItem("access_token");

  /* ================= USER PROFILE ================= */
  useEffect(() => {
    if (token && socket) {
      socket.emit("getUserProfile", userId);
    }
  }, [token, socket, userId]);

  useEffect(() => {
    if (!socket) return;

    const handleProfile = (res) => {
      setUserProfileData(res?.data);
    };

    socket.on("setUserProfile", handleProfile);

    return () => {
      socket.off("setUserProfile", handleProfile);
    };
  }, [socket]);

  /* ================= GAME LIST ================= */
  useEffect(() => {
    if (socket && userId) {
      socket.emit("gameList", userId, gameType);
    }
  }, [socket, userId, gameType, liveUsers]);

  useEffect(() => {
    if (!socket) return;

    const handleGameList = (res) => {
      setGameList(res || []);
    };

    socket.on("setGameTypeList", handleGameList);

    return () => {
      socket.off("setGameTypeList", handleGameList);
    };
  }, [socket]);

  /* ================= INSTALL POPUP ================= */
  const [shouldShowInstallPopup, setShouldShowInstallPopup] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia(
      "(display-mode: standalone)",
    ).matches;

    if (!isStandalone) {
      const timer = setTimeout(() => {
        setShouldShowInstallPopup(true);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleCloseInstallPopup = () => {
    setShouldShowInstallPopup(false);
  };

  /* ================= UI ================= */
  return (
    <>
      <div className="landing_page_main">
        {isInstallable &&
          !window.matchMedia("(display-mode: standalone)").matches &&
          shouldShowInstallPopup && (
            <div className="download_popup_overlay">
              <div className="download_popup_box animate_popup">
                <button
                  className="popup_close_btn"
                  onClick={handleCloseInstallPopup}
                >
                  ✕
                </button>

                <div className="popup_icon_wrap">
                  <HiDownload />
                </div>

                <h3>Install Our App</h3>
                <p className="popup_subtext">
                  Fast • Secure • Better Experience
                  <br />
                  One tap install & start playing instantly
                </p>

                <button
                  onClick={handleInstallClick}
                  className="popup_install_btn"
                >
                  <HiDownload />
                  Download App Now
                </button>
              </div>
            </div>
          )}
        <div className="site_message_main site_message_main_height">
          <p>{settingData?.ludoSnakeMsg}</p>
        </div>
        {/* <div className="landing_page_slider">
          <Carousel interval={7000} pause="hover">
            <Carousel.Item>
              <div className="site_message_main site_message_main_height">
                <p>{settingData?.ludoSnakeMsg}</p>
              </div>
            </Carousel.Item>
            <Carousel.Item>
              <div
                className="site_message_main site_message_main_height"
                style={{ background: "red" }}
              >
                <p style={{ fontWeight: "bold", color: "white", fontSize: 20 }}>
                  {settingData?.homeMsg}
                </p>
              </div>
            </Carousel.Item>
          </Carousel>
        </div> */}

        {(userProfileData?.verified === "unverified" ||
          userProfileData?.verified === "reject") && (
          <div className="kyc_glass_card kyc_warning">
            <div className="kyc_text">
              <h6>Complete Your KYC</h6>
              <p>Verify your account to unlock all features</p>
            </div>
            <Link to="/kyc" className="kyc_action_btn">
              Complete Now
            </Link>
          </div>
        )}

        {userProfileData?.verified === "pending" && (
          <div className="kyc_glass_card kyc_pending">
            <div className="kyc_text">
              <h6>KYC Under Review</h6>
              <p>Please wait, verification is in progress</p>
            </div>
            <span className="kyc_badge">Pending</span>
          </div>
        )}

        <div className="home_page_rules_div">
          <h3>All Tournaments</h3>
          <Link to="/game-rules">Game Rules</Link>
        </div>

        <div className="games_main_tabs">
          {isLoading ? (
            <div className="home_games_loader">
              <img src="/images/battle-loading.gif" />
            </div>
          ) : (
            <>
              {gameType === "ludo" && <LudoGameList gameList={gameList} />}
              {gameType === "card" && <CardGameList gameList={gameList} />}
              {gameType === "cricket" && (
                <CricketGameList gameList={gameList} />
              )}
            </>
          )}
        </div>
      </div>

      {showKyc && (
        <KycModel
          handleCloseKyc={setShowKyc}
          handleShowKyc={setShowKyc}
          showKyc={showKyc}
          socket={socket}
          setuserProfileData={setUserProfileData}
        />
      )}
    </>
  );
};

export default LandingComponent;
