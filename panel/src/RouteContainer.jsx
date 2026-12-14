
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from "react-redux"
import Login from './features/login/Login';
import DashboardMain from './features/Dashboard/DashboardMain';
import AllUsersComponent from './pages/AllUsers';
import DashboardHome from './features/dashboardHome/DashboardHome';
import Allgames from './pages/Allgames';
import AllAgents from './pages/AllAgents';
import GameDetails from './pages/GameDetails';
import AllAdmins from './pages/AllAdmins';
import AddNewAdmin from './pages/AddNewAdmin';
import PendingKyc from './pages/PendingKyc';
import CompletedKyc from './pages/CompletedKyc';
import Notification from './pages/Notification';
import UserDetail from './pages/UserDetail';
import CompletedGames from './pages/CompletedGames';
import ConflictGames from './pages/ConflictGames';
import RunningGames from './pages/RunningGames';
import WebsiteSettings from './pages/WebsiteSettings';
import Bonus from './pages/Bonus';
import Penalty from './pages/Penalty';
import DepositTransaction from './pages/DepositTransaction';
import UserInvoice from './pages/UserInvoice';
import DepositManual from './pages/DepositManual';
import WithdrawalTransaction from './pages/WithdrawalTransaction';
import WithdrawalRequest from './pages/WithdrawalRequest';
import EditUser from './pages/EditUser';
import AllGamesList from './pages/AllGamesList';
import AddNewGame from './pages/AddNewGame';
import UpdateGame from './pages/UpdateGame';
import CancelGame from './pages/CancelGame';
import BlockedUser from './pages/reports/BlockedUser';
import BonusReport from './pages/reports/BonusReport';
import DepositeReport from './pages/reports/DepositeReport';
import ReferralReport from './pages/reports/ReferralReport';
import CommissionReport from './pages/reports/CommissionReport';
import WithdrawalReport from './pages/reports/WithdrawalReport';
import PenaltyReport from './pages/reports/PenaltyReport';
import Protected from './utils/Protected';
import Permissions from './pages/Permissions';
import AdminEarning from './pages/reports/AdminEarning';
import UnblockedUser from './pages/reports/UnblockedUser';
import CompletedKycReportComponent from './features/reports/CompleteKycReport';
import ReferalReedemReport from './features/reports/ReferalReedemReport';
import DepositInvoice from './pages/DepositInvoice';
import NotificationUser from './features/notifictions/NotificationUser';
import About from './pages/PolicyPages/About';
import PrivacyPolicy from './pages/PolicyPages/PrivacyPolicy';
import RefundPolicy from './pages/PolicyPages/RefundPolicy';
import TermsCondition from './pages/PolicyPages/TermsCondition';
import TDSPolicy from './pages/PolicyPages/TDSPolicy';
import ResponsibleGaming from './pages/PolicyPages/ResponsibleGaming';
import AgentDetails from './pages/AgentDetails';
import PANKyc from './pages/PANKyc';
import TDSReport from './pages/reports/TDSReport';
import NewBattle from './features/games/NewBattle';
import { img_base_url } from './utils/commonApiService';
import GameRules from './pages/PolicyPages/GameRules';
import FairPlay from './pages/PolicyPages/FairPlay';
import NetworkIssue from './components/NetworkIssue';
import InactiveUsersReport from './features/reports/InactiveUsersReport';
import ContactAdmin from './components/ContactAdmin';
import EditAgent from './pages/EditAgent';
import LockedUser from './pages/LockedUser';
import LockedUserReport from './pages/reports/LockedUserReport';
import UnlockedUserReport from './pages/reports/UnlockedUserReport';
import GSTPolicy from './pages/PolicyPages/GSTPolicy';
import PlatformCommission from './pages/PolicyPages/PlatformCommission';
import PendingGames from './pages/PendingGames';
import DepositTransferComponent from './features/reports/DepositTransferComponent';
import DepositManHistory from './pages/DepositManHistory';
import WithdrawalManualComponent from './features/transaction/WithdrawalManualReqComponenet';
import WithdrawalManHisComponent from './features/transaction/WithdrawalManHisComponent';
import NewUsers from './pages/NewUsers';
import OldUsers from './pages/OldUsers';

