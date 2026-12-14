import React, { useEffect, useState } from 'react'
import { CiBank } from "react-icons/ci";
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGateWaySetting } from '../../components/commonApis/commonApi';
import { updateProfile } from '../profile/profileAPI';
import { fetchRazWithdrawReq } from './walletApi';
import { toast } from 'react-hot-toast';

const WithdrawalOptionsComponent = ({ socket, liveUsers }) => {
    const navigate = useNavigate()
    const userId = localStorage.getItem('userId');
    const walletState = useSelector(state => state.walletSlice);
    const [userProfileData, setuserProfileData] = useState();
    const [gateWaySettingList, setGateWaySettingList] = useState();
    const [settingList, setSettingList] = useState();



    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(fetchGateWaySetting());
    }, [])


    useEffect(() => {
        socket.emit('getUserProfile', userId);
        socket.emit('gateWaySettingList', null)
        socket.emit('settingList', null)

    }, [userId, liveUsers])
    useEffect(() => {
        socket.on('setUserProfile', (data) => {
            setuserProfileData(data.data);
        })
        socket.on('setGateWaySettingList', (data) => {
            setGateWaySettingList(data.data);
        })
        socket.on('setSettingList', (data) => {
            setSettingList(data?.data[0]);
        })
    }, [userId, socket])
    const [banktrfVisible, setBanktrfVisible] = useState(true);
    const [showBnkTrfEditButton, setShowBnkTrfEditButton] = useState(false);
    const [type, setType] = useState(null);
    const [accHolder, setAccHolder] = useState("");
    const [accNumber, setAccNumber] = useState("");
    const [upiNumber, setUpiNumber] = useState("");
    const [settingData, setSettngData] = useState();

    const [accNumConfirm, setAccNumConfirm] = useState("");
    const [upiNumConfirm, setUpiNumConfirm] = useState("");

    const [ifsc, setIfsc] = useState("");
    const [coinValue, setCoinValue] = useState("");
    const [emergency, setEmergency] = useState(false)
    const toggleVisibility = (type) => {
        setBanktrfVisible(!banktrfVisible);
        setType(type)
        setShowBnkTrfEditButton(!banktrfVisible);
        setAccHolder(userProfileData?.holder_name);
        setAccNumber(userProfileData?.account_number);
        setAccNumConfirm(accNumConfirm);
        setIfsc(userProfileData?.ifsc_code);
        setUpiNumber(userProfileData?.upi_id)
    };

    const showOldDiv = () => {
        setBanktrfVisible(true);
        setType(null)
        setShowBnkTrfEditButton(false);
    };


    const handleAccHolderChange = (e) => {
        setAccHolder(e.target.value);
    }

    const handleNumberChange = (e) => {
        setAccNumber(e.target.value);
    }
    const handleUpiChange = (e) => {
        setUpiNumber(e.target.value);
    }

    const handleNumConfirmChange = (e) => {
        setAccNumConfirm(e.target.value);
    }
    const handleUpiNumConfirmChange = (e) => {
        setUpiNumConfirm(e.target.value);
    }

    const handleIfscChange = (e) => {
        setIfsc(e.target.value);
    }

    const handleCoinChange = (e) => {
        setCoinValue(e.target.value);
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        if (type === 'banktransfer' && (!accHolder || !accNumber || !accNumConfirm || !ifsc || !coinValue)) {
            toast.error('All Fileds Are Required')
        } else if (type === 'upitransfer' && (!coinValue || !upiNumber)) {
            toast.error('All Fileds Are Required')
        } else if (type === 'upitransfer' && upiNumber !== upiNumConfirm) {
            toast.error("UPI ID and Confirm UPI ID do not match");
        } else if (type === 'banktransfer' && accNumber !== accNumConfirm) {
            toast.error("Acc Number  and Confirm Account Number do not match");
        }
        // else if (coinValue < settingList?.withdrawalLimitMin || coinValue > settingList?.withdrawalLimitMax) {
        //     toast.error(`mix amount ${settingList?.withdrawalLimitMin},max amount ${settingList?.withdrawalLimitMax}`)
        // }
        else {
            let payload1Profile = {
                type,
                upi_id: upiNumber,
                bankDetails: true,
                isManualWithdraw: true
            }
            let payload2Profile = {
                holder_name: accHolder,
                type,
                account_number: accNumber,
                ifsc_code: ifsc,
                upi_id: upiNumber,
                bankDetails: true,
                isManualWithdraw: true
            }
            const payload = type === 'upitransfer' ? payload1Profile : payload2Profile;
            let payload1 = {
                amount: coinValue, method: type, payment_gatway: "MYPAY", emergencyWithdraw: emergency ? false : false
            }
            console.log(payload, 'payload');
            dispatch(updateProfile(payload)).then((res) => {
                if (res?.payload?.status) {
                    dispatch(fetchRazWithdrawReq(payload1)).then((res) => {
                        if (res.payload.status) {
                            toast.success(res?.payload?.msg);
                            navigate('/wallet')
                        } else {
                            toast.error(res?.payload?.msg)
                            navigate('/wallet')
                        }
                    })
                } else {
                    toast.error(res?.payload?.msg)
                }
            })
        }

    }
    useEffect(() => {
        socket.on('setSettingList', (res) => {
            if (res?.data[0]) {
                setSettngData(res?.data[0]);

            }
        });
    }, [socket]);

    return (
        <>
            <div className='landing_page_main other_page_main'>
                {/* <div className='pages_back_btn_div'>
                    <Link to={-1}><MdOutlineKeyboardBackspace /></Link>
                </div> */}

                {userProfileData?.verified === "verified" ? (
                    <>
                        {gateWaySettingList?.payWizePayoutActive &&
                            <div className='page_heading_div' style={{ display: banktrfVisible ? 'block' : 'none' }}>
                                <h2 className='mb-3'>Choose Withdrawal Option</h2>
                            </div>}
                        {settingList?.isBankWithdrawal && <div className='Withdrawal_Option_main_box'>
                            <div className='support_main_box ' style={{ display: banktrfVisible ? 'block' : 'none' }} onClick={() => toggleVisibility('banktransfer')}>
                                <div className='wallet_box_main ' >
                                    <div className='wallet_box_main_inner'>
                                        <div className='wallet_box_sub_inner'>
                                            <div className='user_other_details_img_box bg_one'>
                                                <CiBank className='icons' />
                                            </div>
                                            <div className='user_other_details_box'>
                                                <h4>Bank Transfer</h4>
                                            </div>
                                        </div>
                                    </div>
                                    <ul>
                                        <li>Minimum withdrawal {settingList?.withdrawalLimitMin}.</li>
                                        <li>Instant withdrawal within 30sec.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>}
                        {settingList?.isUpiWithdrawal && <div className='Withdrawal_Option_main_box'>
                            <div className='support_main_box ' style={{ display: banktrfVisible ? 'block' : 'none' }} onClick={() => toggleVisibility('upitransfer')}>
                                <div className='wallet_box_main ' >
                                    <div className='wallet_box_main_inner'>
                                        <div className='wallet_box_sub_inner'>
                                            <div className='user_other_details_img_box bg_one'>
                                                <CiBank className='icons' />
                                            </div>
                                            <div className='user_other_details_box'>
                                                <h4>UPI Transfer</h4>
                                            </div>
                                        </div>
                                    </div>
                                    <ul>
                                        <li>Minimum withdrawal {settingList?.withdrawalLimitMin}.</li>
                                        <li>Instant withdrawal within 30sec.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>}

                        {settingData?.withdrawMsg && <div className='site_message_main'>
                            <p>{settingData?.withdrawMsg ?? settingData?.withdrawMsg}</p>
                        </div>}

                    </>
                ) : userProfileData?.verified === "pending" ? (
                    <div className='comp_kyc_div pending_kyc_div'>
                        Your KYC is pending Please wait...
                    </div>
                ) : (
                    <Link to="/kyc" className='comp_kyc_div'>
                        Complete your KYC Before Withdrawal
                    </Link>
                )}

                {/* Bank Transfer Details */}
                {!banktrfVisible && gateWaySettingList?.payWizePayoutActive && (
                    <>
                        {!showBnkTrfEditButton && (
                            <button onClick={showOldDiv} className='choose_another_option'> Choose another Option</button>
                        )}
                        {/*  */}
                        {settingList?.isBankWithdrawal && type === 'banktransfer' && <div className='Bank_transfer_details_main_div'>
                            <h3>Enter your details carefully</h3>
                            <form>
                                <div className="form-group">
                                    <label>Account holder name </label>
                                    <input type="text" className="form-control common_input_box" placeholder="Account holder name " value={accHolder} onChange={handleAccHolderChange} />
                                </div>
                                <div className="form-group">
                                    <label>Account number  </label>
                                    <input type="text" className="form-control common_input_box" placeholder="Account number  " value={accNumber} onChange={handleNumberChange} />
                                </div>
                                <div className="form-group">
                                    <label>Confirm account number  </label>
                                    <input type="text" className="form-control common_input_box" placeholder="Confirm account number  " value={accNumConfirm} onChange={handleNumConfirmChange} />
                                </div>
                                <div className="form-group">
                                    <label>IFSC code </label>
                                    <input type="text" className="form-control common_input_box" placeholder="IFSC code " value={ifsc} onChange={handleIfscChange} />
                                </div>
                                <div className="form-group">
                                    <label>Coin </label>
                                    <input type="string" className="form-control common_input_box" placeholder="Coin " value={coinValue} onChange={handleCoinChange} />
                                </div>

                                <div className='withdrawal_button_div'>
                                    <button disabled={walletState?.withdrawLoading} onClick={(e) => handleSubmit(e)}>{(walletState?.withdrawLoading) ? "WAIT" : "WITHDRAW"}</button>
                                </div>
                            </form>
                        </div>}
                        {type == 'upitransfer' && settingList?.isUpiWithdrawal && <div className='Bank_transfer_details_main_div'>
                            <h3>Enter your details carefully</h3>
                            <form>
                                {/* <div className="form-group">
                                    <label>Account holder name </label>
                                    <input type="text" className="form-control common_input_box" placeholder="Account holder name " value={accHolder} onChange={handleAccHolderChange} />
                                </div> */}
                                <div className="form-group">
                                    <label>Upi ID  </label>
                                    <input type="text" className="form-control common_input_box" placeholder="upi number  " value={upiNumber} onChange={handleUpiChange} />
                                </div>
                                <div className="form-group">
                                    <label>Confirm Upi ID  </label>
                                    <input type="text" className="form-control common_input_box" placeholder="Confirm upi number  " value={upiNumConfirm} onChange={handleUpiNumConfirmChange} />
                                </div>
                                <div className="form-group">
                                    <label>Coin </label>
                                    <input type="number" className="form-control common_input_box" placeholder="Coin " value={coinValue} onChange={handleCoinChange} />
                                </div>
                                {/* <div className="form-group">
                                    <label>Withdraw Type</label>
                                    <select className="form-control common_input_box" value={emergency} onChange={(e)=>setEmergency(e.target.value)} >
                                        <option value="">Select Widthdraw Type</option>
                                        <option value="emergency" >Emergency</option>
                                    </select>
                                </div> */}

                                <div className='withdrawal_button_div'>
                                    <button disabled={walletState?.withdrawLoading} onClick={(e) => handleSubmit(e)}>{(walletState?.withdrawLoading) ? "WAIT" : "WITHDRAW"}</button>
                                </div>
                            </form>
                        </div>}
                    </>
                )}
            </div>
        </>
    )
}

export default WithdrawalOptionsComponent
