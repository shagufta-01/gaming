import React, { useState, useEffect } from "react";
import { MdOutlineKeyboardBackspace, MdAdd } from "react-icons/md";
import { CiBank } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import CustomPopup from "../../components/CustomPopup";
import Cookies from "js-cookie";
import { useSelector } from "react-redux";
import { safeParseCookie } from "../../utils/helperFunction";

const WalletComponent = ({ socket, liveUsers }) => {
  const userId = localStorage.getItem("udata");
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent
  );
  const settingData = websiteSetting?.data || websiteSetting;
  const [userProfileData, setuserProfileData] = useState(null);
  // const [settingData, setSettngData] = useState(null);
  const [profileCoockies, setprofileCoockies] = useState(null);
  const [transferCash, setTrasferCash] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  useEffect(() => {
    socket.emit("getUserProfile", userId);
  }, [userId, liveUsers]);
  //get user profile data socket ======================
  useEffect(() => {
    socket.on("setUserProfile", (data) => {
      setuserProfileData(data.data);
    });
  }, [userId, socket]);
  useEffect(() => {
    const res = safeParseCookie("user");
    setprofileCoockies(res);
  }, [userProfileData]);
  // useEffect(() => {
  //   socket.emit("settingList", null);
  // }, [userId, liveUsers]);
  // useEffect(() => {
  //   socket.on("setSettingList", (res) => {
  //     setSettngData(res?.data[0]);
  //   });
  // }, [socket, userId, settingData]);
  // setSelfTransferAmount

  const handleTransfer = () => {
    if (transferCash && transferCash !== 0) {
      let body = {
        amount: parseFloat(transferCash),
        id: userId,
      };
      socket.emit("selfTransferAmount", body);
    } else {
      setErrorState("Invalid Amount");
      setShowPopup(true);
      setSuccessState(false);
      setTrasferCash("");
    }
  };
  useEffect(() => {
    socket.on("setSelfTransferAmount", (res) => {
      console.log(res);
      if (res.status === false) {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(false);
        setTrasferCash("");
      } else {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(true);
        setTrasferCash("");
      }
    });
  }, [socket]);
  return (
    <>
      <div className="landing_page_main other_page_main">
        {/* <div className='pages_back_btn_div' onClick={()=>navigate(-1)}>
                    <Link to="#"><MdOutlineKeyboardBackspace /></Link>
                </div> */}
        <div className="page_heading_div">
          <h2 className="mb-3">Balance</h2>
        </div>

        <div className="support_main_box wallet_page_box">
          <div className="wallet_box_main ">
            <div className="wallet_box_main_inner">
              <div className="wallet_box_sub_inner">
                {/* <div className="user_other_details_img_box bg_one">
                  <img src="images/deposit-case.png" className="img-fluid" />
                </div> */}
                <div className="user_other_details_box">
                  <h4>Deposit Coin</h4>
                  {/* <h5>{(profileCoockies?.Wallet_balance ?? userProfileData?.Wallet_balance) - (profileCoockies?.withdrawAmount ?? userProfileData?.withdrawAmount)}</h5> */}
                  <h5>
                    {(
                      (profileCoockies?.Wallet_balance ??
                        userProfileData?.Wallet_balance) -
                      (profileCoockies?.withdrawAmount ??
                        userProfileData?.withdrawAmount)
                    )?.toFixed(2)}
                  </h5>
                </div>
              </div>
              {settingData?.isDeposit ? (
                <div className="wallet_page_btns">
                  <Link to="/add-case">
                    Add Cash <MdAdd className="icons" />
                  </Link>
                </div>
              ) : (
                <div className="wallet_page_btns">
                  <Link to="#">
                    unavailable <MdAdd className="icons" />
                  </Link>
                </div>
              )}
            </div>
            <p>
              Can be used to play Tournaments & Battles. Cannot be withdrawn to
              Paytm or Bank.
            </p>
          </div>
        </div>
        <div className="support_main_box wallet_page_box">
          <div className="wallet_box_main ">
            <div className="wallet_box_main_inner">
              <div className="wallet_box_sub_inner">
                {/* <div className="user_other_details_img_box bg_two">
                  <img src="images/winning-cash.png" className="img-fluid" />
                </div> */}
                <div className="user_other_details_box">
                  <h4>Winning Coin</h4>
                  {/* <h5>{profileCoockies?.withdrawAmount ?? userProfileData?.withdrawAmount}</h5> */}
                  <h5>
                    {(
                      profileCoockies?.withdrawAmount ??
                      userProfileData?.withdrawAmount
                    )?.toFixed(2)}
                  </h5>
                </div>
              </div>
              {/* {settingData?.isKyc &&
              settingData?.isWithdrawal &&
              userProfileData?.verified === "verified" ? (
                <div className="wallet_page_btns">
                  <Link to="/withdraw-options">
                    withdraw <CiBank className="icons" />
                  </Link>
                </div>
              ) : (
                settingData?.isKyc && (
                  <div className="wallet_page_btns">
                    <Link
                      to={
                        (userProfileData && userProfileData?.verified) !==
                        "verified"
                          ? "/profile"
                          : "#"
                      }
                    >
                      {userProfileData?.verified !== "verified"
                        ? "complete KYC"
                        : "unavailable"}{" "}
                    </Link>
                  </div>
                )
              )}
              {settingData?.isKyc === false && settingData?.isWithdrawal && (
                <div className="wallet_page_btns">
                  <Link to="/withdraw-options">
                    withdraw <CiBank className="icons" />
                  </Link>
                </div>
              )} */}
              {settingData?.isWithdrawal && (
                <div className="wallet_page_btns">
                  <Link to="/withdraw-options">
                    Withdraw <CiBank className="icons" />
                  </Link>
                </div>
              )}
            </div>
            <p>
              Can be withdrawn to Paytm or Bank. Can be used to play Tournaments
              & Battles.
            </p>
          </div>
        </div>

        {/* <div className='transfer_cash_box'>

                    <div className="support_main_box wallet_page_box ">
                        <div className="create_battle_main_div">
                            <div className="form-group">
                                <label>Transfer Cash</label>
                                <div className="craete_battle_input">
                                    <input
                                        type="string"
                                        className="form-control common_input_box"
                                        placeholder="Enter Coin"
                                        inputMode="numeric"
                                        value={transferCash}
                                        onChange={(e) => setTrasferCash(e.target.value)}
                                    />

                                    <button className="create_battle_btn" onClick={handleTransfer} >Send</button>

                                </div>
                            </div>
                            <p className=' mt-2 '>Transfer Winning Coins to your wallet and get upto {settingData?.selfTransComission}% extra Coins.</p>

                        </div>
                    </div>
                </div> */}
      </div>
      {showPopup && (
        <CustomPopup
          msg={errorState}
          setShowPopup={setShowPopup}
          successState={successState}
        />
      )}
    </>
  );
};

export default WalletComponent;
