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
import { safeParseCookie } from "../../utils/helperFunction";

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
    const res = safeParseCookie("user");
    setprofileCoockies(res);
  }, [userProfileData]);
  //get user profile data socket ======================
  useEffect(() => {
    socket.on("setUserRefHistory", (res) => {
      setUserRefHistory(res?.data);
    });
  }, [userProfileData]);

  const copyCode = () => {
  const text = `Play On *NCR-Fun*
लूडो खेल कर या दोस्तों को शेयर कर के पैसा जीतो।

Website URL:- https://ncrfun.com/login?refer=${
    profileCoockies?.referral_code ?? userProfileData?.referral_code
  }`;

  navigator.clipboard.writeText(text).then(() => {
    Swal.fire({
      icon: "success",
      title: "Referral Link Copied!",
      text: "Link copied to clipboard",
      timer: 1500,
      showConfirmButton: false,
    });
  }).catch(() => {
    Swal.fire({
      icon: "error",
      title: "Copy Failed",
      text: "Unable to copy referral link",
    });
  });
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
      ` Play On *NCR-Fun* \nलूडो खेल कर या दोस्तों को शेयर कर के पैसा जीतो और तुरंत अपने Bank या UPI में ट्रांसफर कर सकते है। \n\n*Auto Deposit & Auto Withdrawal* \n\nInstant Withdrawal Via UPI/Bank/Wallet \n\nNet Commission *5% Only* \n\nReferral commission *3%* \n\n*100%* भरोसेमंद प्लेटफार्म \n\n*24x7 Live Chat & Call  Support* \n\n*Website URL:-  https://ncrfun.com/login?refer=${
        profileCoockies?.referral_code ?? userProfileData?.referral_code
      }`,
    );
    const whatsappUrl = `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="lux_refer_page">
      {/* Header */}
      <div className="lux_header">
        <button onClick={() => navigate(-1)}>
          <MdOutlineKeyboardBackspace />
        </button>
        <h2>Refer & Earn</h2>
      </div>

      {/* Main Glass Card */}
      <div className="lux_glass_card">
        <img src="/images/Refer a friend-pana.png" alt="refer" />

        <h3>Invite & Earn Like a Pro</h3>
        <p>
          Earn <span>3% Lifetime Commission</span>
        </p>

        <div className="lux_ref_link" onClick={copyCode}>
          Tap to Copy Referral Link
        </div>

        <div className="lux_share_btns">
          <button className="gold_btn" onClick={handleShareOnWhatsApp}>
            <BsWhatsapp /> WhatsApp
          </button>

          <a
            className="gold_btn outline"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://t.me/share/url?url=https://ncrfun.com/login?refer=${
              profileCoockies?.referral_code ?? userProfileData?.referral_code
            }`}
          >
            <FaTelegramPlane /> Telegram
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="lux_stats">
        <div className="lux_stat_card">
          <FaRegUser />
          <h4>Total Referrals</h4>
          <p>{referCount || 0}</p>
        </div>

        <div className="lux_stat_card">
          <CiMoneyBill />
          <h4>Total Earnings</h4>
          <p>
            ₹{" "}
            {profileCoockies?.referral_earning ??
              userProfileData?.referral_earning}
          </p>
        </div>
      </div>

      {/* History */}
      {userRefHistory?.length > 0 && (
        <div className="lux_history">
          <h3>Referral History</h3>

          {userRefHistory.map((item) => (
            <div className="lux_history_row" key={item?._id}>
              <div>
                <span className="date">
                  {formatDate(item?.createdAt).formattedDate}
                </span>
                <span className="date">
                  {formatDate(item?.createdAt).formattedTime}
                </span>
              </div>

              <div>
                <h4>{item?.earned_from?.Name}</h4>
                <p> ID: {item?.battleId || "-"}</p>
              </div>

              <div className="gold_text">+₹ {item?.amount}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReferComponent;
