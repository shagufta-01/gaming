import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TodayData from './TodayData';
import toast from 'react-hot-toast';
import { Chart as ChartJS } from 'chart.js/auto';
import { Bar, Chart, Doughnut, Line } from 'react-chartjs-2';
import moment from 'moment';
import AdminPermission from '../../components/AdminPermission';

import { TbPlaceholder } from "react-icons/tb";
import { IoGameControllerOutline, IoGiftOutline, IoHandLeftOutline } from "react-icons/io5";
import { FiUserCheck } from "react-icons/fi";
import { AiOutlineUsergroupAdd, AiOutlineUserDelete } from "react-icons/ai";
import { MdBlockFlipped, MdKeyboardDoubleArrowDown, MdOutlineClose, MdOutlinePending, MdAccessibilityNew, MdOutlineRunningWithErrors } from "react-icons/md";
import { CiWallet } from "react-icons/ci";
import { CgGames } from "react-icons/cg";
import { FaCheckDouble } from "react-icons/fa6";
import { FaRunning } from "react-icons/fa";
import { fetchAdminEarningData } from './dashboardHomeApi';
import { useDispatch } from 'react-redux';
import { kycList } from '../allUsers/kycAPI';


const DashboardHome = ({ socket, size, permision,userProfileData }) => {

    const adminId = localStorage.getItem("userId")
    const [showTodayData, setShowTodayData] = useState(false);
    const [userResultAll, setUserResultAll] = useState([])
    const [comissionOverView, setComissionOverView] = useState([])
    const [comissionThirty, setCommissionThirtyDay] = useState([])
    const [withdrawalReqOverView, setWithdrawReqOverView] = useState([])
    const [weekData, setWeekData] = useState([])
    const [balanceData, setBalanceData] = useState([])
    const [gameOverView, setGameOverView] = useState([])
    const [activeUsers, setActiveUsers] = useState([])
    const [gameHoldBalance, setGameHoldBalance] = useState()
    const [depositOverView, setDepositOverView] = useState([])
    const [todayRunningData, setTodayRunningData] = useState([])
    const [withdrawalAmountData, setWithdrawalAmountData] = useState([])
    const [adminEarning, setAdminEarning] = useState([])
const [pendingKyc,setPendingKyc] = useState([])


    const dispatch = useDispatch()

    const toggleShowTodayData = () => {
        setShowTodayData(!showTodayData);
    };
    // ================User overview Socket================
    useEffect(() => {
        socket.emit("userOverviewAdmin", { adminId })
        socket.emit("comissionOverviewAdmin", { adminId })
        socket.emit("depositOverviewAdmin", { adminId })
        socket.emit("withdrawOverviewAdmin", { adminId })
        socket.emit("balanceOverview", { adminId })
        socket.emit("gameOverview", { adminId })
        socket.emit("activeInactivedata", { adminId })
        socket.emit("withdrawlAmountAdmin", { adminId })
    }, [adminId, size])


    useEffect(() => {
        socket.on("setuserOverviewAdmin", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg)
                }
                setUserResultAll(res?.dataResultAll);



            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setuserOverviewAdmin");
        };
    }, [socket, size]);

    // ========== COMISSION OVER VIEW SOCKET ===========

    useEffect(() => {
        socket.on("setcomissionOverviewAdmin", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setComissionOverView(res?.commAllData);
                setCommissionThirtyDay(res?.commThirtyDaysData)
                setWeekData(res?.commweeklyData)
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setcomissionOverviewAdmin");
        };
    }, [socket, size]);

    //====================== DEPOSIT OVERVIEW SOCKET ===================

    useEffect(() => {
        socket.on("setdepositOverviewAdmin", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setDepositOverView(res.dataResultAll);
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setdepositOverviewAdmin");
        };
    }, [socket, size]);


    // ============== WithDraw amount OverView ================
    useEffect(() => {
        socket.on("setwithdrawlAmountAdmin", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setWithdrawalAmountData(res);
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setwithdrawlAmountAdmin");
        };
    }, [socket, size]);

    // ============== WithDraw OverView ================
    useEffect(() => {
        socket.on("setwithdrawOverviewAdmin", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setWithdrawReqOverView(res.dataResultAll[0]);
            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setwithdrawOverviewAdmin");
        };
    }, [socket, size]);

    // ============ Balance OverView ==============
    useEffect(() => {
        socket.on("setbalanceOverview", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setBalanceData(res?.totalData)

            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setbalanceOverview");
        };
    }, [socket, size]);

    // ======== GAME OVERVIEW ==========
    useEffect(() => {
        socket.on("setgameOverview", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setGameOverView(res?.totalData)
                setTodayRunningData(res?.totalRunningdata)

            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setgameOverview");
        };
    }, [socket, size]);

    // ==========  ACTIVE / INACTIVE USERS ===========
    useEffect(() => {
        socket.on("setactiveInactivedata", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setActiveUsers(res?.dataResultAll)

            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setactiveInactivedata");
        };
    }, [socket, size]);
    // ====================== Graph data ==============
    const totalRevenuData = {
        labels: ["Admin Comm", "Deposit", "WithDrawal", "Bonus"],

        datasets: [{
            label: "Amount",
            data: [comissionOverView[0]?.admin_commision, comissionOverView[0]?.totaldepositamount, comissionOverView[0]?.totalwithdrawamount, comissionOverView[0]?.totalbonusAmount],

            backgroundColor: [
                '#fc61c7',
                '#b75ff1',
                '#4a2f8c',
                '#3373ee'
            ]
        }]
    };
    const options = {
        plugins: {
            legend: {
                display: false
            }
        }
    };

    const totalPayOutSummary = {
        labels: ["Admin Comm", "Total Deposit", "Total WithDrawal", "Total Bonus"],
        datasets: [{
            label: "Amount",
            data: [comissionOverView[0]?.admin_commision, comissionOverView[0]?.totaldepositamount, comissionOverView[0]?.totalwithdrawamount, comissionOverView[0]?.totalbonusAmount],
            backgroundColor: [
                '#fc61c7',
                '#b75ff1',
                '#4a2f8c',
                '#3373ee'
            ]
        }]
    }
    const backgroundColors = [
        '#fc61c7',
        '#b75ff1',
        '#4a2f8c',
        '#3373ee'
    ]
    const thirtyDayData = {
        labels: comissionThirty.map(item => moment(item.createdAt).format('DD-MM')),
        datasets: [{
            label: "Admin Earning",
            data: comissionThirty.map(item => item.admin_commision),
            backgroundColor: backgroundColors.slice(0, comissionThirty.length)
        }],


    }

    const sevenDayData = {
        labels: weekData?.map(item => moment(item?.createdAt).format('DD-MM')),
        datasets: [{
            label: ["Admin Comm", "Total Depo", "Total WithDr", "Total Bonus"],
            data: [weekData[0]?.admin_commision, weekData[0]?.totaldeposit, weekData[0]?.totalwithdraw, weekData[0]?.totalbonus],
            backgroundColor: backgroundColors.slice(0, weekData?.length)
        }]
    }




    // =============Hold overview==================
    useEffect(() => {
        socket.emit('gameHoldBalance', { adminId });
    }, [])

    useEffect(() => {
        socket.on('setGameHoldBalance', (res) => {
            setGameHoldBalance(res?.data);
        });
    }, [socket])


    useEffect(() => {
        dispatch(fetchAdminEarningData())
            .then((res) => {
                setAdminEarning(res?.payload)
            })
            .catch((error) => {
                console.error("Error fetching user game history:", error);

            });
    }, [dispatch, socket]);
    useEffect(()=>{
            dispatch(kycList("pending")).then((res)=>{
                if(res?.payload?.status){
setPendingKyc(res?.payload?.data?.length)
                }
            })
    },[dispatch])
    return (
        <>
            <div className="main_content">
                {adminId !=="67d3f194201afa9d98254151" ? <>
                {permision.dashboard ?
                    <div className="container-fluid">

                        <div className="page-header">
                            <div className="page-block">
                                <div className="row align-items-center">
                                    <div className="col-md-12">
                                        <div className="page-header-title mobile_header">
                                            <h2 className="mb-0">User Overview</h2>

                                            <button onClick={toggleShowTodayData} className='overview_all_btn'>
                                                {showTodayData ? 'Today' : 'All'}
                                            </button>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {!showTodayData && (
                            <TodayData socket={socket} size={size} permision={permision} userProfileData={userProfileData} />
                        )}
                        {showTodayData && (
                            <>

                                {/* users overview */}
                                {permision?.userOverview ? <div className="row">

                                    {userProfileData?.user_type === "Admin" && <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12" style={{ pointerEvents: !permision?.totalAgents ? "none" : "all" }}>
                                        <Link to={userProfileData?.user_type === "Admin" ? "/all-agents" : "#"}>
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <FiUserCheck className='icons' />
                                                        </div>
                                                        <h5>Total Agents</h5>
                                                    </div>
                                                    <h3>  {userResultAll && userResultAll[0]?.totalAgent}</h3>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>}

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalUser && <Link to="/all-users">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_two">
                                                            <AiOutlineUsergroupAdd className='icons' />
                                                        </div>
                                                        <h5>Total User</h5>
                                                    </div>
                                                    <h3>{userResultAll && userResultAll[0]?.totalUser}</h3>
                                                </div>
                                            </div>
                                        </Link>}


                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalActiveUser && <Link to="/all-users">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <FiUserCheck className='icons' />
                                                        </div>
                                                        <h5>Total Active User</h5>
                                                    </div>
                                                    <h3>{activeUsers && activeUsers[0]?.activeUser ? activeUsers[0]?.activeUser : "0"}</h3>
                                                </div>
                                            </div>
                                        </Link>}


                                    </div>
                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalInActiveUser && <Link to="/all-users">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_four">
                                                            <AiOutlineUserDelete className='icons' />
                                                        </div>
                                                        <h5>Total InActive User</h5>
                                                    </div>
                                                    <h3>{activeUsers && activeUsers[0]?.inactiveUser ? activeUsers[0]?.inactiveUser : "0"}</h3>
                                                </div>
                                            </div>
                                        </Link>}


                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalBlockedUser && <Link to="/blocked-user">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_one">
                                                            <MdBlockFlipped className='icons' />
                                                        </div>
                                                        <h5>Total Blocked User</h5>
                                                    </div>
                                                    <h3>{userResultAll && userResultAll[0]?.blockedUser}</h3>
                                                </div>
                                            </div>
                                        </Link>}
                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                       <Link to="/pending-kyc">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_one">
                                                            <MdBlockFlipped className='icons' />
                                                        </div>
                                                        <h5>Pending Kyc</h5>
                                                    </div>
                                                    <h3>{pendingKyc}</h3>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>


                                </div> : <div className='permission_admin_page_main'>
                                    <div className='contact_admin_page_inner'>
                                        <p>You Don't have permissions, Please Contact to Admin.</p>
                                    </div>
                                </div>}


                                {/* commission overivew */}
                                <div className="row">
                                    <div className="page-header mt-2">
                                        <div className="page-block">
                                            <div className="row align-items-center">
                                                <div className="col-md-12">
                                                    <div className="page-header-title">
                                                        <h2 className="mb-0">Wallet Overview</h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {permision?.commissionOverview ?
                                        <>
                                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                {permision?.totalCommission && <Link to="/admin-earning-report">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_one">
                                                                    <span className="material-symbols-outlined icons">
                                                                        account_balance_wallet
                                                                    </span>
                                                                </div>
                                                                <h5>Total Commission</h5>
                                                            </div>
                                                            <h3>₹ {(adminEarning?.totalEarning)?.toFixed(2)}</h3>
                                                        </div>
                                                    </div>
                                                </Link>}
                                            </div>
                                            {/* <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                {permision?.totalDepositAmount && <Link to="/deposite-report">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_two">
                                                                    <span className="material-symbols-outlined icons">
                                                                        arrow_downward
                                                                    </span>
                                                                </div>
                                                                <h5>Total Deposit Amount</h5>
                                                            </div>
                                                            <h3>₹ {comissionOverView && comissionOverView[0]?.totaldepositamount}</h3>
                                                        </div>
                                                    </div>
                                                </Link>}
                                            </div> */}

                                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                {permision?.totalPenalty && <Link to="/penalty-report">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_four">
                                                                    <span className="material-symbols-outlined icons">
                                                                        account_balance_wallet
                                                                    </span>
                                                                </div>
                                                                <h5>Total Penalty</h5>
                                                            </div>
                                                            <h3>₹ {comissionOverView && comissionOverView[0]?.totalpeneltyAmount}</h3>
                                                        </div>
                                                    </div>
                                                </Link>}


                                            </div>
                                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                {permision?.totalBonus && <Link to="/bonus-report">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_one">
                                                                    <span className="material-symbols-outlined icons">
                                                                        add
                                                                    </span>
                                                                </div>
                                                                <h5>Total Bonus</h5>
                                                            </div>
                                                            <h3>₹ {comissionOverView && comissionOverView[0]?.totalbonusAmount}</h3>
                                                        </div>
                                                    </div>
                                                </Link>}
                                            </div>

                                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                {permision?.totalWithdrawalAmount &&
                                                    <Link to="/withdrawal-report">
                                                        <div className="dashboard_boxes">
                                                            <div className="dashboard_boxes_first_row">
                                                                <div className="dashboard_boxes_first_row_inner">
                                                                    <div className="icon_box icon_box_bg_two">
                                                                        <span className="material-symbols-outlined icons">
                                                                            currency_rupee
                                                                        </span>
                                                                    </div>
                                                                    <h5>Total Withdrawal Amount</h5>
                                                                </div>
                                                                <h3>₹ {comissionOverView && comissionOverView[0]?.totalwithdrawamount}</h3>
                                                            </div>
                                                        </div>
                                                    </Link>}
                                            </div>





                                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                <Link to="#">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_four">
                                                                    <span className="material-symbols-outlined icons">
                                                                        currency_rupee
                                                                    </span>
                                                                </div>
                                                                <h5>Total Wallet Balance</h5>
                                                            </div>
                                                            <h3>₹ {balanceData &&( balanceData[0]?.Wallet_balance)?.toFixed(2)}</h3>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>

                                            {permision?.totalReferralWalletBalance &&
                                                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                    <Link to="/referral-report">
                                                        <div className="dashboard_boxes">
                                                            <div className="dashboard_boxes_first_row">
                                                                <div className="dashboard_boxes_first_row_inner">
                                                                    <div className="icon_box icon_box_bg_four">
                                                                        <CiWallet className='icons' />
                                                                    </div>
                                                                    <h5>Total Referral Wallet Balance</h5>
                                                                </div>
                                                                <h3>₹ {userResultAll && userResultAll.length > 0 && userResultAll[0]?.totalReferralWallet ? (userResultAll[0]?.totalReferralWallet)?.toFixed(2) : '0'}</h3>
                                                            </div>
                                                        </div>
                                                    </Link>
                                                </div>
                                            }
                                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                                {permision?.totalReferralReedem && <Link to="/referral-reedem-report">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_three">
                                                                    <span className="material-symbols-outlined icons">
                                                                        currency_rupee
                                                                    </span>
                                                                </div>
                                                                <h5>Total Referral Reedem</h5>
                                                            </div>
                                                            <h3>₹ {comissionOverView && (comissionOverView[0]?.referralreedem).toFixed(2)}</h3>
                                                        </div>
                                                    </div>
                                                </Link>}


                                            </div>
                                        </>
                                        : <div className='permission_admin_page_main'>
                                            <div className='contact_admin_page_inner'>
                                                <p>You Don't have permissions, Please Contact to Admin.</p>
                                            </div>
                                        </div>}

                                </div>


                                {/* hold overview */}
                                <div className="row">
                                    <div className="page-header mt-2">
                                        <div className="page-block">
                                            <div className="row align-items-center">
                                                <div className="col-md-12">
                                                    <div className="page-header-title">
                                                        <h2 className="mb-0">Hold Overview</h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {
                                        permision?.gamesOverview ?
                                            <>

                                                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                    {permision?.totalReferralReedem && <Link to="/referral-reedem-report">
                                                        <div className="dashboard_boxes">
                                                            <div className="dashboard_boxes_first_row">
                                                                <div className="dashboard_boxes_first_row_inner">
                                                                    <div className="icon_box icon_box_bg_three">
                                                                        <IoGameControllerOutline className="icons" />
                                                                    </div>
                                                                    <h5>Total Game Hold Balance</h5>
                                                                </div>
                                                                <h3>₹ {gameHoldBalance && gameHoldBalance.totalHoldBalance ? gameHoldBalance.totalHoldBalance : "0"}</h3>
                                                            </div>
                                                        </div>
                                                    </Link>}
                                                </div>



                                                {permision?.withdrawholdBalance &&
                                                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                        <Link to="/withdrawal-request">
                                                            <div className="dashboard_boxes">
                                                                <div className="dashboard_boxes_first_row">
                                                                    <div className="dashboard_boxes_first_row_inner">
                                                                        <div className="icon_box icon_box_bg_four">
                                                                            <TbPlaceholder className="icons" />
                                                                        </div>
                                                                        <h5>Total Withdraw Hold Balance</h5>
                                                                    </div>
                                                                    <h3>₹ {balanceData && balanceData.length > 0 && balanceData[0]?.withdrawlHoldBalance ? balanceData[0]?.withdrawlHoldBalance : '0'}</h3>

                                                                </div>
                                                            </div>
                                                        </Link>
                                                    </div>
                                                }

                                                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                    <Link to="#">
                                                        <div className="dashboard_boxes">
                                                            <div className="dashboard_boxes_first_row">
                                                                <div className="dashboard_boxes_first_row_inner">
                                                                    <div className="icon_box icon_box_bg_four">
                                                                        <TbPlaceholder className="icons" />
                                                                    </div>
                                                                    <h5>Total Number of table Hold Balance</h5>
                                                                </div>
                                                                {/* <h3>{todayBalanceData && todayBalanceData.todayWithdrawlHoldBalance ? todayBalanceData.todayWithdrawlHoldBalance : "0"}</h3> */}
                                                            </div>
                                                        </div>
                                                    </Link>
                                                </div>

                                                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                    <Link to="#">
                                                        <div className="dashboard_boxes">
                                                            <div className="dashboard_boxes_first_row">
                                                                <div className="dashboard_boxes_first_row_inner">
                                                                    <div className="icon_box icon_box_bg_four">
                                                                        <TbPlaceholder className="icons" />
                                                                    </div>
                                                                    <h5>Total Number of table Withdrawal Hold Balance</h5>
                                                                </div>
                                                                {/* <h3>{todayBalanceData && todayBalanceData.todayWithdrawlHoldBalance ? todayBalanceData.todayWithdrawlHoldBalance : "0"}</h3> */}
                                                            </div>
                                                        </div>
                                                    </Link>
                                                </div>


                                            </> : <div className='permission_admin_page_main'>
                                                <div className='contact_admin_page_inner'>
                                                    <p>You Don't have permissions, Please Contact to Admin.</p>
                                                </div>
                                            </div>
                                    }
                                </div>

                                {/* game overview */}
                                {permision?.gamesOverview ? <div className="row">
                                    <div className="page-header mt-2">
                                        <div className="page-block">
                                            <div className="row align-items-center">
                                                <div className="col-md-12">
                                                    <div className="page-header-title">
                                                        <h2 className="mb-0">Games Overview</h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalGames && <Link to="/all-games">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_one">
                                                            <span className="material-symbols-outlined icons">
                                                                casino
                                                            </span>
                                                        </div>
                                                        <h5>Total Games</h5>
                                                    </div>
                                                    <h3>{gameOverView && gameOverView[0]?.totalGame ? gameOverView[0]?.totalGame : "0"}</h3>
                                                </div>
                                            </div>
                                        </Link>}


                                    </div>
                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalSuccessGame &&
                                            <Link to="/completed-games">
                                                <div className="dashboard_boxes">
                                                    <div className="dashboard_boxes_first_row">
                                                        <div className="dashboard_boxes_first_row_inner">
                                                            <div className="icon_box icon_box_bg_two">
                                                                <span className="material-symbols-outlined icons">
                                                                    check
                                                                </span>
                                                            </div>
                                                            <h5>Total Success Game</h5>
                                                        </div>

                                                        <h3>{gameOverView && gameOverView[0]?.sucessGame ? gameOverView[0]?.sucessGame : "0"}</h3>

                                                    </div>
                                                </div>
                                            </Link>
                                        }


                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalCancelledGame && <Link to="/Cancelled-games">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <span className="material-symbols-outlined icons">
                                                                cancel
                                                            </span>
                                                        </div>
                                                        <h5>Total Cancelled Game</h5>
                                                    </div>
                                                    <h3>{gameOverView && gameOverView[0]?.cancelledGame ? gameOverView[0]?.cancelledGame : "0"}</h3>
                                                </div>
                                            </div>
                                        </Link>}
                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <Link to="/new-games">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <MdAccessibilityNew className='icons' />
                                                        </div>
                                                        <h5>Total New Game</h5>
                                                    </div>

                                                    <h3> {todayRunningData && todayRunningData.length > 0 && todayRunningData[0]?.newGame ? todayRunningData[0]?.newGame : '0'}</h3>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>



                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <Link to="/running-games">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <FaRunning className='icons' />
                                                        </div>
                                                        <h5>Total Running Game</h5>
                                                    </div>

                                                    <h3> {todayRunningData && todayRunningData.length > 0 && todayRunningData[0]?.runningGame ? todayRunningData[0]?.runningGame : '0'}</h3>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <Link to="/conflict-games">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <MdOutlineRunningWithErrors className='icons' />
                                                        </div>
                                                        <h5>Total Conflict Game</h5>
                                                    </div>

                                                    <h3> {todayRunningData && todayRunningData.length > 0 && todayRunningData[0]?.conflictGame ? todayRunningData[0]?.conflictGame : '0'}</h3>

                                                </div>
                                            </div>
                                        </Link>
                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <Link to="/pending-games">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_three">
                                                            <MdOutlinePending className='icons' />
                                                        </div>
                                                        <h5>Total Pending Game</h5>
                                                    </div>

                                                    <h3> {todayRunningData && todayRunningData.length > 0 && todayRunningData[0]?.pendingGame ? todayRunningData[0]?.pendingGame : '0'}</h3>

                                                </div>
                                            </div>
                                        </Link>
                                    </div>



                                </div> : <div className='permission_admin_page_main'>
                                    <div className='contact_admin_page_inner'>
                                        <p>You Don't have permissions, Please Contact to Admin.</p>
                                    </div>
                                </div>}

                                 {permision?.depositOverview ? <div className="row">
                                    <div className="page-header mt-2">
                                        <div className="page-block">
                                            <div className="row align-items-center">
                                                <div className="col-md-12">
                                                    <div className="page-header-title">
                                                        <h2 className="mb-0">Deposit Overview</h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalGatewayDeposit && <Link to="/deposit-history">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_two">
                                                            <span className="material-symbols-outlined icons">
                                                                account_balance_wallet
                                                            </span>
                                                        </div>
                                                        <h5>Total Deposit</h5>
                                                    </div>
                                                    <h3>₹ {depositOverView && depositOverView[0] ? depositOverView[0].totalGatewayDeposite + depositOverView[0].totalGatewayBonus : 0}</h3>

                                                </div>
                                            </div>
                                        </Link>}

                                    </div>

                                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalGatewayReverse && <Link to="/deposit-history">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_four">
                                                            <span className="material-symbols-outlined icons">
                                                                settings_backup_restore
                                                            </span>
                                                        </div>
                                                        <h5>Total Reverse</h5>
                                                    </div>
                                                    <h3>{depositOverView && depositOverView[0]?.totalGatewayReverse}</h3>
                                                </div>
                                            </div>
                                        </Link>}

                                    </div>
                                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                        {permision?.totalGatewayDeposit && <Link to="/deposit-history">
                                            <div className="dashboard_boxes">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_two">
                                                            <span className="material-symbols-outlined icons">
                                                                account_balance_wallet
                                                            </span>
                                                        </div>
                                                        <h5>Total Deposit Transfer</h5>
                                                    </div>
                                                    <h3>{depositOverView && depositOverView[0]?.totalTransfer}</h3>
                                                </div>
                                            </div>
                                        </Link>}

                                    </div>
                                </div> : <div className='permission_admin_page_main'>
                                    <div className='contact_admin_page_inner'>
                                        <p>You Don't have permissions, Please Contact to Admin.</p>
                                    </div>
                                </div>} 


                                {/*Manual Deposite Request Over View  */}
                                 <div className="row">
                                    <div className="page-header mt-2">
                                        <div className="page-block">
                                            <div className="row align-items-center">
                                                <div className="col-md-12">
                                                    <div className="page-header-title">
                                                        <h2 className="mb-0">Manual Deposit Overview</h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <div className="dashboard_boxes">
                                            <Link to="/deposit-manual-history">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_one">
                                                            <span className="material-symbols-outlined icons">
                                                                list_alt
                                                            </span>
                                                        </div>
                                                        <h5>Total Manual Deposit</h5>
                                                    </div>
                                                    <h3>{depositOverView && depositOverView[0]?.totalMannual}</h3>
                                                </div>
                                            </Link>
                                        </div>
                                    </div>


                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <div className="dashboard_boxes">
                                            <Link to="/deposit-manual-history">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_one">
                                                            <span className="material-symbols-outlined icons">
                                                                list_alt
                                                            </span>
                                                        </div>
                                                        <h5>Total Manual Success</h5>
                                                    </div>
                                                    <h3>{depositOverView && depositOverView[0]?.totalMannualSuccess}</h3>
                                                </div>
                                            </Link>
                                        </div>
                                    </div>

                                  
                                   

                                    <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                        <div className="dashboard_boxes">
                                            <Link to="/deposit-manual-history">
                                                <div className="dashboard_boxes_first_row">
                                                    <div className="dashboard_boxes_first_row_inner">
                                                        <div className="icon_box icon_box_bg_one">
                                                            <span className="material-symbols-outlined icons">
                                                                list_alt
                                                            </span>
                                                        </div>
                                                        <h5>Total Pending </h5>
                                                    </div>
                                                    <h3>{depositOverView && depositOverView[0]?.totalMannualPending}</h3>

                                                </div>
                                            </Link>
                                        </div>
                                    </div>
                                </div> 

                                {/* Withdrawal Overview */}
                                <div className="row">
                                    <div className="page-header mt-2">
                                        <div className="page-block">
                                            <div className="row align-items-center">
                                                <div className="col-md-12">
                                                    <div className="page-header-title">
                                                        <h2 className="mb-0"> Manual Withdrawal Overview</h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {permision?.totalWithdrawRequest &&
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <Link to="/withdrawal-report">
                                                <div className="dashboard_boxes">
                                                    <div className="dashboard_boxes_first_row">
                                                        <div className="dashboard_boxes_first_row_inner">
                                                            <div className="icon_box icon_box_bg_one">
                                                                <IoHandLeftOutline className='icons' />
                                                            </div>
                                                            <h5>Total Withdrawal</h5>
                                                        </div>
                                                        <h3> ₹ {withdrawalAmountData
                                                            && withdrawalAmountData.dataResultAll
                                                            && withdrawalAmountData.dataResultAll.length > 0
                                                            && withdrawalAmountData.dataResultAll[0].totalWithdrawAmount}</h3>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    }

                                    {permision?.withdrawSuccessRequest &&
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <Link to="/withdrawal-report">
                                                <div className="dashboard_boxes">
                                                    <div className="dashboard_boxes_first_row">
                                                        <div className="dashboard_boxes_first_row_inner">
                                                            <div className="icon_box icon_box_bg_two">
                                                                <FaCheckDouble className='icons' />
                                                            </div>
                                                            <h5>Total Success Withdrawal</h5>
                                                        </div>
                                                        <h3> ₹ {withdrawalAmountData
                                                            && withdrawalAmountData.dataResultAll
                                                            && withdrawalAmountData.dataResultAll.length > 0
                                                            && withdrawalAmountData.dataResultAll[0].totalWithdrawSuccess}</h3>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    }

                                    {permision?.withdrawPendingRequest &&
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <Link to="/withdrawal-report">
                                                <div className="dashboard_boxes">
                                                    <div className="dashboard_boxes_first_row">
                                                        <div className="dashboard_boxes_first_row_inner">
                                                            <div className="icon_box icon_box_bg_three">
                                                                <MdOutlinePending className='icons' />

                                                            </div>
                                                            <h5>Total Pending Withdrawal</h5>
                                                        </div>
                                                        <h3> ₹ {withdrawalAmountData
                                                            && withdrawalAmountData.dataResultAll
                                                            && withdrawalAmountData.dataResultAll.length > 0
                                                            && withdrawalAmountData.dataResultAll[0].totalWithdrawPending}</h3>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    }

                                    {permision?.withdrawCancelRequest &&
                                        <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                            <Link to="/withdrawal-report">
                                                <div className="dashboard_boxes">
                                                    <div className="dashboard_boxes_first_row">
                                                        <div className="dashboard_boxes_first_row_inner">
                                                            <div className="icon_box icon_box_bg_four">
                                                                <MdOutlineClose className='icons' />
                                                            </div>
                                                            <h5>Total Failled Withdrawal</h5>
                                                        </div>
                                                        <h3> ₹ {withdrawalAmountData
                                                            && withdrawalAmountData.dataResultAll
                                                            && withdrawalAmountData.dataResultAll.length > 0
                                                            && withdrawalAmountData.dataResultAll[0].totalWithdrawFailed}</h3>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    }


                                </div>


                                {/* ========================= Withdrawal Request Overview    ================   */}
                                {permision?.withdrawlRequestOverview &&
                                    <div className="row">
                                        <div className="page-header mt-2">
                                            <div className="page-block">
                                                <div className="row align-items-center">
                                                    <div className="col-md-12">
                                                        <div className="page-header-title">
                                                            <h2 className="mb-0">Withdrawal Request Overview</h2>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {permision?.totalWithdrawRequest &&
                                            <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                <Link to="/withdrawal-request">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_one">
                                                                    <span className="material-symbols-outlined icons">
                                                                        list_alt
                                                                    </span>
                                                                </div>
                                                                <h5>Total Request</h5>
                                                            </div>
                                                            <h3>{withdrawalReqOverView && withdrawalReqOverView?.totalWithdrawRequest}</h3>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>
                                        }

                                        {permision?.withdrawSuccessRequest &&
                                            <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                <Link to="/withdrawal-request">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_two">
                                                                    <span className="material-symbols-outlined icons">
                                                                        check
                                                                    </span>
                                                                </div>
                                                                <h5>Total Success Request</h5>
                                                            </div>
                                                            <h3>{withdrawalReqOverView && withdrawalReqOverView?.totalSuccessRequest}</h3>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>
                                        }

                                        {permision?.withdrawPendingRequest &&
                                            <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                <Link to="/withdrawal-request">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_three">
                                                                    <span className="material-symbols-outlined icons">
                                                                        pending
                                                                    </span>
                                                                </div>
                                                                <h5>Total Pending Request</h5>
                                                            </div>
                                                            <h3>{withdrawalReqOverView && withdrawalReqOverView?.totalPendingRequest}</h3>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>
                                        }

                                        {permision?.withdrawCancelRequest &&
                                            <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                                <Link to="/withdrawal-request">
                                                    <div className="dashboard_boxes">
                                                        <div className="dashboard_boxes_first_row">
                                                            <div className="dashboard_boxes_first_row_inner">
                                                                <div className="icon_box icon_box_bg_four">
                                                                    <span className="material-symbols-outlined icons">
                                                                        cancel
                                                                    </span>
                                                                </div>
                                                                <h5>Total Cancelled Request</h5>
                                                            </div>
                                                            <h3>{withdrawalReqOverView && withdrawalReqOverView?.totalFailedRequest}</h3>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </div>
                                        }



                                    </div>
                                } 

                                {/* graphs */}
                                {permision?.dashGraph &&
                                    <div className="row mt-5">
                                        <div className="col-xl-8  col-lg-12 col-md-12 col-sm-12">
                                            <div className="dashboard_boxes">
                                                <div className="chart_top_header">
                                                    <h3>Total Revenue</h3>
                                                    <div>
                                                        <ul className="nav nav-tabs" id="myTab" role="tablist">
                                                            <li className="nav-item" role="presentation">
                                                                <button className="nav-link active" id="home-tab" data-bs-toggle="tab"
                                                                    data-bs-target="#home" type="button" role="tab"
                                                                    aria-controls="home" aria-selected="true">Today</button>
                                                            </li>
                                                            <li className="nav-item" role="presentation">
                                                                <button className="nav-link" id="profile-tab" data-bs-toggle="tab"
                                                                    data-bs-target="#profile" type="button" role="tab"
                                                                    aria-controls="profile" aria-selected="false">Week</button>
                                                            </li>
                                                            <li className="nav-item" role="presentation">
                                                                <button className="nav-link" id="contact-tab" data-bs-toggle="tab"
                                                                    data-bs-target="#contact" type="button" role="tab"
                                                                    aria-controls="contact" aria-selected="false">Month</button>
                                                            </li>
                                                        </ul>

                                                    </div>
                                                </div>

                                                <div className="tab-content" id="myTabContent">
                                                    {/* today data */}
                                                    <div className="tab-pane fade show active" id="home" role="tabpanel"
                                                        aria-labelledby="home-tab" >
                                                        <div className='graph_indicators_main'>
                                                            <div>
                                                                <div className='graph_indicators_inner'>
                                                                    <h3 className='graph_indicators_dot graph_dot_one'></h3>
                                                                    <h5>Admin Commission</h5>
                                                                </div>

                                                                <div className='graph_indicators_inner'>
                                                                    <h3 className='graph_indicators_dot graph_dot_two'></h3>
                                                                    <h5>Total Deposit</h5>
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className='graph_indicators_inner'>
                                                                    <h3 className='graph_indicators_dot graph_dot_three'></h3>
                                                                    <h5>Total Withdrawal</h5>
                                                                </div>
                                                                <div className='graph_indicators_inner'>
                                                                    <h3 className='graph_indicators_dot graph_dot_four'></h3>
                                                                    <h5>Total Bonus</h5>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <Bar data={totalRevenuData} options={options} />
                                                    </div>

                                                    <div className="tab-pane fade" id="profile" role="tabpanel"
                                                        aria-labelledby="profile-tab">
                                                        <Bar data={sevenDayData} />
                                                    </div>
                                                    {/* month data */}
                                                    <div className="tab-pane fade" id="contact" role="tabpanel"
                                                        aria-labelledby="contact-tab" >
                                                        <div className='graph_indicators_main'>
                                                            <div>
                                                                <div className='graph_indicators_inner'>
                                                                    <h5>Per Day Admin Earning</h5>
                                                                </div>


                                                            </div>

                                                        </div>
                                                        <Bar data={thirtyDayData} options={options} />
                                                    </div>
                                                </div>


                                            </div>
                                        </div>
                                        <div className="col-xl-4  col-lg-12 col-md-12 col-sm-12">
                                            <div className="dashboard_boxes">
                                                <div className="chart_top_header">
                                                    <h3>Total Payout Summary</h3>
                                                </div>
                                                <div className='graph_indicators_main'>
                                                    <div>
                                                        <div className='graph_indicators_inner'>
                                                            <h3 className='graph_indicators_dot graph_dot_one'></h3>
                                                            <h5>Total Admin Commission</h5>
                                                        </div>

                                                        <div className='graph_indicators_inner'>
                                                            <h3 className='graph_indicators_dot graph_dot_two'></h3>
                                                            <h5>Total Deposit</h5>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className='graph_indicators_inner'>
                                                            <h3 className='graph_indicators_dot graph_dot_three'></h3>
                                                            <h5>Total Withdrawal</h5>
                                                        </div>
                                                        <div className='graph_indicators_inner'>
                                                            <h3 className='graph_indicators_dot graph_dot_four'></h3>
                                                            <h5>Total Bonus</h5>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="graph_outer_box">
                                                    <Doughnut data={totalPayOutSummary} options={options} />
                                                </div>


                                            </div>
                                        </div>
                                    </div>
                                }
                            </>
                        )}


                    </div>
                    :
                    <AdminPermission />
                }
                </> : <AdminPermission />}
                
            </div>
        </>
    )
}

export default DashboardHome
