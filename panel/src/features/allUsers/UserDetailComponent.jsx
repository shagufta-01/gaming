import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GameHistory from '../../pages/GameHistory'
import DepositHistory from '../../pages/DepositHistory'
import WithdrawalHistory from '../../pages/WithdrawalHistory'
import ReferralHistory from '../../pages/ReferralHistory'
import KYCHistory from '../../pages/KYCHistory'
import UserAnalytics from '../../pages/UserTranferHistory'
import AllHistory from '../../pages/AllHistory'
import dayjs from 'dayjs';
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import Swal from 'sweetalert2'
import { RiVerifiedBadgeFill } from "react-icons/ri";
import { GoUnverified } from "react-icons/go";
import UserTranferHistory from '../../pages/UserTranferHistory'
import DespositManualHisCom from '../history/DespositManualHisCom'
import WithdrawalManualHisComponenet from '../history/WithdrawalManualHisComponenet'
import UserWalletToWallet from '../../pages/UserWalletToWallet'
import UserBonusHistoryComponent from '../history/UserBonusComponent'
import { useDispatch } from 'react-redux'
import { delteUserAccountDetailsApi, editUserComApi, toggleBankEditApi, withdrawTimeUserApi } from './userDetailsApi'
import { MdBlockFlipped } from 'react-icons/md'
import { FaRegCheckCircle } from 'react-icons/fa'
import { applyReferApi, changeReferApi } from './allUserAPI'
import UserPenaltyHistoryComponent from '../../pages/UserPenaltyHistoryComponent'

