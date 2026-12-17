import React, { useEffect, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { useDispatch, useSelector } from "react-redux";
import { fetchOffLine, fetchOnlineKyc, fetchOnlineOtpKyc } from "./kycAPI";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import CustomPopup from "../../components/CustomPopup";
import { BiArrowBack, BiArrowFromRight } from "react-icons/bi";
import { IoIosArrowForward } from "react-icons/io";
import { MdOutlineKeyboardBackspace } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import Cookies from 'js-cookie';

const KycCompo = ({ handleCloseKyc, showKyc, socket }) => {
    const websiteSetting = useSelector(state => state?.commonSlice?.wenSettingContent);
      const settingData = websiteSetting?.data || websiteSetting
  const [selectedOption, setSelectedOption] = useState(null);
  const [userProfileData, setuserProfileData] = useState()
  const [userProfileCk, setuserProfileCk] = useState(null)
  const token = localStorage.getItem('access_token');
  const userId = localStorage.getItem('udata');

  const handleOptionClick = (option) => {
    setSelectedOption(option);
  };
  const handleBack = () => {
    setSelectedOption(null);
  };
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      socket.emit('getUserProfile', userId)
    }
  }, [token])
  useEffect(() => {
    const handleProfile = (data) => {
      if (data?.data) {
        Cookies.set('user', JSON.stringify(data.data));
        setuserProfileData(data.data);
      }
    };
    socket.on('setUserProfile', handleProfile);
    return () => {
      socket.off('setUserProfile', handleProfile);
    };
  }, [socket]);

  const [activeTab, setActiveTab] = useState();
  const [Name, setName] = useState();
  const [Number, setNumber] = useState();
  const [front, setFront] = useState(null);
  const [back, setBack] = useState(null);
  const [otpStatus, setOtpStatus] = useState(false)
  const [otp, setOtp] = useState()
  const [kycData, setKycData] = useState();
  // const [settingData, setSettingData] = useState();
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null)
  const [successState, setSuccessState] = useState(null)
  const initializedRef = useRef(false);
  const [onlineRefId, setOnlineRefId] = useState('')

  // useEffect(() => {
  //   socket.emit('settingList', null);
  // }, []);

  useEffect(() => {
      if (!initializedRef.current) {
        setActiveTab(settingData?.onLineKyc ? "informative" : "game");
        initializedRef.current = true;
      }
  }, []);



  const offLineKyc = () => {
  setLoading(true)

  if (!Name || !front || !back || !Number){
    setLoading(false)
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: `All fields are required`,
      showConfirmButton: false,
      timer: 1500,
    });

  } else {

    let formData = new FormData();
    formData.append("Name", Name);
    formData.append("front", front);
    formData.append("back", back);
    formData.append("Number", Number);

    dispatch(fetchOffLine(formData)).then((res) => {
      setLoading(false)

      if (res?.payload?.status) {

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `${res?.payload.msg}`,
          showConfirmButton: false,
          timer: 1500,
        });

        socket.emit('getUserProfile', userId);
        handleBack();

      } else {

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: `${res?.payload.msg}`,
          showConfirmButton: false,
          timer: 1500,
        });

      }
    });
  }
};


