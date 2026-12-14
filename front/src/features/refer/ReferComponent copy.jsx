import React, { useEffect, useState } from "react";
import {
  MdOutlineKeyboardBackspace,
  MdOutlineExpandMore,
} from "react-icons/md";
import { BsWhatsapp } from "react-icons/bs";
import { FaTelegramPlane, FaRegUser } from "react-icons/fa";
import { AiFillFacebook } from "react-icons/ai";
import { CiMoneyBill } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { fetchReferalCode, fetchUserReferHistory } from "./referApi";
import moment from "moment";
import Swal from "sweetalert2";
import Cookies from "js-cookie";
import CustomPopup from "../../components/CustomPopup";

const ReferComponent = ({ socket, liveUsers }) => {
  const userId = localStorage.getItem("udata");
  const navigate = useNavigate();
  const data = useSelector((state) => state.updateContentSlice);
  const refHistory = useSelector((state) => state.userReferHistorySlice);
  const [profileCoockies, setprofileCoockies] = useState(null);
  const [userProfileData, setuserProfileData] = useState(null);
  const [userRefHistory, setUserRefHistory] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);
  const [referCount, setReferCount] = useState();

  const { getProfileContent } = data;
  // show hide socail sharing iocns
  const [isVisible, setIsVisible] = useState(false);
  const dispatch = useDispatch();

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  useEffect(() => {
    if (getProfileContent?.referral_code) {
      dispatch(fetchUserReferHistory(userProfileData?.referral_code));
    }
  }, [getProfileContent]);
  useEffect(() => {
    socket.emit("getUserProfile", userId);
  }, [liveUsers]);
  //get user profile data socket ======================
  useEffect(() => {
    socket.on("setUserProfile", (res) => {
      socket.emit("userRefHistory", userId, res?.data?.referral_code);
      setuserProfileData(res?.data);
    });
  }, []);

  useEffect(() => {
    socket.emit("userRefHistory", userId, userProfileData?.referral_code);
  }, [liveUsers]);

  useEffect(() => {
    const res = Cookies.get("user") && JSON.parse(Cookies.get("user"));
    setprofileCoockies(res);
  }, [userProfileData]);
  //get user profile data socket ======================
  useEffect(() => {
    socket.on("setUserRefHistory", (res) => {
      setUserRefHistory(res?.data);
    });
  }, [userProfileData]);

  const copyCode = (e) => {
    navigator?.clipboard?.writeText(
      `Play On *NCR-Fun* \nलूडो खेल कर या दोस्तों को शेयर कर के पैसा जीतो और तुरंत अपने Bank या UPI में ट्रांसफर कर सकते है। \n\n*Auto Deposit & Auto Withdrawal* \n\nInstant Withdrawal Via UPI/Bank/Wallet \n\nNet Commission *5% Only* \n\nReferral commission *2%* \n\n*100%* भरोसेमंद प्लेटफार्म \n\n*24x7 Live Chat & Call  Support* \n\n*Website URL:-  https://bigfun.in/login?refer=${
        profileCoockies?.referral_code ?? userProfileData?.referral_code
      }`,
    );
    setErrorState("Referral Link Copied");
    setShowPopup(true);
    setSuccessState(false);
  };

  useEffect(() => {
    dispatch(fetchReferalCode(userProfileData?.referral_code)).then((res) => {
      setReferCount(res?.payload);
    });
  }, [dispatch, userProfileData]);
  const formatDate = (timestamp) => {
    const date = moment(timestamp);

    const formattedDate = date.format("DD MMM YYYY");

    const formattedTime = date.format("hh:mm A");

    return { formattedDate, formattedTime };
  };

  const handleShareOnWhatsApp = () => {
    const message = encodeURIComponent(
      ` Play On *NCR-Fun* \nलूडो खेल कर या दोस्तों को शेयर कर के पैसा जीतो और तुरंत अपने Bank या UPI में ट्रांसफर कर सकते है। \n\n*Auto Deposit & Auto Withdrawal* \n\nInstant Withdrawal Via UPI/Bank/Wallet \n\nNet Commission *5% Only* \n\nReferral commission *2%* \n\n*100%* भरोसेमंद प्लेटफार्म \n\n*24x7 Live Chat & Call  Support* \n\n*Website URL:-  https://bigfun.in/login?refer=${
        profileCoockies?.referral_code ?? userProfileData?.referral_code
      }`,
    );
    const whatsappUrl = `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <>
      <div
        className="pages_back_btn_div"
        onClick={() => navigate(-1)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && navigate(-1)}
      >
        <MdOutlineKeyboardBackspace className="icon" /> <h2> Refer</h2>
      </div>
      <div className="landing_page_main other_page_main">
        <div className="referal_code_top_div">
          <div className="referl_img">
            <img src="./images/Refer a friend-pana.png" className="img-fluid" />
          </div>
          <p>Share your referral link and earn 2% </p>

          <h3>Referal Link </h3>
          <div className="refer_code_copy_code">
            {/* <span>
              {profileCoockies?.referral_code ?? userProfileData?.referral_code}
            </span> */}
            <span
              onClick={(e) =>
                copyCode(
                  e,
                  profileCoockies?.referral_code ??
                    userProfileData?.referral_code,
                )
              }
            >
              Copy Link
            </span>
          </div>
        </div>

        {/* share buttons */}
        <div className="share_btns_div">
          <div>
            <button
              className="share_whatspp_btn"
              onClick={handleShareOnWhatsApp}
            >
              <span>Whatsapp</span>
            </button>

            <a
              className="share_whatspp_btn share_tele_btn"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://t.me/share/url?url=https://bigfun.in/login?refer=${
                profileCoockies?.referral_code ?? userProfileData?.referral_code
              }/&text=${encodeURIComponent(
                `Play On *NCR-Fun* \nलूडो खेल कर या दोस्तों को शेयर कर के पैसा जीतो और तुरंत अपने Bank या UPI में ट्रांसफर कर सकते है। \n\n*Auto Deposit & Auto Withdrawal* \n\nInstant Withdrawal Via UPI/Bank/Wallet \n\nNet Commission *5% Only* \n\nReferral commission *2%* \n\n*100%* भरोसेमंद प्लेटफार्म \n\n*24x7 Live Chat & Call  Support* \n\n*Website URL:-  https://bigfun.in/login?refer=${
                  profileCoockies?.referral_code ??
                  userProfileData?.referral_code
                }`,
              )}`}
            >
              <span>Telegram</span>
            </a>
          </div>
        </div>

        {/* earning in numbers */}
        <div className="support_main_box earning_numbers_main_box">
          <h3>Lifetime Earnings </h3>
          <div className="earning_numbers_main__inner">
            <div className="user_other_details_inner">
              <div className="user_other_details_img_box bg_one">
                <FaRegUser className="icons" />
              </div>
              <div className="user_other_details_box">
                <h4>Referal Players</h4>
                <h5>{referCount ? referCount : 0}</h5>
              </div>
            </div>
            <div className="user_other_details_inner">
              <div className="user_other_details_img_box bg_three">
                <CiMoneyBill className="icons" />
              </div>
              <div className="user_other_details_box">
                <h4>Referral Earning</h4>
                <h5>
                  {profileCoockies?.referral_earning ??
                    userProfileData?.referral_earning}
                </h5>
              </div>
            </div>
          </div>
        </div>

        {/* Refer history */}
        {userRefHistory?.length > 0 && (
          <div className="support_main_box">
            <h3>Referral History </h3>
            <div className="history_main_box">
              {userRefHistory?.length > 0 &&
                userRefHistory?.map((data) => {
                  return (
                    <div className="new_history_single" key={data?._id}>
                      <div className="new_history_date_col">
                        <h3>{formatDate(data?.createdAt).formattedDate}</h3>
                        <h3>{formatDate(data?.createdAt).formattedTime}</h3>
                      </div>
                      <div className="new_history_details_col_main">
                        <div className="new_history_details_col">
                          <h3> Referral from {data?.earned_from?.Name}</h3>
                          <h4>
                            Battle ID: {data?.battleId ? data?.battleId : "-"}
                          </h4>
                        </div>
                        <div className="new_history_amount_col">
                          <h3>Bal:{data?.amount}</h3>
                          <h3>Cl Bal: ₹ {data?.closing_balance}</h3>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
      {showPopup && (
        <CustomPopup
          msg={errorState}
          setShowPopup={setShowPopup}
          successState={true}
        />
      )}
    </>
  );
};

export default ReferComponent;
