import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast';
import { Bar, Chart, Doughnut, Line } from 'react-chartjs-2';
import { TbPlaceholder } from "react-icons/tb";
import { IoGameControllerOutline, IoGiftOutline, IoHandLeftOutline } from "react-icons/io5";
import { FiUserCheck } from "react-icons/fi";
import { AiOutlineUsergroupAdd, AiOutlineUserDelete } from "react-icons/ai";
import { MdBlockFlipped, MdKeyboardDoubleArrowDown, MdOutlineClose, MdOutlinePending, MdOutlineRunningWithErrors, MdAccessibilityNew } from "react-icons/md";
import { CiWallet } from "react-icons/ci";
import { CgGames } from "react-icons/cg";
import { FaCheckDouble } from "react-icons/fa6";
import { FaRunning } from "react-icons/fa";
import { fetchAdminEarningData } from './dashboardHomeApi';
import { useDispatch } from 'react-redux';
import { kycList } from '../allUsers/kycAPI';

const TodayData = ({ socket, size, permision,userProfileData }) => {
    const adminId = localStorage.getItem("userId")
    const [userResultToday, setUserResultToday] = useState([])
    const [commissionToday, setComissionToday] = useState([])
    const [depositTodayOverView, setDespositOverView] = useState([])
    const [withdrawalReqTodayView, setWithdrawReqTodayView] = useState([])
    const [todayBalanceData, setTodayBalanceData] = useState([])
    const [walletBalance, setWalletBalance] = useState()
    const [todayGameOverView, setTodayGameOverView] = useState([])
    const [activeUsers, setActiveUsers] = useState([])
    const [gameHoldBalance, setGameHoldBalance] = useState()
    // console.log(todayBalanceData,"todayBalanceData")
    const [todayRunningData, setTodayRunningData] = useState([])
    const [withdrawalAmountData, setWithdrawalAmountData] = useState([])
    const [adminEarning, setAdminEarning] = useState([])
    const [pendingKyc,setPendingKyc] = useState([])

    const dispatch = useDispatch()


    useEffect(() => {
        socket.emit("userOverviewAdmin", { adminId })
        socket.emit("comissionOverviewAdmin", { adminId })
        socket.emit("depositOverviewAdmin", { adminId })
        socket.emit("withdrawOverviewAdmin", { adminId })
        socket.emit("balanceOverview", { adminId })
        socket.emit("gameOverview", { adminId })
        socket.emit("activeInactivedata", { adminId })
        socket.emit("withdrawlAmountAdmin", { adminId })


    }, [adminId, size, socket])


    // =============hold overview==================
    useEffect(() => {
        socket.emit('gameHoldBalance', { adminId, filterToday: 'filterToday' });
    }, [size])

    useEffect(() => {
        socket.on('setGameHoldBalance', (res) => {
            setGameHoldBalance(res?.data);
        });
    }, [socket])



    useEffect(() => {
        socket.on("setuserOverviewAdmin", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }

                setUserResultToday(res?.dataResultToday)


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
                setComissionToday(res?.commTodayData);

            } catch (error) {
                toast.error(error.msg)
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
                setDespositOverView(res?.dataResultToday);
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
                setWithdrawReqTodayView(res.dataResultToday);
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
                setTodayBalanceData(res?.todayData)
                setWalletBalance(res?.totalData)

            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setbalanceOverview");
        };
    }, [socket, size]);

    // ======= GAME OVERVIEW ==================
    useEffect(() => {
        socket.on("setgameOverview", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setTodayGameOverView(res?.todayData)
                setTodayRunningData(res?.todayRunningData)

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
                setActiveUsers(res?.dataResultToday)

            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setactiveInactivedata");
        };
    }, [socket, size]);
    // =============graph data ===========
    const totalRevenuData = {
        labels: ["Today Active Users", " Today Inactive Users", "Today Total Users"],
        datasets: [{
            label: "Users",
            data: [activeUsers[0]?.activeUser, activeUsers[0]?.inactiveUser, userResultToday[0]?.totalUser],

            backgroundColor: [
                '#fc61c7',
                '#b75ff1',
                '#4a2f8c'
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
        labels: ["Today Admin Commission", "Today Deposit", "Today WithDrawal", "Today Bonus"],
        datasets: [{
            label: "Revenue",
            data: [commissionToday[0]?.admin_commision, commissionToday[0]?.totaldepositamount, commissionToday[0]?.totalwithdrawamount, commissionToday[0]?.totalbonusAmount],
            backgroundColor: [
                '#fc61c7',
                '#b75ff1',
                '#4a2f8c',
                '#3373ee'
            ]
        }]
    }

    useEffect(() => {
        dispatch(fetchAdminEarningData())
            .then((res) => {
                setAdminEarning(res?.payload)
            })
            .catch((error) => {
                console.error("Error fetching user game history:", error);

            });
    }, [dispatch,]);

        useEffect(()=>{
                dispatch(kycList("pending")).then((res)=>{
                    if(res?.payload?.status){
    setPendingKyc(res?.payload?.data?.length)
                    }
                })
        },[dispatch])


    return (
        <>
            {permision?.userOverview ? <div className="row">
                
                { userProfileData?.user_type === "Admin" && <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12" style={{ pointerEvents: !permision?.totalAgents ? "none" : "all" }}>
                    <Link to={userProfileData?.user_type === "Admin" ? "/all-agents" : "#"}>
                        <div className="dashboard_boxes">
                            <div className="dashboard_boxes_first_row">
                                <div className="dashboard_boxes_first_row_inner">
                                    <div className="icon_box icon_box_bg_three">
                                        <FiUserCheck className='icons' />
                                    </div>
                                    <h5>Today Agents</h5>
                                </div>
                                <h3> {userResultToday && userResultToday.length > 0 && userResultToday[0]?.totalAgent ? userResultToday[0]?.totalAgent : '0'}</h3>
                            </div>
                        </div>
                    </Link>
                </div>}

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                    {permision?.totalUser && <Link to="/new-users">
                        <div className="dashboard_boxes">
                            <div className="dashboard_boxes_first_row">
                                <div className="dashboard_boxes_first_row_inner">
                                    <div className="icon_box icon_box_bg_two">
                                        <AiOutlineUsergroupAdd className='icons' />
                                    </div>
                                    <h5>Today User</h5>
                                </div>
                                <h3> {userResultToday && userResultToday.length > 0 && userResultToday[0]?.totalUser ? userResultToday[0]?.totalUser : '0'}</h3>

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
                                    <h5>Today Active User</h5>
                                </div>
                                <h3> {activeUsers && activeUsers.length > 0 && activeUsers[0]?.activeUser ? activeUsers[0]?.activeUser : '0'}</h3>
                            </div>
                        </div>
                    </Link>}
                </div>

                <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                    {permision?.totalInActiveUser && <Link to="/inactive-user">
                        <div className="dashboard_boxes">
                            <div className="dashboard_boxes_first_row">
                                <div className="dashboard_boxes_first_row_inner">
                                    <div className="icon_box icon_box_bg_four">
                                        <AiOutlineUserDelete className='icons' />
                                    </div>
                                    <h5>Today InActive User</h5>
                                </div>
                                <h3> {activeUsers && activeUsers?.length > 0 && activeUsers[0]?.inactiveUser ? activeUsers[0]?.inactiveUser : '0'}</h3>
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
                                    <h5>Today Blocked User</h5>
                                </div>
                                <h3> {userResultToday && userResultToday.length > 0 && userResultToday[0]?.blockedUser ? userResultToday[0]?.blockedUser : '0'}</h3>
                            </div>
                        </div>
                    </Link>
                    }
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


            {/* commission */}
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
                {
                    permision?.commissionOverview ?
                        <>
                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                {permision?.totalCommission && <Link to="/admin-earning-report">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_one">
                                                    <CiWallet className='icons' />
                                                </div>
                                                <h5>Today Commission</h5>
                                            </div>
                                            <h3>₹ {(adminEarning?.todayEarning)?.toFixed(2)}</h3>

                                            {/* <h3>₹ {commissionToday && commissionToday.length > 0 && commissionToday[0]?.admin_commision ? commissionToday[0]?.admin_commision : '0'}</h3> */}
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
                                                    <MdKeyboardDoubleArrowDown className='icons' />
                                                </div>
                                                <h5>Today Deposit Amount</h5>
                                            </div>
                                            <h3>₹ {commissionToday && commissionToday.length > 0 && commissionToday[0]?.totaldepositamount ? commissionToday[0]?.totaldepositamount : '0'}</h3>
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
                                                    <MdOutlineClose className='icons' />
                                                </div>
                                                <h5>Today Penalty</h5>
                                            </div>
                                            <h3>₹{commissionToday && commissionToday.length > 0 && commissionToday[0]?.totalpeneltyAmount ? commissionToday[0]?.totalpeneltyAmount : '0'}</h3>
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
                                                    <IoGiftOutline className='icons' />
                                                </div>
                                                <h5>Today Bonus</h5>
                                            </div>
                                            <h3>₹ {commissionToday && commissionToday.length > 0 && commissionToday[0]?.totalbonusAmount ? commissionToday[0]?.totalbonusAmount : '0'}</h3>
                                        </div>
                                    </div>
                                </Link>}

                            </div>

                            {permision?.totalWithdrawalAmount && <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                <Link to="/withdrawal-report">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_two">
                                                    <IoGiftOutline className='icons' />
                                                </div>
                                                <h5>Today Withdrawal Amount</h5>
                                            </div>
                                            <h3>₹ {commissionToday && commissionToday.length > 0 && commissionToday[0]?.totalwithdrawamount ? commissionToday[0]?.totalwithdrawamount : '0'}</h3>
                                        </div>
                                    </div>
                                </Link>

                            </div>
                            }






                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                <Link to="/">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_four">
                                                    <CiWallet className='icons' />
                                                </div>
                                                <h5>Wallet Balance</h5>
                                            </div>
                                            {/* <h3>₹ {gameHoldBalance?.todayWalletBallance ? (gameHoldBalance?.todayWalletBallance)?.toFixed(2) : '0'}</h3> */}
                                            <h3>₹ {walletBalance && (walletBalance[0]?.Wallet_balance)?.toFixed(2)}</h3>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                {permision?.totalReferralReedem && <Link to="/referral-reedem-report">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_three">
                                                    <CiWallet className='icons' />
                                                </div>
                                                <h5>Today Referral Reedem</h5>
                                            </div>
                                            <h3>₹ {commissionToday && commissionToday.length > 0 && commissionToday[0]?.referralreedem ? commissionToday[0]?.referralreedem : '0'}</h3>
                                        </div>
                                    </div>
                                </Link>}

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
                                                    <h5>Today Referral Wallet Balance</h5>
                                                </div>
                                                <h3>₹ {userResultToday && userResultToday.length > 0 && userResultToday[0]?.totalReferralWallet ? userResultToday[0]?.totalReferralWallet : '0'}</h3>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            }

                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                <Link to="#">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_four">
                                                    <CiWallet className='icons' />
                                                </div>
                                                <h5>Today Wallet to Wallet Transfer Balance</h5>
                                            </div>
                                            <h3>₹ {userResultToday && userResultToday.length > 0 && userResultToday[0]?.totalReferralWallet ? userResultToday[0]?.totalReferralWallet : '0'}</h3>
                                        </div>
                                    </div>
                                </Link>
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
                                <Link to="#">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_three">
                                                    <IoGameControllerOutline className="icons" />
                                                </div>
                                                <h5>Today Game Hold Balance</h5>
                                            </div>
                                            <h3>₹ {gameHoldBalance && gameHoldBalance.todayHoldBalance ? gameHoldBalance.todayHoldBalance : "0"}</h3>


                                        </div>
                                    </div>
                                </Link>

                            </div>

                            {permision?.withdrawholdBalance &&
                                <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                                    <Link to="#">
                                        <div className="dashboard_boxes">
                                            <div className="dashboard_boxes_first_row">
                                                <div className="dashboard_boxes_first_row_inner">
                                                    <div className="icon_box icon_box_bg_four">
                                                        <TbPlaceholder className="icons" />
                                                    </div>
                                                    <h5>Today Withdraw Hold Balance</h5>
                                                </div>
                                                <h3>₹ {todayBalanceData && todayBalanceData.todayWithdrawlHoldBalance ? todayBalanceData.todayWithdrawlHoldBalance : "0"}</h3>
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
                                                <h5>Number of table Hold Balance</h5>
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
                                                <h5>Number of table Withdrawal Hold Balance</h5>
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

            {/* game */}
            <div className="row">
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
                {
                    permision?.gamesOverview ?
                        <>
                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                {permision?.totalGames && <Link to="/all-games">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_one">
                                                    <CgGames className='icons' />
                                                </div>
                                                <h5>Today Games</h5>
                                            </div>
                                            <h3> {todayGameOverView && todayGameOverView.length > 0 && todayGameOverView[0]?.totalGame ? todayGameOverView[0]?.totalGame : '0'}</h3>
                                        </div>
                                    </div>
                                </Link>}


                            </div>
                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                {permision?.totalSuccessGame && <Link to="/completed-games">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_two">
                                                    <FaCheckDouble className='icons' />
                                                </div>
                                                <h5>Today Success Game</h5>
                                            </div>

                                            <h3> {todayGameOverView && todayGameOverView.length > 0 && todayGameOverView[0]?.sucessGame ? todayGameOverView[0]?.sucessGame : '0'}</h3>
                                        </div>
                                    </div>
                                </Link>}


                            </div>
                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                {permision?.totalCancelledGame &&
                                    <Link to="/Cancelled-games">
                                        <div className="dashboard_boxes">
                                            <div className="dashboard_boxes_first_row">
                                                <div className="dashboard_boxes_first_row_inner">
                                                    <div className="icon_box icon_box_bg_three">
                                                        <MdOutlineClose className='icons' />
                                                    </div>
                                                    <h5>Today Cancelled Game</h5>
                                                </div>

                                                <h3> {todayGameOverView && todayGameOverView.length > 0 && todayGameOverView[0]?.cancelledGame ? todayGameOverView[0]?.cancelledGame : '0'}</h3>
                                            </div>
                                        </div>
                                    </Link>
                                }
                            </div>

                            <div className="col-xl-4 col-lg-6 col-md-6 col-sm-12">
                                <Link to="/new-games">
                                    <div className="dashboard_boxes">
                                        <div className="dashboard_boxes_first_row">
                                            <div className="dashboard_boxes_first_row_inner">
                                                <div className="icon_box icon_box_bg_three">
                                                    <MdAccessibilityNew className='icons' />
                                                </div>
                                                <h5>Current New Game</h5>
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
                                                <h5>Current Running Game</h5>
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
                                                <h5>Current Conflict Game</h5>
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
                                                <h5>Current Pending Game</h5>
                                            </div>

                                            <h3> {todayRunningData && todayRunningData.length > 0 && todayRunningData[0]?.pendingGame ? todayRunningData[0]?.pendingGame : '0'}</h3>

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



            {/* Deposite OverView */}
         {
                permision?.depositOverview && <div className="row">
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
                                            <MdKeyboardDoubleArrowDown className='icons' />

                                        </div>
                                        <h5>Today Deposit</h5>
                                    </div>
                                    <h3>₹ {depositTodayOverView && depositTodayOverView[0] ? depositTodayOverView[0].totalGatewayDeposite + depositTodayOverView[0].totalGatewayBonus : 0}</h3>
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
                                            <MdKeyboardDoubleArrowDown className='icons' />
                                        </div>
                                        <h5>Today Deposit Failed</h5>
                                    </div>
                                    <h3>₹ {depositTodayOverView && depositTodayOverView[0]?.totalGatewayReverse}</h3>
                                </div>
                            </div>
                        </Link>}

                    </div>
                    <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
                        {permision?.totalGatewayDeposit && <Link to="/">
                            <div className="dashboard_boxes">
                                <div className="dashboard_boxes_first_row">
                                    <div className="dashboard_boxes_first_row_inner">
                                        <div className="icon_box icon_box_bg_two">
                                            <MdKeyboardDoubleArrowDown className='icons' />

                                        </div>
                                        <h5>Today Deposit Transfer</h5>
                                    </div>
                                    <h3>₹ {depositTodayOverView && depositTodayOverView[0]?.totalTransfer}</h3>
                                </div>
                            </div>
                        </Link>}

                    </div>
                </div>
            } 

            {/* Manual Deposite Request Over View  */}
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
                                    <h5>Today Manual Deposit</h5>
                                </div>
                                <h3>₹ {depositTodayOverView && depositTodayOverView[0]?.totalMannual ? (depositTodayOverView[0]?.totalMannual).toFixed(2):"0"}</h3>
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
                                    <h5>Today Manual Success </h5>
                                </div>
                                <h3>₹ {depositTodayOverView && depositTodayOverView[0]?.totalMannualSuccess ? depositTodayOverView[0]?.totalMannualSuccess?.toFixed(2):'0'}</h3>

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
                                    <h5>Today Pending </h5>
                                </div>
                                <h3>₹ {depositTodayOverView && depositTodayOverView[0]?.totalMannualPending ?depositTodayOverView[0]?.totalMannualPending?.toFixed(2):"0"}</h3>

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
                                        <h5>Today Withdrawal</h5>
                                    </div>
                                    <h3> ₹ {withdrawalAmountData
                                        && withdrawalAmountData.dataResultToday
                                        && withdrawalAmountData.dataResultToday.length > 0
                                        && withdrawalAmountData.dataResultToday[0].totalWithdrawAmount}</h3>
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
                                        <h5>Today Success Withdrawal</h5>
                                    </div>
                                    <h3> ₹ {withdrawalAmountData
                                        && withdrawalAmountData.dataResultToday
                                        && withdrawalAmountData.dataResultToday.length > 0
                                        && withdrawalAmountData.dataResultToday[0].totalWithdrawSuccess}</h3>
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
                                        <h5>Today Pending Withdrawal</h5>
                                    </div>
                                    <h3> ₹ {withdrawalAmountData
                                        && withdrawalAmountData.dataResultToday
                                        && withdrawalAmountData.dataResultToday.length > 0
                                        && withdrawalAmountData.dataResultToday[0].totalWithdrawPending}</h3>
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
                                        <h5>Today Failled Withdrawal</h5>
                                    </div>
                                    <h3> ₹ {withdrawalAmountData
                                        && withdrawalAmountData.dataResultToday
                                        && withdrawalAmountData.dataResultToday.length > 0
                                        && withdrawalAmountData.dataResultToday[0].totalWithdrawFailed}</h3>
                                </div>
                            </div>
                        </Link>
                    </div>
                }


            </div> 

             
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
                                            <IoHandLeftOutline className='icons' />
                                        </div>
                                        <h5>Today Request</h5>
                                    </div>
                                    <h3>{withdrawalReqTodayView && withdrawalReqTodayView[0]?.totalWithdrawRequest}</h3>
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
                                            <FaCheckDouble className='icons' />
                                        </div>
                                        <h5>Today Success Request</h5>
                                    </div>
                                    <h3>{withdrawalReqTodayView && withdrawalReqTodayView[0]?.totalSuccessRequest}</h3>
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
                                            <MdOutlinePending className='icons' />

                                        </div>
                                        <h5>Today Pending Request</h5>
                                    </div>
                                    <h3>{withdrawalReqTodayView && withdrawalReqTodayView[0]?.totalPendingRequest}</h3>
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
                                            <MdOutlineClose className='icons' />
                                        </div>
                                        <h5>Today Cancelled Request</h5>
                                    </div>
                                    <h3>{withdrawalReqTodayView && withdrawalReqTodayView[0]?.totalFailedRequest}</h3>
                                </div>
                            </div>
                        </Link>
                    </div>
                }


            </div> 



            {/* graphs */}
            {permision?.dashGraph &&
                <div className="row mt-5">
                    <div className="col-xl-6  col-lg-6 col-md-6 col-sm-12">
                        <div className="dashboard_boxes">
                            <div className="chart_top_header">
                                <h3>Today Users Summary</h3>
                            </div>

                            <div className='graph_indicators_main'>
                                <div>
                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_one'></h3>
                                        <h5>Today Active User</h5>
                                    </div>

                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_two'></h3>
                                        <h5>Today Inactive User</h5>
                                    </div>
                                </div>
                                <div>
                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_three'></h3>
                                        <h5>Today New User</h5>
                                    </div>
                                </div>
                            </div>

                            <div className='graph_outer_box' >
                                <div style={{ maxHeight: "350px", maxWidth: "350px" }} >
                                    <Doughnut data={totalRevenuData} options={options} />
                                </div>
                            </div>


                        </div>
                    </div>
                    <div className="col-xl-6  col-lg-6 col-md-6 col-sm-6">
                        <div className="dashboard_boxes">
                            <div className="chart_top_header">
                                <h3>Today Payout Summary</h3>
                            </div>

                            <div className='graph_indicators_main'>
                                <div>
                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_one'></h3>
                                        <h5>Today Admin Commission</h5>
                                    </div>

                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_two'></h3>
                                        <h5>Today Deposit</h5>
                                    </div>
                                </div>
                                <div>
                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_three'></h3>
                                        <h5>Today Withdrawal</h5>
                                    </div>
                                    <div className='graph_indicators_inner'>
                                        <h3 className='graph_indicators_dot graph_dot_four'></h3>
                                        <h5>Today Bonus</h5>
                                    </div>
                                </div>
                            </div>

                            <div className="graph_outer_box">
                                <div style={{ maxHeight: "350px", maxWidth: "350px" }} >
                                    <Doughnut data={totalPayOutSummary} options={options} />
                                </div>
                            </div>


                        </div>
                    </div>
                </div>
            }

        </>
    )
}

export default TodayData
