import React, { useEffect, useState } from "react";
import Landing from "./pages/Landing";
import HeaderComponent from "./features/header/HeaderComponent";
import Login from "./pages/Login";
import Footer from "./features/header/Footer";
import Support from "./pages/Support";
import Refer from "./pages/Refer";
import Profile from "./pages/Profile";
import Wallet from "./pages/Wallet";
import Histoty from "./pages/Histoty";
import WithdrawalOptions from "./pages/WithdrawalOptions";
import AddCase from "./pages/AddCase";
import BattlePage from "./pages/BattlePage";
import RoomCode from "./pages/RoomCode";
import GameRules from "./pages/GameRules";
import Notification from "./pages/Notification";
import Redeem from "./pages/Redeem";
import PrivacyPolicy from "./components/PolicyPages/PrivacyPolicy";
import RefundPolicy from "./components/PolicyPages/RefundPolicy";
import TermCondition from "./components/PolicyPages/TermCondition";
import TDSPolicy from "./components/PolicyPages/TDSPolicy";
import ResponsibleGaming from "./components/PolicyPages/ResponsibleGaming";
import About from "./components/PolicyPages/About";
import Protected from "./utils/Protected";
import Result from "./features/addCase/Result";
import { useDispatch, useSelector } from "react-redux";
import { getProfile } from "./features/profile/profileAPI";
import { globalProfileData } from "./features/profile/profileSlice";
import RazorpayDeposit from "./features/addCase/RazorpayDeposit";
import { useLocation, useNavigate, Route, Routes } from "react-router-dom";
import WelcomeScreens from "./features/welcomeScreens/WelcomeScreens ";
import NetworkIssue from "./components/NetworkIssue";
import AppLudo from "./features/ludo/AppLudo";
import SiteMaint from "./components/SiteMaintainence";
import { imageBaseUrl, safeParseCookie } from "./utils/helperFunction";
import KvmpayCallbackPage from "./features/addCase/KvmPayCallback";
import LoaderComponent from "./components/LoaderComponent";
import Cookies from "js-cookie";
import GSTPolicy from "./components/PolicyPages/GSTPolicy";
import PlatformCommission from "./components/PolicyPages/PlatformCommission";
import ManualDeposit from "./features/addCase/MannualDeposit";
import ExchangeWallet from "./features/moneyToFriend/ExchangeWallet";
import RummyBattles from "./features/rummy/rummyBattles";
import FindPlayers from "./features/rummy/FindPlayer";
import UpiHome from "./features/upiGateway/UpiHome";
import KycCompo from "./features/kyc/KycCompo";
import Chat from "./pages/Chat";
import GamingSuspended from "./features/GamingSuspended";
import GovtGuidePage from "./components/GovtGuidePage";