const onLineKyc = () => {
  if (!Number || Number.length !== 12) {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: `Please enter a valid 12-digit Aadhar number`,
      showConfirmButton: false,
      timer: 1500,
    });
    return;
  }

  if (!Email) {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: `Please enter your Valid Email Address.`,
      showConfirmButton: false,
      timer: 1500,
    });
    return;
  }

  setLoading(true);

  dispatch(fetchOnlineKyc({ aadhaar_number: Number, Email }))
    .then((res) => {
      setLoading(false);
      const payload = res?.payload;

      // Save response data if available
      if (payload?.data) {
        setKycData(payload.data);
      }

      // ✅ Aadhaar already verified
      if (payload?.msg === "Aadhaar already verified") {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'info',
          title: payload.msg,
          showConfirmButton: false,
          timer: 1500,
        });
        return;
      }

      // ✅ OTP sent successfully
      if (payload?.status === "SUCCESS" && payload?.ref_id) {
        setOtpStatus(true);
        setOnlineRefId(payload.ref_id);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: payload?.message || "OTP sent successfully",
          showConfirmButton: false,
          timer: 1500,
        });
        return;
      }

      // ⚠️ OTP already generated / try later
      if (payload?.type === "validation_error" && payload?.code === "verification_pending") {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'warning',
          title: payload?.message || "Please try again later.",
          showConfirmButton: false,
          timer: 1500,
        });
        return;
      }

      // ❌ General error fallback
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: payload?.msg || payload?.message || "KYC verification failed",
        showConfirmButton: false,
        timer: 1500,
      });
    })
    .catch((err) => {
      setLoading(false);
      console.error("KYC error:", err);
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'error',
        title: "Something went wrong. Please try again.",
        showConfirmButton: false,
        timer: 1500,
      });
    });
};



  const handleOtpKyc = () => {
    const dataToSend = {
      otp: otp,
      ref_id: onlineRefId
    };
    setLoading(true); // Set loading state to true
    dispatch(fetchOnlineOtpKyc(dataToSend)).then((res) => {
      setLoading(false); // Reset loading state
      if (res?.payload?.status) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `${res?.payload?.msg}`,
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/")
      } else {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'error',
          title: `${res?.payload?.msg}`,
          showConfirmButton: false,
          timer: 1500,
        });
      }
    }).catch((err) => {
      setLoading(false); // Reset loading state on error
      console.log(err);
    });
  };




  if (selectedOption === "online") {
    return (
      <>
        <div
          className="pages_back_btn_div"
          onClick={handleBack} aria-label="Back to options"
        >
          <MdOutlineKeyboardBackspace className='icon' />  <h2> Choose another Option</h2>
        </div>
        <div className="landing_page_main other_page_main">
          <div className="kyc_content_box_single_view">
            <div className="input-group input-group-sm mb-1 ">
              <label className="commaon_label">
                Enter  Aadhar Number
              </label>
              <input
                type="text"
                onChange={(e) => setNumber(e.target.value)}
                className="commaon_input_box"
                aria-describedby="basic-addon1"
                required
              />

              <div className="input-group input-group-sm mb-1">
                <label className="commaon_label">
                  Enter Email Address
                </label>
                <input
                  placeholder="Enter your Email"
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  className="commaon_input_box"
                  aria-label="Sizing example input"
                  aria-describedby="inputGroup-sizing-sm"
                />
              </div>
              {!otpStatus && (
                <div className="send_otp_btn">
                  <button
                    onClick={onLineKyc}
                    disabled={loading}
                    aria-busy={loading}
                  >
                    {!loading ? 'Send OTP' : 'Wait...'}
                  </button>
                </div>
              )}
            </div>
            {otpStatus && <div className="input-group input-group-sm mb-1">
              <label className="commaon_label">Enter OTP</label>
              <input
                type="number"
                onChange={(e) => setOtp(e.target.value)}
                className="commaon_input_box"
                aria-describedby="basic-addon1"
              />


              <div className="send_otp_btn d-flex justify-content-between">
                <button
                  onClick={handleOtpKyc}
                  disabled={loading}
                  aria-busy={loading}
                >
                  {!loading ? 'Submit OTP' : 'Wait...'}
                </button>
              </div>
            </div>}
          </div>
        </div>
      </>
    );
  }

  if (selectedOption === "offline") {
    return (
      <>
        <div
          className="pages_back_btn_div"
          onClick={handleBack} aria-label="Back to options"
        >
          <MdOutlineKeyboardBackspace className='icon' />  <h2> Choose another Option</h2>
        </div>
        <div className="landing_page_main other_page_main">
          <div className="kyc_content_box_single_view">
            <div className="KYC_offline_content">
              <div className="input-group input-group-sm mb-1">
                {/* <label className="commaon_label">Enter Name</label> */}
                <input
                  placeholder="Enter Name"
                  type="text"
                  onChange={(e) => setName(e.target.value)}
                  className="commaon_input_box"
                  aria-label="Sizing example input"
                  aria-describedby="inputGroup-sizing-sm"
                />
              </div>


              <div className="input-group input-group-sm mb-1">
                {/* <label className="commaon_label">Enter Aadhar Number</label> */}
                <input
                  placeholder="Enter Aadhar Number"
                  type="text"
                  onChange={(e) => setNumber(e.target.value)}
                  className="commaon_input_box"
                  aria-label="Sizing example input"
                  aria-describedby="inputGroup-sizing-sm"
                />
              </div>
              <div className="input-group input-group-sm mb-1">
                <label className="commaon_label">Aadhar Card Front Image</label>
                <input
                  className="commaon_input_box"
                  id="frontPhoto"
                  name="frontPhoto"
                  onChange={(e) => setFront(e.target.files[0])}
                  type="file"
                  accept="image/*"
                  required
                  aria-label="Sizing example input"
                  aria-describedby="inputGroup-sizing-sm"
                />
              </div>
              <div className="input-group input-group-sm mb-1">
                <label className="commaon_label"> Aadhar Card Back Image</label>
                <input
                  id="backPhoto"
                  name="backPhoto"
                  onChange={(e) => setBack(e.target.files[0])}
                  type="file"
                  accept="image/*"
                  className="commaon_input_box"
                  aria-label="Sizing example input"
                  aria-describedby="inputGroup-sizing-sm"
                  required
                />
              </div>

              <div className="send_otp_btn d-flex justify-content-center">
                <button disabled={loading} onClick={offLineKyc}>{!loading ? 'Submit' : 'Wait...'}</button>

              </div>

            </div>
          </div>
        </div>
      </>
    );
  }


  return (
    <>
      <div
        className="pages_back_btn_div"
        onClick={() => navigate(-1)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && navigate(-1)}
      >
        <MdOutlineKeyboardBackspace className='icon' />  <h2> KYC</h2>
      </div>
      <div className='landing_page_main other_page_main'>

        {(userProfileData || userProfileCk) && (
          <>
            {(() => {
              const verificationStatus = userProfileCk?.verified || userProfileData?.verified;
              const statusMessages = {
                verified: <>
                  <div className="KYC_status_div">
                    <p>✅ KYC Verified  </p>
                  </div>
                  <div className="KYC_details_div">
                    <h2>KYC Details</h2>
                    <div className="KYC_details_inner">  <h3>Name :</h3> <h3>{userProfileData?.aadhaar_name}</h3></div>


                  </div>
                </>,
                pending:
                  <div className="KYC_status_div">
                    <p>⌚ Your KYC in process </p>
                  </div>,
                unverified: <>
                  <div className='select_kyc_option_headings'>
                    <h2>Select KYC Option</h2>
                    <ul>
                      <li>🖐️ You can complete your Aadhaar KYC with two methods: Online or Offline.
                        KYC is compulsory for Deposit and Withdrawal.</li>
                      <li>🖐️ Withdrawals allowed only to bank account matching the KYC holder's name.</li>
                    </ul>
                  </div>

                  {!settingData?.offLineKyc && !settingData?.onLineKyc ? <p>Kyc Services Are Close For SomeTimes.</p> :
                    <div className="kyc_page_main_div">

                      {settingData?.onLineKyc &&
                        <div className="kyc_option_single" onClick={() => handleOptionClick('online')} role="button" tabIndex={0}
                          onKeyPress={e => { if (e.key === 'Enter' || e.key === ' ') handleOptionClick('online'); }}>
                          <div>
                            <h4>Online Aadhar KYC</h4>
                            <p>Instant Via OTP</p>
                          </div>
                          <IoIosArrowForward className="arrow_icon" />
                        </div>
                      }

                      {settingData?.offLineKyc &&
                        <div className="kyc_option_single" onClick={() => handleOptionClick('offline')} role="button" tabIndex={0}
                          onKeyPress={e => { if (e.key === 'Enter' || e.key === ' ') handleOptionClick('offline'); }}>
                          <div>
                            <h4>Offline Aadhar KYC</h4>
                            <p>No OTP Required</p>
                          </div>
                          <IoIosArrowForward className="arrow_icon" />
                        </div>
                      }

                    </div>
                  }
                </>,
                reject: "KYC Rejected ❌",
              };
              return (
                <span>
                  {statusMessages[verificationStatus] || "KYC Verification"}
                </span>
              );
            })()}
          </>
        )}

      </div>
      {showPopup && < CustomPopup msg={errorState} setShowPopup={setShowPopup} successState={true} />}

    </>
  );
};

export default KycCompo;