import Cookies from 'js-cookie';
import FailedUTR from './pages/FailedUTR';
import WithdrawChargesReport from './features/reports/WithdrawChargesReport';
import EmergencyChargesReport from './features/reports/EmergencyChargesReport';
import ChatMain from './pages/ChatMain';
import WalletToWallet from './pages/reports/WalletToWallet';
import GSTBonusReport from './pages/reports/GSTBonusReport';
import GSTDepositReport from './pages/reports/GSTDepositReport';
import AgentWiseDataComponent from './features/transaction/AgentWiseDataComponent';
import PerDayRecordComponent from './features/transaction/perDayRecordComponent';
import UpdateQR from './features/websiteSetting/UpdateQR';
import DailyReportCard from './features/transaction/DailyReportCard';
import DepositRules from './pages/PolicyPages/DepositRules';
import WithdrawalRules from './pages/PolicyPages/WithdrawalRules';
import ReferRules from './pages/PolicyPages/ReferRules';
import ReferUsers from './features/allUsers/ReferUsers';
import MainAgentDashboard from './features/Dashboard/MainAgentDashboard'
import DepositeManualComponentDirect from './features/transaction/DepositeManualComponentDirect';
const RouteContainer = ({ socket, size }) => {
    const [settingData, setSettngData] = useState();
    const token = localStorage.getItem("userId")

    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const state = useSelector(state => state.adminRegisterContentSlice);
    const { agentByIdContent } = state;
    const role1 = 'Agent';
    const role2 = 'Admin';
    const [userProfileData, setUserProfileData] = useState()
    const [userPermCk, setUserPermCk] = useState()


    const [permision, setPermision] = useState({
        dashboard: false,
        penaltyReport: false,
        users: false,
        earning: false,
        allAdmins: false,
        newAdmin: false,
        allUsers: false,
        pendingKyc: false,
        completedKyc: false,
        allChallenge: false,
        completedChallenge: false,
        conflictChallenge: false,
        cancelledChallenge: false,
        runningChallenge: false,
        newChallenge: false,
        addPenalty: false,
        addBonus: false,
        depositHistory: false,
        withdrawlHistory: false,
        allWithdrawlReq: false,
        allDepositReq: false,
        pages: false,
        bonusHistory: false,
        bonusReport: false,
        withdrawalReport: false,
        depositReport: false,
        // penaltyReport: false,
        userOverview: false,
        totalAgents: false,
        totalUser: false,
        totalActiveUser: false,
        totalInActiveUser: false,
        totalBlockedUser: false,
        commissionOverview: false,
        totalCommission: false,
        totalDepositAmount: false,
        totalPenalty: false,
        totalBonus: false,
        totalWithdrawalAmount: false,
        totalReferralReedem: false,
        totalReferralWalletBalance: false,
        gamesOverview: false,
        totalGames: false,
        totalSuccessGame: false,
        totalCancelledGame: false,
        totalPendingGames: false,
        depositOverview: false,
        totalGatewayDeposit: false,
        totalGatewayReverse: false,
        depositRequestOverview: false,
        reports: false,
        gamesList: false,
        dddNewGame: false,
        websiteSetting: false,
        settings: false,
        gamesDetails: false,
        transactions: false,
        // users: false,
        addNewAgent: false,
        allAgents: false,
        agents: false,
        home: false,
        pageSetting: false,
        lockedUser: false,
        inactiveUserReport: false,
        otpUnlockedUserReport: false,
        otpLockedUserReport: false,
        dashGraph: false,
        withdrawholdBalance: false,
        withdrawCancelRequest: false,
        withdrawPendingRequest: false,
        withdrawSuccessRequest: false,
        totalWithdrawRequest: false,
        withdrawlRequestOverview: false,
        bankDetails: false,
        userMobile: false,
        editCommission:false
    })
    const [checkP, setCheckP] = useState(null)
    const { data } = agentByIdContent
    // console.log(data)
    const userId = localStorage.getItem('userId')

    useEffect(() => {
        socket.on("logout", (res) => {
            if (role1 === res?.message || role2 === role1.message) {
                localStorage.clear();
                navigate('/')
            }
        })
    }, [socket])

    // =========Site setting data===========
    useEffect(() => {
        socket.emit('settingList', null);
    }, [size]);

    useEffect(() => {
        socket.on('setSettingList', (res) => {
            setSettngData(res?.data[0])
        });
    }, [socket, size]);
    // =======site title and favicon=================
    useEffect(() => {
        if (settingData) {
            document.title = settingData?.panelTitle;
            const favicon = document.querySelector('link[rel="icon"]');
            if (favicon) {
                favicon.href = `${img_base_url}${settingData?.favicon}`;
            }
        }
    }, [settingData]);

    useEffect(() => {
        socket.emit('getUserProfile', userId)
    }, [size]);

    useEffect(() => {
        scrollTo(0, 0)
    }, [navigate])
    useEffect(() => {
        socket.on('setUserProfile', (res) => {
            let data = res?.data;
            setUserProfileData(data)
            let evryIndex = data?.Permissions?.every((res) => {
                return res?.Status === false
            })
            setCheckP(evryIndex)
            data?.Permissions?.forEach((res) => {
                if (res?.Permission === 'dashboard') {
                    setPermision((prev) => ({ ...prev, dashboard: res?.Status }))
                }
                if (res?.Permission === 'penaltyReport') {
                    setPermision((prev) => ({ ...prev, penaltyReport: res?.Status }))
                }
                if (res?.Permission === "earning") {
                    setPermision((prev) => ({ ...prev, earning: res?.Status }))
                }
                if (res?.Permission === "allAdmins") {
                    setPermision((prev) => ({ ...prev, allAdmins: res?.Status }))
                }
                if (res?.Permission === "newAdmin") {
                    setPermision((prev) => ({ ...prev, newAdmin: res?.Status }))
                }
                if (res?.Permission === "allUsers") {
                    setPermision((prev) => ({ ...prev, allUsers: res?.Status }))
                }
                if (res?.Permission === "pendingKyc") {
                    setPermision((prev) => ({ ...prev, pendingKyc: res?.Status }))
                }
                if (res?.Permission === "completedKyc") {
                    setPermision((prev) => ({ ...prev, completedKyc: res?.Status }))
                }
                if (res?.Permission === "allChallenge") {
                    setPermision((prev) => ({ ...prev, allChallenge: res?.Status }))
                }
                if (res?.Permission === "completedChallenge") {
                    setPermision((prev) => ({ ...prev, completedChallenge: res?.Status }))
                }
                if (res?.Permission === "conflictChallenge") {
                    setPermision((prev) => ({ ...prev, conflictChallenge: res?.Status }))
                }
                if (res?.Permission === "cancelledChallenge") {
                    setPermision((prev) => ({ ...prev, cancelledChallenge: res?.Status }))
                }
                if (res?.Permission === "runningChallenge") {
                    setPermision((prev) => ({ ...prev, runningChallenge: res?.Status }))
                }
                if (res?.Permission === "newChallenge") {
                    setPermision((prev) => ({ ...prev, newChallenge: res?.Status }))
                }
                if (res?.Permission === "addPenalty") {
                    setPermision((prev) => ({ ...prev, addPenalty: res?.Status }))
                }
                if (res?.Permission === "addBonus") {
                    setPermision((prev) => ({ ...prev, addBonus: res?.Status }))
                }
                if (res?.Permission === "depositHistory") {
                    setPermision((prev) => ({ ...prev, depositHistory: res?.Status }))
                }
                if (res?.Permission === "withdrawlHistory") {
                    setPermision((prev) => ({ ...prev, withdrawlHistory: res?.Status }))
                }
                if (res?.Permission === "allWithdrawlReq") {
                    setPermision((prev) => ({ ...prev, allWithdrawlReq: res?.Status }))
                }
                if (res?.Permission === "allDepositReq") {
                    setPermision((prev) => ({ ...prev, allDepositReq: res?.Status }))
                }
                if (res?.Permission === "pages") {
                    setPermision((prev) => ({ ...prev, pages: res?.Status }))
                }
                if (res?.Permission === "bonusHistory") {
                    setPermision((prev) => ({ ...prev, bonusHistory: res?.Status }))
                }
                if (res?.Permission === "bonusReport") {
                    setPermision((prev) => ({ ...prev, bonusReport: res?.Status }))
                }
                if (res?.Permission === "withdrawalReport") {
                    setPermision((prev) => ({ ...prev, withdrawalReport: res?.Status }))
                }
                if (res?.Permission === "depositReport") {
                    setPermision((prev) => ({ ...prev, depositReport: res?.Status }))
                }
                if (res?.Permission === "penaltyReport") {
                    setPermision((prev) => ({ ...prev, penaltyReport: res?.Status }))
                }
                if (res?.Permission === "userOverview") {
                    setPermision((prev) => ({ ...prev, userOverview: res?.Status }))
                }
                if (res?.Permission === "totalAgents") {
                    setPermision((prev) => ({ ...prev, totalAgents: res?.Status }))
                }
                if (res?.Permission === "totalUser") {
                    setPermision((prev) => ({ ...prev, totalUser: res?.Status }))
                }
                if (res?.Permission === "totalActiveUser") {
                    setPermision((prev) => ({ ...prev, totalActiveUser: res?.Status }))
                }
                if (res?.Permission === "totalInActiveUser") {
                    setPermision((prev) => ({ ...prev, totalInActiveUser: res?.Status }))
                }
                if (res?.Permission === "totalBlockedUser") {
                    setPermision((prev) => ({ ...prev, totalBlockedUser: res?.Status }))
                }
                if (res?.Permission === "commissionOverview") {
                    setPermision((prev) => ({ ...prev, commissionOverview: res?.Status }))
                }
                if (res?.Permission === "totalCommission") {
                    setPermision((prev) => ({ ...prev, totalCommission: res?.Status }))
                }
                if (res?.Permission === "totalDepositAmount") {
                    setPermision((prev) => ({ ...prev, totalDepositAmount: res?.Status }))
                }
                if (res?.Permission === "totalPenalty") {
                    setPermision((prev) => ({ ...prev, totalPenalty: res?.Status }))
                }
                if (res?.Permission === "totalBonus") {
                    setPermision((prev) => ({ ...prev, totalBonus: res?.Status }))
                }
                if (res?.Permission === "totalWithdrawalAmount") {
                    setPermision((prev) => ({ ...prev, totalWithdrawalAmount: res?.Status }))
                }
                if (res?.Permission === "totalReferralReedem") {
                    setPermision((prev) => ({ ...prev, totalReferralReedem: res?.Status }))
                }
                if (res?.Permission === "totalReferralWalletBalance") {
                    setPermision((prev) => ({ ...prev, totalReferralWalletBalance: res?.Status }))
                }
                if (res?.Permission === "gamesOverview") {
                    setPermision((prev) => ({ ...prev, gamesOverview: res?.Status }))
                }
                if (res?.Permission === "totalGames") {
                    setPermision((prev) => ({ ...prev, totalGames: res?.Status }))
                }
                if (res?.Permission === "totalSuccessGame") {
                    setPermision((prev) => ({ ...prev, totalSuccessGame: res?.Status }))
                }
                if (res?.Permission === "totalCancelledGame") {
                    setPermision((prev) => ({ ...prev, totalCancelledGame: res?.Status }))
                }
                if (res?.Permission === "totalPendingGames") {
                    setPermision((prev) => ({ ...prev, totalPendingGames: res?.Status }))
                }
                if (res?.Permission === "depositOverview") {
                    setPermision((prev) => ({ ...prev, depositOverview: res?.Status }))
                }
                if (res?.Permission === "totalGatewayDeposit") {
                    setPermision((prev) => ({ ...prev, totalGatewayDeposit: res?.Status }))
                }
                if (res?.Permission === "totalGatewayReverse") {
                    setPermision((prev) => ({ ...prev, totalGatewayReverse: res?.Status }))
                }
                // Done === Above =====
                if (res?.Permission === "depositRequestOverview") {
                    setPermision((prev) => ({ ...prev, depositRequestOverview: res?.Status }))
                }
                if (res?.Permission === "reports") {
                    setPermision((prev) => ({ ...prev, reports: res?.Status }))
                }
                if (res?.Permission === "gamesList") {
                    setPermision((prev) => ({ ...prev, gamesList: res?.Status }))
                }
                if (res?.Permission === "dddNewGame") {
                    setPermision((prev) => ({ ...prev, dddNewGame: res?.Status }))
                }
                if (res?.Permission === "websiteSetting") {
                    setPermision((prev) => ({ ...prev, websiteSetting: res?.Status }))
                }
                if (res?.Permission === "settings") {
                    setPermision((prev) => ({ ...prev, settings: res?.Status }))
                }
                if (res?.Permission === "gamesDetails") {
                    setPermision((prev) => ({ ...prev, gamesDetails: res?.Status }))
                }
                if (res?.Permission === "transactions") {
                    setPermision((prev) => ({ ...prev, transactions: res?.Status }))
                }
                if (res?.Permission === "users") {
                    setPermision((prev) => ({ ...prev, users: res?.Status }))
                }
                if (res?.Permission === "addNewAgent") {
                    setPermision((prev) => ({ ...prev, addNewAgent: res?.Status }))
                }
                if (res?.Permission === "allAgents") {
                    setPermision((prev) => ({ ...prev, allAgents: res?.Status }))
                }
                if (res?.Permission === "agents") {
                    setPermision((prev) => ({ ...prev, agents: res?.Status }))
                }
                if (res?.Permission === "home") {
                    setPermision((prev) => ({ ...prev, home: res?.Status }))
                }
                if (res?.Permission === "pageSetting") {
                    setPermision((prev) => ({ ...prev, pageSetting: res?.Status }))
                }
                if (res?.Permission === "lockedUser") {
                    setPermision((prev) => ({ ...prev, lockedUser: res?.Status }))
                }
                if (res?.Permission === "userMobile") {
                    setPermision((prev) => ({ ...prev, userMobile: res?.Status }))
                }
                if (res?.Permission === "inactiveUserReport") {
                    setPermision((prev) => ({ ...prev, inactiveUserReport: res?.Status }))
                }
                if (res?.Permission === "otpUnlockedUserReport") {
                    setPermision((prev) => ({ ...prev, otpUnlockedUserReport: res?.Status }))
                }
                if (res?.Permission === "otpLockedUserReport") {
                    setPermision((prev) => ({ ...prev, otpLockedUserReport: res?.Status }))
                }
                if (res?.Permission === "dashGraph") {
                    setPermision((prev) => ({ ...prev, dashGraph: res?.Status }))
                }
                if (res?.Permission === "withdrawholdBalance") {
                    setPermision((prev) => ({ ...prev, withdrawholdBalance: res?.Status }))
                }



                if (res?.Permission === "withdrawCancelRequest") {
                    setPermision((prev) => ({ ...prev, withdrawCancelRequest: res?.Status }))
                }
                if (res?.Permission === "withdrawPendingRequest") {
                    setPermision((prev) => ({ ...prev, withdrawPendingRequest: res?.Status }))
                }
                if (res?.Permission === "withdrawSuccessRequest") {
                    setPermision((prev) => ({ ...prev, withdrawSuccessRequest: res?.Status }))
                }
                if (res?.Permission === "totalWithdrawRequest") {
                    setPermision((prev) => ({ ...prev, totalWithdrawRequest: res?.Status }))
                }
                if (res?.Permission === "withdrawlRequestOverview") {
                    setPermision((prev) => ({ ...prev, withdrawlRequestOverview: res?.Status }))
                }
                if (res?.Permission === "bankDetails") {
                    setPermision((prev) => ({ ...prev, bankDetails: res?.Status }))
                }
                if (res?.Permission === "editCommission") {
                    setPermision((prev) => ({ ...prev, editCommission: res?.Status }))
                }


            })
        })

    }, [socket]);
    useEffect(() => {
        const shouldSave = Object.values(permision).some(value => value === true);
        if (shouldSave) {
            Cookies.set('allPerm', JSON.stringify(permision));
        }
    }, [permision])
    // console.log(Cookies.get("allPerm"))

    useEffect(() => {
        if (!token) {
            if (location.pathname !== '/')
                navigate('/')
        }
    }, [])

    // ==================admin all permission code==================
    // useEffect(() => {
    //     socket.emit("adminUpdateAdminPermission", { adminId: token, id: token });

    //     socket.on("setadminUpdateAdminPermission", (res) => {
    //         console.log("saf", res)
    //     });

    //     return () => {
    //         socket.off("setupdatePageSetting");
    //     };
    // }, [socket, token]);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);
    // if (!isOnline) {
    //     return <NetworkIssue />;
    // }

    // if (pathname === '/') {
    //     return (
    //         <Routes>
    //             <Route path="/" element={<Protected Component={Login} socket={socket} size={size} />} />
    //         </Routes>
    //     );
    // }


    return (
        <>
            {
                !isOnline ? <NetworkIssue /> :

                    <>
                        <DashboardMain permissions={permision}>
                            <Routes>
                                <Route path="/" element={<Protected Component={Login} socket={socket} size={size} />} />
                                <Route path="home" element={<Protected Component={userProfileData?.user_type === "Admin" ? DashboardHome : MainAgentDashboard} socket={socket} userProfileData={userProfileData} size={size} permision={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="all-games" element={<Protected Component={Allgames} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="all-users" element={<Protected Component={AllUsersComponent} userProfileData={userProfileData} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="new-users" element={<Protected Component={NewUsers} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="old-users" element={<Protected Component={OldUsers} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="all-agents" element={<Protected Component={AllAgents} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="agent-details/:id" element={<Protected Component={AgentDetails} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="edit-agent/:id" element={<Protected Component={EditAgent} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="game-details/:id" element={<Protected Component={GameDetails} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="all-admins/:id" element={<Protected Component={AllAdmins} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="add-new-agent" element={<Protected Component={AddNewAdmin} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="pending-kyc" element={<Protected Component={PendingKyc} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="completed-kyc" element={<Protected Component={CompletedKyc} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="notification/" element={<Protected Component={Notification} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="notification/:id" element={<Protected Component={NotificationUser} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="user-details/:id" element={<Protected Component={UserDetail} socket={socket} size={size} userProfileData={userProfileData} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} settingData={settingData} />} />
                                <Route path="edit-user/:id" element={<Protected Component={EditUser} socket={socket} size={size} userProfileData={userProfileData} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="completed-games" element={<Protected Component={CompletedGames} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="conflict-games" element={<Protected Component={ConflictGames} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="new-games" element={<Protected Component={NewBattle} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="cancelled-games" element={<Protected Component={CancelGame} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="running-games" element={<Protected Component={RunningGames} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="pending-games" element={<Protected Component={PendingGames} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="update-qr" element={<Protected Component={UpdateQR} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="website-setting" element={<Protected Component={WebsiteSettings} userProfileData={userProfileData} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="bonus-detail/:id" element={<Protected Component={Bonus} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="penalty-detail/:id" element={<Protected Component={Penalty} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposit-history" element={<Protected Component={DepositTransaction} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                {/* <Route path="failed-utr-history" element={<Protected Component={FailedUTR} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} /> */}

                                <Route path="user-invoice/:id" element={<Protected Component={UserInvoice} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposit-invoice/:id" element={<Protected Component={DepositInvoice} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposit-manual" element={<Protected Component={DepositManual} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposit-manual-direct" element={<Protected Component={DepositeManualComponentDirect} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposit-manual-history" element={<Protected Component={DepositManHistory} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="Withdrawal-history" element={<Protected Component={WithdrawalTransaction} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                {/* <Route path="withdrawal-request" element={<Protected Component={WithdrawalRequest} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} /> */}
                                <Route path="withdrawal-manual-request" element={<Protected Component={WithdrawalManualComponent} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                {/* <Route path="withdrawal-manual-history" element={<Protected Component={WithdrawalManHisComponent} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} /> */}
                                <Route path="game-list" element={<Protected Component={AllGamesList} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="add-new-game" element={<Protected Component={AddNewGame} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="update-game/:gameId/:variantId" element={<Protected Component={UpdateGame} socket={socket} size={size} permision={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="blocked-user" element={<Protected Component={BlockedUser} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="unblocked-report" element={<Protected Component={UnblockedUser} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="bonus-report" element={<Protected Component={BonusReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="inactive-user" element={<Protected Component={InactiveUsersReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposite-report" element={<Protected Component={DepositeReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="referral-report" element={<Protected Component={ReferralReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="referral-reedem-report" element={<Protected Component={ReferalReedemReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="complete-kyc-report" element={<Protected Component={CompletedKycReportComponent} socket={socket} size={size} permision={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="commission-report" element={<Protected Component={CommissionReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="withdrawal-report" element={<Protected Component={WithdrawalReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="withdrawal-charges-report" element={<Protected Component={WithdrawChargesReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="emergency-charges-report" element={<Protected Component={EmergencyChargesReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="penalty-report" element={<Protected Component={PenaltyReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="admin-earning-report" element={<Protected Component={AdminEarning} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="locked-user-report" element={<Protected Component={LockedUserReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="unlocked-user-report" element={<Protected Component={UnlockedUserReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="permission/:agentId" element={<Protected Component={Permissions} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="locked-user" element={<Protected Component={LockedUser} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="about-page" element={<Protected Component={About} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="privacy-policy" element={<Protected Component={PrivacyPolicy} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="refund-cancellation-policy" element={<Protected Component={RefundPolicy} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="terms-condition" element={<Protected Component={TermsCondition} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="tds-policy" element={<Protected Component={TDSPolicy} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="responsible-gaming" element={<Protected Component={ResponsibleGaming} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="gst-policy" element={<Protected Component={GSTPolicy} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="platform-commission" element={<Protected Component={PlatformCommission} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="pan-kyc" element={<Protected Component={PANKyc} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="tds-report" element={<Protected Component={TDSReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="game-rules" element={<Protected Component={GameRules} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposit-rules" element={<Protected Component={DepositRules} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="withdrawal-rules" element={<Protected Component={WithdrawalRules} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="refer-rules" element={<Protected Component={ReferRules} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />

                                <Route path="fair-play" element={<Protected Component={FairPlay} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="deposite-transfer-report" element={<Protected Component={DepositTransferComponent} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="chat" element={<Protected Component={ChatMain} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="wallet-to-wallet-report" element={<Protected Component={WalletToWallet} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="GST-bonus-report" element={<Protected Component={GSTBonusReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="GST-deposit-report" element={<Protected Component={GSTDepositReport} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="agent-wise-data" element={<Protected Component={AgentWiseDataComponent} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="per-day-record" element={<Protected Component={PerDayRecordComponent} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="daily-report-card" element={<Protected Component={DailyReportCard} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />
                                <Route path="refer-users" element={<Protected Component={ReferUsers} socket={socket} size={size} permissions={Cookies.get('allPerm') && JSON.parse(Cookies.get('allPerm')) || { permision }} />} />

                            </Routes>
                        </DashboardMain>
                    </>
            }
        </>
    );


    // if (size && checkP) {
    //     return <ContactAdmin />;
    // }


};

export default RouteContainer;