const UserDetailComponent = ({ socket, size, permissions, settingData, userProfileData }) => {
    const { id } = useParams()
    const dispatch = useDispatch()
    const adminId = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(10)
    const [query, setQuery] = useState('')

    const [userDetail, setUserDetail] = useState([])
    const [userGameUpdate, setUserGameUpdate] = useState([])
    const [gameStatus, setGameStatus] = useState({})
    const [referPhone, onReferPhoneChnage] = useState(null)
    const [referral, onReferralChange] = useState(null)
    const [isLoading, setIsLoading] = useState(false)

    // Penalty
    const [penaltyAmount, setPenaltyAmount] = useState('');
    const [addReasone, setAddReasone] = useState('');
    const [show, setShow] = useState(false);

    // Bonus
    const [bonusAmount, setBonusAmount] = useState('');
    const [addReasoneB, setAddReasoneB] = useState('');
    const [showB, setShowB] = useState(false);

    // Block
    const [blockReason, setBlockReason] = useState("");
    const [showBlock, setShowBlock] = useState(false);

    const [userToBlockId, setUserToBlockId] = useState(null);
    const [showUnblocked, setShowUnblocked] = useState(false);

    const [com1, setCom1] = useState(0);
    const [com2, setCom2] = useState(0);
    const [com3, setCom3] = useState(0);
    const [refferal, setRefferal] = useState(0);
    const [showRefers, setShowRefers] = useState(false);
    const [loading, setLoading] = useState(false);

    // Withdraw time in minutes (what admin sets for user)
    const [withdrawTime, setWithdrawTime] = useState(0);

    // The dynamic countdown for how many minutes remain *right now* until user can withdraw
    const [remainingMinutes, setRemainingMinutes] = useState(0);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const handleCloseB = () => setShowB(false);
    const handleShowB = () => setShowB(true);

    const handleCloseBlock = () => {
        setShowBlock(false)
        setShowUnblocked(false)
    };
    // const handleShowBlock = () => setShowBlock(true);

    // -------------------- Socket calls --------------------
    useEffect(() => {
        socket.emit("userDataById", { id, adminId })
    }, [id, adminId, size, socket])

    useEffect(() => {
        socket.on("setuserDataById", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {
                    setUserDetail(res?.data);
                }
            } catch (error) {
                Swal.fire({
                    title: error?.msg,
                    icon: "error"
                });
            }
        });
        return () => {
            socket.off("setuserDataById");
        };
    }, [socket, size]);

    useEffect(() => {
  if (userDetail?.referral) {
    onReferralChange(userDetail.referral);
  }
}, [userDetail]);

    useEffect(() => {
        const handleUserById = (res) => {
            setUserGameUpdate(res?.data?.games);
            const statusMap = {};
            res?.data?.games.forEach(perm => {
                statusMap[perm.id] = perm?.status;
            });
            setGameStatus(statusMap);
        };

        socket.on('setuserDataById', handleUserById);
        return () => {
            socket.off('setuserDataById', handleUserById);
        };
    }, [socket]);

    // Convert lastWitdrawl from ms to minutes (for the admin "Update" field)
    useEffect(() => {
        if (userDetail) {
            const now = Date.now();
            const diffMs = userDetail.lastWitdrawl + parseInt(settingData?.withdrawTime) - now;
            const minutesLeft = Math.max(Math.floor(diffMs / 60000), 0);
            setWithdrawTime(minutesLeft);
            setCom1(userDetail?.commissionRangeludo);
            setCom2(userDetail?.commissionRange2);
            setCom3(userDetail?.commissionRange3);
            setRefferal(userDetail?.referralCommission);

        }
    }, [userDetail]);



    // -------------- Utility function to mask phone number --------------
    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
    };

    // -------------------- Manage Game Permission --------------------
    const handleToggle = (e, gameId) => {
        const newStatus = { ...gameStatus, [gameId]: e.target.checked };
        setGameStatus(newStatus);
        updatePermission(gameId, e.target.checked);
    };

    const updatePermission = (id, Status) => {
        const updatedData = { id, Status, adminId };
        socket.emit('gamePermissionToUser', updatedData)
    };

    useEffect(() => {
        const handleSetGivePermissionToAgent = (res) => {
            setUserGameUpdate(res);
        };

        socket.on('setgamePermissionToUser', handleSetGivePermissionToAgent);
        return () => {
            socket.off('setgamePermissionToUser', handleSetGivePermissionToAgent);
        };
    }, [socket]);

    // -------------------- Add Penalty --------------------
    const addPenaltyUpdate = (e) => {
        e.preventDefault();
        if (!penaltyAmount || !addReasone.trim()) {
            Swal.fire({
                title: "Please fill in all required fields",
                icon: "error",
            });
            return;
        }

        setLoading(true);
        socket.emit("addPenaltyByAdmin", {
            reason: addReasone,
            penalty: penaltyAmount,
            id,
            adminId,
        });

        const handleAddPenaltyResponse = (res) => {
            setLoading(false);
            if (res?.status === false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error",
                });
            } else {
                Swal.fire({
                    title: res?.msg,
                    icon: "success",
                });
                handleClose();
                setPenaltyAmount("");
                setAddReasone("");

                // Refresh relevant histories
                socket.emit("userPenaltyHistory", { id, adminId, page, query, _limit });
                socket.emit("userTxnHistory", { id, adminId, page, query, _limit });
            }
            socket.off("setaddPenaltyByAdmin", handleAddPenaltyResponse);
        };
        socket.once("setaddPenaltyByAdmin", handleAddPenaltyResponse);
    };

    // -------------------- Add Bonus --------------------
    const addBonusUpdate = (e) => {
        e.preventDefault();
        if (!bonusAmount || !addReasoneB.trim()) {
            Swal.fire({
                title: "Please fill in all required fields",
                icon: "error",
            });
            return;
        }

        setLoading(true);
        socket.emit("addBonusByAdmin", {
            reason: addReasoneB,
            bonus: bonusAmount,
            id,
            adminId,
        });

        const handleAddBonusResponse = (res) => {
            setLoading(false);
            if (res?.status === false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error",
                });
            } else {
                Swal.fire({
                    title: res?.msg,
                    icon: "success",
                });
                handleCloseB();
                setBonusAmount("");
                setAddReasoneB("");
                socket.emit("userBonusHistory", { id, adminId, page, query, _limit });
            }
            socket.off("setaddBonusByAdmin", handleAddBonusResponse);
        };
        socket.once("setaddBonusByAdmin", handleAddBonusResponse);
    };

    // -------------------- Block / Unblock --------------------
    const handleShowBlock = (id) => {
        setShowBlock(true)
        setUserToBlockId(id);
    };

    const handleShowUnblocked = (id) => {
        setShowUnblocked(true)
        setUserToBlockId(id);
    };


    // =======User block API==========
    const userBlockApi = (id) => {
        let data = {

            id, adminId, userStatus: "unblock", reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") {
            Swal.fire({
                title: "Please Write Reason.... !!",
                icon: "error"
            });
        } else {
            socket.emit('blockAndUnblockUserByAdmin', data);

            socket.on("setblockAndUnblockUserByAdmin", (res) => {
                if (res?.status == false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {
                    // socket.emit("allUserList", { adminId, page, _limit, _q: query });
                    // setAllUsers([])
                    // setFilteredUsers([])
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });

                }
            });

            handleCloseBlock();
            setBlockReason("");
        }

    }

    // =======User Unblock API==========

    const userUnblock = (id) => {
        let data = {

            id, adminId, userStatus: "block", reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") {
            Swal.fire({
                title: "Please Write Reason.... !!",
                icon: "error"
            });
        } else {
            socket.emit('blockAndUnblockUserByAdmin', data);
            socket.on("setblockAndUnblockUserByAdmin", (res) => {
                if (res?.status == false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {

                    // socket.emit("allUserList", { adminId, page, _limit, _q: query });
                    // setAllUsers([])
                    // setFilteredUsers([])
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });
                }
            });

            handleCloseBlock();
            setBlockReason("");
            return () => {
                socket.off("setblockAndUnblockUserByAdmin");
            };
        }


    }
    useEffect(() => {
        return () => {
            socket.off("setblockAndUnblockUserByAdmin");
        };
    }, []);

    // -------------------- Withdraw Time Management --------------------
    const setUserWithdrawTime = () => {
        const payload = {
            id,
            withdrawTime: parseInt(withdrawTime, 10)
        };
        dispatch(withdrawTimeUserApi(payload)).then((res) => {
            if (res?.payload?.status) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success",
                });
            } else {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error",
                });
            }
        });
    };

    const handleAccountDelete = () => {
        dispatch(delteUserAccountDetailsApi(id)).then((res)=>{
            if(res?.payload?.status){
                setUserDetail(res?.payload?.data)
            }
        })
    }



    const handleToggleBankEdit = (value) => {
        const payload = {
            userId: userDetail._id,
            isBankEdit: value
        };
        dispatch(toggleBankEditApi(payload)).then((res) => {
            if (res?.payload?.status) {
                setUserDetail((prev) => ({ ...prev, isBankEdit: value }));

                Swal.fire({
                    title: res?.payload?.msg || "Permission updated",
                    icon: "success",
                });
            } else {
                Swal.fire({
                    title: res?.payload?.msg || "Something went wrong",
                    icon: "error",
                });
            }
        });
    };


    const updateUserCom = () => {
        const payload = {
            id: id,
            com1: com1,
            com2: com2,
            com3: com3,
            ref: refferal
        }

        dispatch(editUserComApi(payload)).then((res) => {

            if (res?.payload?.status) {
                console.log(res?.payload?.data);
                const data = res?.payload?.data
                setUserDetail((prev) => ({ ...prev, commissionRangeludo: data?.commissionRangeludo, commissionRange2: data?.commissionRange2, commissionRange3: data?.commissionRange3, referralCommission: data?.referralCommission }));
                Swal.fire({
                    title: res?.payload?.msg || "Success",
                    icon: "success",
                });
            } else {
                Swal.fire({
                    title: res?.payload?.msg || "Try after sometime",
                    icon: "error",
                });
            }
        })
    }

    const applyRefer = () => {
        setIsLoading(true)
        const payload = {
            id,
            phone: referPhone
        }
        dispatch(applyReferApi(payload)).then((res) => {
            setIsLoading(false)
            if (res?.payload?.status === false) {
                alert(res?.payload?.msg)
            } else {
                socket.emit("userDataById", { id, adminId })
            }
        })
    }
    const changeRefer = () => {
        setIsLoading(true)
        const payload = {
            id,
            refer_code: referral
        }
        dispatch(changeReferApi(payload)).then((res) => {
            setIsLoading(false)
            if (res?.payload?.status === false) {
                alert(res?.payload?.msg)
            } else {
                socket.emit("userDataById", { id, adminId })
            }
        })
    }

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">{userDetail?.Name} Details</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='row'>
                            <div className='col-12'>
                                <div className='game_details_main_card'>
                                    <div className='row'>
                                        {/* ---------- First Column ---------- */}
                                        <div className='col-xl-4 col-lg-6 col-md-12 col-sm-12'>

                                            {/* User Personal Details */}
                                            {isLoading ? (
                                                <div className='loader_div'>
                                                    <iframe
                                                        src="https://lottie.host/embed/1165483a-be4b-4c66-810e-a7adc3ff05d6/AvLgil9bjH.json"
                                                    />
                                                </div>
                                            ) : (
                                                <div className='players_details_card'>
                                                    <h3>User Personal Details</h3>
                                                    <div className='user_details'>
                                                        <table>
                                                            <tbody>
                                                                <tr>
                                                                    <td>User Name</td>
                                                                    <td>
                                                                        {userDetail?.Name}
                                                                        &nbsp;
                                                                        {userDetail?.verified === 'verified'
                                                                            ? <RiVerifiedBadgeFill className='text-success' />
                                                                            : <GoUnverified className='text-danger' />}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Phone No</td>
                                                                    <td>
                                                                        {permissions?.userMobile
                                                                            ? userDetail?.Phone
                                                                            : maskPhoneNumber(userDetail?.Phone)
                                                                        }
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Email</td>
                                                                    <td style={{ wordBreak: "break-word" }}>
                                                                        {userDetail?.Email}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Account Created at</td>
                                                                    <td>
                                                                        {dayjs(userDetail?.createdAt).format(
                                                                            'hh:mm a, MMM DD, YYYY'
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Account Updated at</td>
                                                                    <td>
                                                                        {dayjs(userDetail?.updatedAt).format(
                                                                            'hh:mm a, MMM DD, YYYY'
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>User Status</td>
                                                                    <td>
                                                                        <div
                                                                            className={
                                                                                userDetail?.userStatus === "block"
                                                                                    ? "bg_red bg_red_light user_status"
                                                                                    : "bg_blue bg_blue_light user_status"
                                                                            }
                                                                        >
                                                                            {userDetail?.userStatus}
                                                                        </div>
                                                                        {userDetail?.lastmsg && (
                                                                            <div className='text-capitalize'>
                                                                                Reason:- {userDetail?.lastmsg}
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                                {userDetail?.action_by && (
                                                                    <tr>
                                                                        <td>Action By</td>
                                                                        <td>
                                                                            <span className='text-capitalize'>
                                                                                {userDetail?.action_by?.Name}
                                                                                &nbsp;({userDetail?.action_by?.user_type})
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Balance Details */}
                                            {isLoading ? (
                                                <div className='loader_div'>
                                                    <iframe
                                                        src="https://lottie.host/embed/1165483a-be4b-4c66-810e-a7adc3ff05d6/AvLgil9bjH.json"
                                                    />
                                                </div>
                                            ) : (
                                                <div className='players_details_card'>
                                                    <h3>Balance Details</h3>
                                                    <div className='user_details'>
                                                        <table>
                                                            <tbody>
                                                                <tr>
                                                                    <td>Wallet Amount</td>
                                                                    <td>
                                                                        ₹ {(userDetail?.Wallet_balance)?.toFixed(2)}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Withdrawal Amount</td>
                                                                    <td>₹ {userDetail?.withdrawAmount}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Withdrawal Hold Amount</td>
                                                                    <td>₹ {userDetail?.withdraw_holdbalance}</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}


                                            {/* --- Admin-Set Withdraw Time Card --- */}
                                            <div className='players_details_card'>
                                                <h3>Update Withdraw Time</h3>
                                                <div className='user_details'>
                                                    <div className='form-group mb-3'>
                                                        <label>Withdraw Time (in minutes)</label>
                                                        <input
                                                            type="number"
                                                            className='form-control'
                                                            value={withdrawTime}
                                                            onChange={(e) => setWithdrawTime(e.target.value)}
                                                        />
                                                    </div>
                                                    <button
                                                        className='bg_blue bg_blue_light m-2'
                                                        onClick={setUserWithdrawTime}
                                                    >
                                                        Update Time
                                                    </button>
                                                </div>
                                            </div>

                                            {/* --- Display real-time countdown for user --- */}
                                            <div className='players_details_card mt-2'>
                                                <h3>Time Until Next Withdrawal</h3>
                                                <div className='user_details'>
                                                    {remainingMinutes === 0
                                                        ? <div>Now</div>
                                                        : <div>{remainingMinutes} minute{remainingMinutes > 1 ? 's' : ''}</div>
                                                    }
                                                </div>
                                            </div>
                                        </div>

                                        {/* ---------- Second Column ---------- */}
                                        <div className='col-xl-4 col-lg-6 col-md-12 col-sm-12'>
                                            {isLoading ? (
                                                <div className='loader_div'>
                                                    <iframe
                                                        src="https://lottie.host/embed/1165483a-be4b-4c66-810e-a7adc3ff05d6/AvLgil9bjH.json"
                                                    />
                                                </div>
                                            ) : (
                                                <div className='players_details_card'>
                                                    <h3>Wallet Details</h3>
                                                    <div className='user_details'>
                                                        <table>
                                                            <tbody>
                                                                <tr>
                                                                    <td>Total Deposit</td>
                                                                    <td>₹ {userDetail?.totalDeposit}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Total Withdrawal</td>
                                                                    <td>₹ {userDetail?.totalWithdrawl}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Total Bounus</td>
                                                                    <td>₹ {userDetail?.totalBonus}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Total Palanty</td>
                                                                    <td>₹ {userDetail?.totalPenalty}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Hold Balance</td>
                                                                    <td>₹ {userDetail?.hold_balance}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Won Amount</td>
                                                                    <td>₹ {userDetail?.wonAmount}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Lose Amount</td>
                                                                    <td>₹ {userDetail?.loseAmount}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>MissMatch Wallet Balance</td>
                                                                    <td>
                                                                        ₹{" "}
                                                                        {userDetail?.Wallet_balance -
                                                                            (
                                                                                (userDetail?.wonAmount - userDetail?.loseAmount) +
                                                                                userDetail?.totalDeposit +
                                                                                userDetail?.referral_earning +
                                                                                userDetail?.totalBonus
                                                                            ) +
                                                                            (
                                                                                userDetail?.totalWithdrawl +
                                                                                userDetail?.referral_wallet +
                                                                                userDetail?.withdraw_holdbalance +
                                                                                userDetail?.hold_balance +
                                                                                userDetail?.totalPenalty
                                                                            )
                                                                        }
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Add Penalty</td>
                                                                    <td>
                                                                        <button
                                                                            disabled={!permissions?.addPenalty}
                                                                            className="bg_blue bg_blue_light m-2"
                                                                            onClick={handleShow}
                                                                        >
                                                                            Add Penalty
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Add Bonus</td>
                                                                    <td>
                                                                        <button
                                                                            disabled={!permissions?.addBonus}
                                                                            className="bg_blue bg_blue_light m-2"
                                                                            onClick={handleShowB}
                                                                        >
                                                                            Add Bonus
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>User Blocked</td>

                                                                    <td>
                                                                        {/* <button
                                                                            className="bg_blue bg_blue_light m-2"
                                                                            onClick={handleShowBlock}
                                                                        >
                                                                            {userDetail?.userStatus === "block" ? "block" : "unblock"}
                                                                        </button> */}

                                                                        {userDetail?.userStatus === "block" ?
                                                                            <button className=" bg_red" onClick={() => handleShowBlock(userDetail?._id)}>
                                                                                Unblock
                                                                            </button>
                                                                            :
                                                                            <button className="bg_blue" onClick={() => handleShowUnblocked(userDetail?._id)}>
                                                                                Block
                                                                            </button>
                                                                        }
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* ---------- Third Column ---------- */}
                                        <div className='col-xl-4 col-lg-6 col-md-12 col-sm-12'>
                                            {isLoading ? (
                                                <div className='loader_div'>
                                                    <iframe
                                                        src="https://lottie.host/embed/1165483a-be4b-4c66-810e-a7adc3ff05d6/AvLgil9bjH.json"
                                                    />
                                                </div>
                                            ) : (
                                                <div className='players_details_card'>
                                                    <h3>Referral Detail</h3>
                                                    <div className='user_details'>
                                                        <table>
                                                            <tbody>
                                                                <tr>
                                                                    <td>Referral Amount</td>
                                                                    <td>₹ {userDetail?.referral_wallet}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Referral Count</td>
                                                                    <td>
                                                                        {userDetail?.referral_user?.length
                                                                            ? userDetail?.referral_user?.length
                                                                            : "0"}
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Referral Earning</td>
                                                                    <td>₹ {userDetail?.referral_earning}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Referral Code</td>
                                                                    <td>{userDetail?.referral_code}</td>
                                                                </tr>
                                                                {userProfileData?.user_type === "Admin" && <tr>
  <td>Referral By</td>

  <td>
  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
    
    <input
      type="number"
      placeholder="Enter Refer Code"
      value={referral}
      style={{
        padding: "4px 6px",
        border: "1px solid #ccc",
        borderRadius: "4px",
        width: "140px"
      }}
      onChange={(e) => onReferralChange(e.target.value)}
    />

    <button
      onClick={changeRefer}
      disabled={isLoading}
      style={{
        background: "#007bff",
        color: "#fff",
        border: "none",
        padding: "4px 10px",
        borderRadius: "4px"
      }}
    >
      {isLoading ? "Wait" : "Submit"}
    </button>

  </div>
</td>
</tr>}
                                                                <tr>                                                             {/* Collapsible Content */}
                                                                    <td
                                                                        style={{ cursor: "pointer", fontWeight: "bold" }}
                                                                        onClick={() => setShowRefers(!showRefers)}
                                                                    >
                                                                        Total Refers ({userDetail?.referral_user?.length || 0})
                                                                        <span style={{ marginLeft: 8 }}>
                                                                            {showRefers ? "▲" : "▼"}
                                                                        </span>
                                                                    </td>
                                                                </tr>

                                                                {/* Collapsible Content */}
                                                                {showRefers &&
                                                                    userDetail?.referral_user?.map((item, index) => (
                                                                        <tr key={index}>
                                                                            <td style={{ paddingLeft: "20px" }}>
                                                                                <Link
                                                                                    to={`/user-details/${item.id}`}

                                                                                >
                                                                                    
                                                                                    📞 {permissions?.userMobile
                                                                            ? item?.Phone
                                                                            : maskPhoneNumber(item?.Phone)
                                                                        } | 🔗 {item?.referral_code}
                                                                                </Link>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                {userProfileData?.user_type === "Admin" && <tr className="apply-refer-row">
                                                                    <td className="label-cell">Apply Refer</td>

                                                                    <td className="input-cell">
                                                                        <input
                                                                            type="number"
                                                                            placeholder="Enter Refer Code"
                                                                            className="refer-input"
                                                                            onChange={(e) => onReferPhoneChnage(e.target.value)}
                                                                        />
                                                                    </td>

                                                                    <td className="button-cell">
                                                                        <Button disabled={isLoading} className="apply-btn" onClick={applyRefer}>{isLoading ? "Wait" : "Apply"}</Button>
                                                                    </td>
                                                                </tr>}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}




                                        </div>
                                        {/* commision column */}

                                        <div className='col-xl-4 col-lg-6 col-md-12 col-sm-12'>
                                            {isLoading ? (
                                                <div className='loader_div'>
                                                    <iframe
                                                        src="https://lottie.host/embed/1165483a-be4b-4c66-810e-a7adc3ff05d6/AvLgil9bjH.json"
                                                    />
                                                </div>
                                            ) : (
                                                <>
                                                    {
                                                        permissions?.editCommission && <div className='players_details_card'>
                                                            <h3>Commission Detail</h3>
                                                            <div className='user_details'>
                                                                <table>
                                                                    <tbody>
                                                                        <tr>
                                                                            <td>Commission (%)</td>
                                                                            <div className='form-group mb-3'>
                                                                                <input
                                                                                    type="number"
                                                                                    className='form-control'
                                                                                    value={com1}
                                                                                    onChange={(e) => setCom1(e.target.value)}
                                                                                />
                                                                            </div>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>50 to 250 Commission (%)</td>
                                                                            <div className='form-group mb-3'>
                                                                                <input
                                                                                    type="number"
                                                                                    className='form-control'
                                                                                    value={com2}
                                                                                    onChange={(e) => setCom2(e.target.value)}
                                                                                />
                                                                            </div>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>Above 250 to 500 Commission (Rupee)</td>
                                                                            <div className='form-group mb-3'>
                                                                                <input
                                                                                    type="number"
                                                                                    className='form-control'
                                                                                    value={com3}
                                                                                    onChange={(e) => setCom3(e.target.value)}
                                                                                />
                                                                            </div>
                                                                        </tr>
                                                                        <tr>
                                                                            <td>Referral Commission</td>
                                                                            <div className='form-group mb-3'>
                                                                                <input
                                                                                    type="number"
                                                                                    className='form-control'
                                                                                    value={refferal}
                                                                                    onChange={(e) => setRefferal(e.target.value)}
                                                                                />
                                                                            </div>
                                                                        </tr>
                                                                        <div style={{ display: "flex", justifyContent: "end", marginTop: "10" }}>
                                                                            <button style={{ color: "white", backgroundColor: "red", padding: "4px 8px", borderRadius: "4px" }} onClick={updateUserCom}>Submit</button>
                                                                        </div>
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        </div>
                                                    }
                                                </>

                                            )}

                                            {permissions?.bankDetails && (
                                                <div className='players_details_card'>
                                                    <h3>Bank Details</h3>
                                                    <div className='user_details'>
                                                        <table>
                                                            <tbody>
                                                                <tr>
                                                                    <td>Accout Holder Name</td>
                                                                    <td>{userDetail?.holder_name}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>IFSC Code</td>
                                                                    <td>{userDetail?.ifsc_code}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Account Number</td>
                                                                    <td>{userDetail?.account_number}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>UPI ID</td>
                                                                    <td>{userDetail?.upi_id}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>MissMatch</td>
                                                                    <td>0</td>
                                                                </tr>
                                                                <tr>
                                                                    <td>Hold</td>
                                                                    <td>
                                                                        <Link to="#">{userDetail?.hold_balance}</Link>
                                                                    </td>
                                                                </tr>
                                                                <tr>
                                                                    <td>KYC Status</td>
                                                                    <td>
                                                                        <span
                                                                            className={
                                                                                userDetail?.verified === 'verified'
                                                                                    ? 'bg_blue'
                                                                                    : 'bg_red'
                                                                            }
                                                                        >
                                                                            {userDetail?.verified}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                                <tr>
  <td>Bank Edit Permission</td>
  <td>
    <div className="form-check form-switch">
      <input
        className="form-check-input"
        type="checkbox"
        id="isBankEdit"
        checked={userDetail?.isBankEdit}
        onChange={(e) => handleToggleBankEdit(e.target.checked)}
      />
    </div>
  </td>
</tr>

<tr>
  <td>Delete Bank Details</td>
  <td>
      <Button variant="danger" onClick={handleAccountDelete}>
                        Delete
                    </Button>
  </td>
</tr>

                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* --------------- User History Details --------------- */}
                        <div className='row mt-3'>
                            <div className='col-lg-12 col-md-12 col-sm-12'>
                                <div className='game_palyer_details_card' style={{ backgroundImage: "none" }}>
                                    <h1>User History Details</h1>
                                    <div className='user_history_details_main_tabs'>
                                        <ul className="nav nav-tabs" id="myTab" role="tablist">
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link active"
                                                    id="allhistory-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#allhistory"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="allhistory"
                                                    aria-selected="false"
                                                >
                                                    All History
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="gamehistory-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#gamehistory"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="gamehistory"
                                                    aria-selected="true"
                                                >
                                                    Game History
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="deposithistory-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#deposithistory"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="deposithistory"
                                                    aria-selected="false"
                                                >
                                                    Deposit History
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="deposithistoryManual-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#deposithistoryManual"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="deposithistoryManual"
                                                    aria-selected="false"
                                                >
                                                    Deposit History Manual
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="deposithistoryManual-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#withdrawalhistoryManual"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="withdrawalhistoryManual"
                                                    aria-selected="false"
                                                >
                                                    Withdrawal History Manual
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="referalhistory-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#referalhistory"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="referalhistory"
                                                    aria-selected="false"
                                                >
                                                    Referral History
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="kyc-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#kyc"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="kyc"
                                                    aria-selected="false"
                                                >
                                                    KYC Details
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
                                                <button
                                                    className="nav-link"
                                                    id="bonushistory-tab"
                                                    data-bs-toggle="tab"
                                                    data-bs-target="#bonushistory"
                                                    type="button"
                                                    role="tab"
                                                    aria-controls="bonushistory"
                                                    aria-selected="false"
                                                >
                                                    Bounus history
                                                </button>
                                            </li>
                                            <li className="nav-item" role="presentation">
  <button
    className="nav-link"
    id="penaltyhistory-tab"
    data-bs-toggle="tab"
    data-bs-target="#penaltyhistory"
    type="button"
    role="tab"
    aria-controls="penaltyhistory"
    aria-selected="false"
  >
    Penalty History
  </button>
</li>
                                        </ul>
                                        <div className="tab-content" id="myTabContent">
                                            <div
                                                className="tab-pane fade show active"
                                                id="allhistory"
                                                role="tabpanel"
                                                aria-labelledby="allhistory-tab"
                                            >
                                                <AllHistory
                                                    socket={socket}
                                                    size={size}
                                                    permissions={permissions}
                                                />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="gamehistory"
                                                role="tabpanel"
                                                aria-labelledby="gamehistory-tab"
                                            >
                                                <GameHistory />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="deposithistory"
                                                role="tabpanel"
                                                aria-labelledby="deposithistory-tab"
                                            >
                                                <DepositHistory />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="deposithistoryManual"
                                                role="tabpanel"
                                                aria-labelledby="deposithistoryManual-tab"
                                            >
                                                <DespositManualHisCom socket={socket} size={size} />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="withdrawalhistoryManual"
                                                role="tabpanel"
                                                aria-labelledby="withdrawalhistoryManual-tab"
                                            >
                                                <WithdrawalManualHisComponenet socket={socket} size={size} />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="withdrawalhistory"
                                                role="tabpanel"
                                                aria-labelledby="withdrawalhistory-tab"
                                            >
                                                <WithdrawalHistory />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="referalhistory"
                                                role="tabpanel"
                                                aria-labelledby="referalhistory-tab"
                                            >
                                                <ReferralHistory />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="kyc"
                                                role="tabpanel"
                                                aria-labelledby="kyc-tab"
                                            >
                                                <KYCHistory />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="bonushistory"
                                                role="tabpanel"
                                                aria-labelledby="bonushistory-tab"
                                            >
                                                <UserBonusHistoryComponent
                                                    socket={socket}
                                                    size={size}
                                                    permissions={permissions}
                                                />
                                            </div>
                                            <div
  className="tab-pane fade"
  id="penaltyhistory"
  role="tabpanel"
  aria-labelledby="penaltyhistory-tab"
>
  <UserPenaltyHistoryComponent
    socket={socket}
    size={size}
    permissions={permissions}
  />
</div>
                                            <div
                                                className="tab-pane fade"
                                                id="useranalytics"
                                                role="tabpanel"
                                                aria-labelledby="useranalytics-tab"
                                            >
                                                <UserTranferHistory socket={socket} size={size} />
                                            </div>
                                            <div
                                                className="tab-pane fade"
                                                id="Wallet"
                                                role="tabpanel"
                                                aria-labelledby="Wallet-tab"
                                            >
                                                <UserWalletToWallet socket={socket} size={size} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* -------------------- MODALS -------------------- */}

            {/* Add Penalty Modal */}
            <Modal
                show={show}
                onHide={handleClose}
                aria-labelledby="contained-modal-title-vcenter"
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>Penalty Reason</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form>
                        <div className="form-group mb-3">
                            <label className="form-label">Enter Penalty Amount</label>
                            <input
                                type="number"
                                className="form-control"
                                onChange={(e) => setPenaltyAmount(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Enter Penalty Reason</label>
                            <textarea
                                className="form-control"
                                onChange={(e) => setAddReasone(e.target.value)}
                                cols="6"
                            />
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button
                        variant="primary"
                        type="submit"
                        disabled={loading}
                        onClick={addPenaltyUpdate}
                    >
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Add Bonus Modal */}
            <Modal
                show={showB}
                onHide={handleCloseB}
                aria-labelledby="contained-modal-title-vcenter"
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>Add Bonus</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form>
                        <div className="form-group mb-3">
                            <label className="form-label">Enter Bonus Amount</label>
                            <input
                                type="number"
                                className="form-control"
                                onChange={(e) => setBonusAmount(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Enter Bonus Reason</label>
                            <textarea
                                className="form-control"
                                required
                                onChange={(e) => setAddReasoneB(e.target.value)}
                                cols="6"
                            />
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseB}>
                        Close
                    </Button>
                    {isLoading ? (
                        <div className="bg-blue">Loading...</div>
                    ) : (
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={loading}
                            onClick={addBonusUpdate}
                        >
                            Submit
                        </Button>
                    )}
                </Modal.Footer>
            </Modal>

            {/* user blocked modal */}
            <Modal show={showBlock} onHide={handleCloseBlock}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to unblock the user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3" required
                            className="form-control"
                            value={blockReason}
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseBlock}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userBlockApi(userToBlockId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>


            {/* user unblocked modal */}
            <Modal show={showUnblocked} onHide={handleCloseBlock}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to block the user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3"
                            className="form-control"
                            value={blockReason}
                            required
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseBlock}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userUnblock(userToBlockId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>

        </>
    )
}

export default UserDetailComponent