const RouteContainer = ({ socket, liveSize }) => {
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent
  );
  const settingData = websiteSetting?.data || websiteSetting;
  const role = "User";
  const location = useLocation();
  const navigate = useNavigate();
  const [userProfileData, setuserProfileData] = useState();
  const token = localStorage.getItem("access_token");
  const userId = localStorage.getItem("udata");
  // const [settingData, setSettngData] = useState();
  const [siteKRA, setKiteKRA] = useState();

  useEffect(() => {
    const fetchProfile = () => {
      const currentToken = localStorage.getItem("access_token");
      const currentUserId = localStorage.getItem("udata");
      if (currentToken && currentUserId) {
        socket.emit("getUserProfile", currentUserId);
      }
    };

    fetchProfile();
    socket.on("connect", fetchProfile);
    return () => {
      socket.off("connect", fetchProfile);
    };
  }, [token, navigate, socket]);
  useEffect(() => {
    const handleProfile = (data) => {
      if (data?.data?.userStatus === "block") {
        localStorage.clear();
        window.location.reload();
        navigate("/login");
        return;
      }
      if (data?.data) {
        Cookies.set("user", JSON.stringify(data.data), {
          expires: 7,
          path: "/",
        });
        setuserProfileData(data.data);
      }
    };
    socket.on("setUserProfile", handleProfile);
    return () => {
      socket.off("setUserProfile", handleProfile);
    };
  }, [socket, navigate]);
  useEffect(() => {
    if (token && location.pathname === "/") {
      navigate("/home");
    }
  }, [token, location.pathname, navigate]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [navigate]);

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // =========Site setting data===========
  // useEffect(() => {
  //     socket.emit('settingList', null);
  // }, [navigate]);

  useEffect(() => {
    if (!settingData) return;
    if (settingData?.userCanLogin === false) {
      localStorage.clear();
      navigate("/login");
    }
    Cookies.set(
      "siteCn",
      JSON.stringify({
        depositlimitMin: settingData?.depositlimitMin,
        depositlimitMax: settingData?.depositlimitMax,
        isDeposit: settingData?.isDeposit,
        siteMaintenance: settingData?.siteMaintenance,
      })
    );
  }, [settingData, navigate]);

  useEffect(() => {
    let res = safeParseCookie("siteCn");
    setKiteKRA(res);
  }, [settingData]);
  // =======site title and favicon=================
  useEffect(() => {
    if (settingData) {
      document.title = settingData?.WebTitle;
      const favicon = document.querySelector('link[rel="icon"]');
      if (favicon) {
        favicon.href = `${imageBaseUrl}${settingData?.favicon}`;
      }
    }
  }, [settingData]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    socket.on("logout", (res) => {
      if (role === res?.message) {
        localStorage.clear();
        window.location.reload();
        navigate("/login");
      }
    });
  }, [socket]);
  useEffect(() => {
    if (!token) {
      if (location.pathname !== "/" && location.pathname !== "/login")
        navigate("/login");
    }
  }, []);
  // useEffect(() => {
  //     socket.emit('settingList',)
  // }, [])
  // useEffect(() => {
  //     socket.on('setSettingList', (res) => {
  //         setSettngData(res?.data[0])
  //     })
  // }, []);
  return (
    <>
      {(userProfileData?.viewSite === false) ? (
      <GovtGuidePage />
    ) : settingData?.siteMaintenance ? (
      <SiteMaint />
    ) : (
        <>
          {isOnline ? (
            <>
              {/* {!location.pathname.startsWith("/profile") &&
                !location.pathname.startsWith("/support") &&
                !location.pathname.startsWith("/kyc") &&
                !location.pathname.startsWith("/refer") &&
                !location.pathname.startsWith("/game-rules") &&
                !location.pathname.startsWith("/add-case") &&
                !location.pathname.startsWith("/withdraw-options") &&
                !location.pathname.startsWith("/chat") &&
                !location.pathname.startsWith("/suspended") && (
                  <HeaderComponent
                    socket={socket}
                    userProfileData={userProfileData}
                    liveSize={liveSize}
                  />
                )} */}
              <HeaderComponent
                socket={socket}
                userProfileData={userProfileData}
                liveSize={liveSize}
              />
              <Routes>
                <Route
                  path="/"
                  element={
                    <WelcomeScreens socket={socket} liveSize={liveSize} />
                  }
                />
                {/* <Route
                  path="/"
                  element={<Login socket={socket} liveSize={liveSize} />}
                /> */}
                <Route
                  path="login"
                  element={
                    <Protected
                      Component={Login}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                {/* <Route path="login" element={<Protected Component={Login} socket={socket} />} /> */}
                <Route
                  path="home"
                  element={
                    <Protected
                      Component={Landing}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="profile"
                  element={
                    <Protected
                      Component={Profile}
                      userProfileData={userProfileData}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="support"
                  element={
                    <Protected
                      Component={Support}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="refer"
                  element={
                    <Protected
                      Component={Refer}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="wallet"
                  element={
                    <Protected
                      Component={Wallet}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="history"
                  element={
                    <Protected
                      Component={Histoty}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="withdraw-options"
                  element={
                    <Protected
                      Component={WithdrawalOptions}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="add-case"
                  element={
                    <Protected
                      Component={AddCase}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="battle/:id"
                  element={
                    <Protected
                      Component={BattlePage}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="viewgame/:game_type/:id"
                  element={
                    <Protected
                      Component={RoomCode}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="game-rules"
                  element={
                    <Protected
                      Component={GameRules}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="notification"
                  element={
                    <Protected
                      Component={Notification}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="redeem"
                  element={
                    <Protected
                      Component={Redeem}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="privacy-policy"
                  element={
                    <PrivacyPolicy socket={socket} liveSize={liveSize} />
                  }
                />
                <Route
                  path="refund-policy"
                  element={<RefundPolicy socket={socket} liveSize={liveSize} />}
                />
                <Route
                  path="terms-conditions"
                  element={
                    <TermCondition socket={socket} liveSize={liveSize} />
                  }
                />
                <Route
                  path="gst-policy"
                  element={<GSTPolicy socket={socket} liveSize={liveSize} />}
                />
                <Route
                  path="platform-commission"
                  element={
                    <PlatformCommission socket={socket} liveSize={liveSize} />
                  }
                />
                <Route path="tds-policy" element={<TDSPolicy />} />
                <Route
                  path="responsible-gaming"
                  element={
                    <ResponsibleGaming socket={socket} liveSize={liveSize} />
                  }
                />
                <Route
                  path="about-us"
                  element={
                    <Protected
                      Component={About}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="result"
                  element={<Protected Component={Result} />}
                />
                <Route
                  path="rk-ludo"
                  element={
                    <Protected
                      Component={AppLudo}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="razpay-txn-status"
                  element={<Protected Component={RazorpayDeposit} />}
                />
                <Route
                  path="kvmpay-status"
                  element={<Protected Component={KvmpayCallbackPage} />}
                />
                <Route
                  path="/manual-pay"
                  element={
                    <Protected
                      Component={ManualDeposit}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                {/* <Route path="/exchange-wallet" element={<Protected Component={ExchangeWallet} socket={socket} liveSize={liveSize} />} /> */}
                <Route
                  path="/rummy-battles"
                  element={
                    <Protected
                      Component={RummyBattles}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="/rummy-players"
                  element={
                    <Protected
                      Component={FindPlayers}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="/rk-secure"
                  element={
                    <Protected
                      Component={UpiHome}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />

                <Route
                  path="/kyc"
                  element={
                    <Protected
                      Component={KycCompo}
                      socket={socket}
                      liveSize={liveSize}
                      userProfileData={userProfileData}
                    />
                  }
                />
                <Route
                  path="chat"
                  element={
                    <Protected
                      Component={Chat}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="/suspended"
                  element={
                    <Protected
                      Component={GamingSuspended}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
                <Route
                  path="*"
                  element={
                    <Protected
                      Component={Landing}
                      socket={socket}
                      liveSize={liveSize}
                    />
                  }
                />
              </Routes>
              {/* {!location.pathname.startsWith("/support") &&
                !location.pathname.startsWith("/chat") &&
                !location.pathname.startsWith("/refer") &&
                !location.pathname.startsWith("/game-rules") &&
                !location.pathname.startsWith("/suspended") && <Footer />} */}

              <Footer />
            </>
          ) : (
            <NetworkIssue />
          )}
        </>
      )}
    </>
  );
};

export default RouteContainer;
