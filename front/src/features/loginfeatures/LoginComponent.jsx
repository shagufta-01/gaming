import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  fetchLogin,
  fetchLoginFinish,
} from "../../features/loginfeatures/loginAPI";
import toast from "react-hot-toast";
import { getProfile } from "../profile/profileAPI";
import Alert from "react-bootstrap/Alert";
import { imageBaseUrl } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import OtpInput from "react-otp-input";
import { IoMdArrowBack } from "react-icons/io";

const LoginComponent = ({ socket, liveUsers }) => {
  // console.log(socket);
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent,
  );
  const settingData = websiteSetting?.data || websiteSetting;
  // const location = useLocation();
  // let referCode = location.search && location.search.split('=') && location.search.split('=').length === 2 && location.search.split('=')[1];
  const navigate = useNavigate();
  const [phone, setPhone] = useState();
  const [otpStatus, setOtpStatus] = useState(false);
  const [phoneStatus, setPhoneStatus] = useState(true);
  const [timerStatus, setTimerStatus] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [twofactor_code, settwofactor_code] = useState();
  // const [settingData, setSettngData] = useState();
  const [referCode, setReferCode] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get("refer");
    if (ref) {
      setReferCode(ref);
    }
  }, [location.search]);

  //new socket hooks
  const [loginStartHook, setLoginStartHook] = useState();
  const dispatch = useDispatch();
  const loginData = useSelector((state) => state.loginContentSlice);

  // const login = () => {
  //   if (settingData?.userCanLogin === false) {
  //     setShowAlert({ status: true, msg: "Teachnical Issue Please Try After Sometimes" })
  //     setTimeout(() => {
  //       setShowAlert({ state: false })
  //     }, 3000);
  //   } else {
  //     if (!phone) {
  //       setShowAlert({ status: true, msg: "Please enter a phone number" })
  //       setTimeout(() => {
  //         setShowAlert({ state: false })
  //       }, 3000);
  //     } else if (phone.length !== 10) {
  //       setShowAlert({ status: true, msg: "Please enter a valid 10-digit phone number" })
  //       setTimeout(() => {
  //         setShowAlert({ state: false })
  //       }, 3000);
  //     } else {
  //       dispatch(fetchLogin({ phone, referral: referCode })).then((res) => {
  //         if (res?.payload?.status) {
  //           setTimerStatus(true)
  //           setOtpStatus(true);
  //           setPhoneStatus(false)
  //           setSeconds(60);
  //           setShowAlert({ status: true, msg: "otp sent successfully", variant: "s" })
  //           setTimeout(() => {
  //             setShowAlert({ state: false })
  //           }, 3000);

  //         } else {
  //           setTimerStatus(false)
  //           setShowAlert({ status: true, msg: res?.payload?.status ? res?.payload?.status : res?.payload?.msg })
  //           setTimeout(() => {
  //             setShowAlert({ state: false })
  //           }, 3000);
  //         }
  //       }).catch((err) => {
  //         setTimerStatus(false);
  //         setShowAlert({ status: true, msg: "error occured" })
  //         setTimeout(() => {
  //           setShowAlert({ state: false })
  //         }, 3000);
  //       })
  //     }
  //   }
  // };

  const login = () => {
    if (settingData?.userCanLogin === false) {
      setShowAlert({
        status: true,
        msg: "Technical Issue. Please Try Again Later.",
      });
      setTimeout(() => setShowAlert({ state: false }), 3000);
      return;
    }

    if (!phone) {
      setShowAlert({ status: true, msg: "Please enter a phone number" });
      setTimeout(() => setShowAlert({ state: false }), 3000);
      return;
    }

    if (phone.length !== 10) {
      setShowAlert({
        status: true,
        msg: "Please enter a valid 10-digit phone number",
      });
      setTimeout(() => setShowAlert({ state: false }), 3000);
      return;
    }

    dispatch(fetchLogin({ phone, referral: referCode }))
      .then((res) => {
        const payload = res?.payload;

        if (!payload?.status) {
          setShowAlert({ status: true, msg: payload?.msg || "Login failed" });
          setTimeout(() => setShowAlert({ state: false }), 3000);
          return;
        }

        setTimerStatus(true);
        setOtpStatus(true);
        setPhoneStatus(false);
        setSeconds(60);
        setShowAlert({
          status: true,
          msg: "OTP sent successfully",
          variant: "s",
        });
        setTimeout(() => setShowAlert({ state: false }), 3000);
      })
      .catch((err) => {
        console.error(err);
        setTimerStatus(false);
        setShowAlert({
          status: true,
          msg: "Something went wrong. Please try again.",
        });
        setTimeout(() => setShowAlert({ state: false }), 3000);
      });
  };

  // const login = () => {
  //   if (!phone || phone.length !== 10) {
  //     setShowAlert("Please enter a valid 10-digit phone number");
  //     return;
  //   }

  //   dispatch(fetchLogin({ phone, referral: referCode }))
  //     .then((res) => {
  //   console.log(res?.payload,"payload")

  //       if (res?.payload?.status) {
  //         setOtpStatus(true);
  //         setShowAlert("OTP sent successfully", "success");
  //       } else {
  //         setShowAlert(res?.payload?.msg || "Something went wrong");
  //       }
  //     })
  //     .catch(() => {
  //       setShowAlert("Error occurred. Please try again.");
  //     });
  // };

  const finishLogin = () => {
    const dataToSend = {
      phone: phone,
      twofactor_code: twofactor_code,
      secretCode: loginData?.contents?.data,
    };
    dispatch(fetchLoginFinish(dataToSend)).then((res) => {
      if (res?.payload?.status) {
        // socket.emit('getUserProfile', res?.payload?.data?._id)
        if (res?.payload?.data?.isNewUser) {
          navigate("/suspended");
          socket.emit("joinUser", res?.payload?.token);
          localStorage.setItem("access_token", res?.payload?.token);
          localStorage.setItem("udata", res?.payload?.data?._id);
          setOtpStatus(false);
          return;
        }
        socket.emit("joinUser", res?.payload?.token);
        localStorage.setItem("access_token", res?.payload?.token);
        localStorage.setItem("udata", res?.payload?.data?._id);
        setOtpStatus(false);
        navigate("/home");
        // window.location.reload()
      }
      if (res?.payload?.status === false) {
        setShowAlert({ status: true, msg: res?.payload?.msg });
        setTimeout(() => {
          setShowAlert({ state: false });
        }, 3000);
      }
    });
  };

  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (otpStatus) {
      const timer = setInterval(() => {
        setSeconds((prevSeconds) => {
          if (prevSeconds === 0) {
            clearInterval(timer);
            setTimerStatus(false);
            return prevSeconds;
          }
          setTimerStatus(true);
          return prevSeconds - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [otpStatus, timerStatus]);

  useEffect(() => {
    socket.on("loginStart", (msg) => {
      setLoginStartHook(msg);
      setShowAlert({ status: true, msg: msg?.msg });
      setTimeout(() => {
        setShowAlert({ state: false });
      }, 3000);
    });
  }, [socket]);
  const [isImageValid, setIsImageValid] = useState(null);
  const checkImageUrl = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => reject(false);
      img.src = url;
    });
  };

  useEffect(() => {
    const validateImage = async () => {
      try {
        const result = await checkImageUrl(
          `${imageBaseUrl}${settingData?.Logo}`,
        );
        setIsImageValid(result);
      } catch (error) {
        setIsImageValid(false);
      }
    };

    validateImage();
  }, [settingData?.Logo]);

  const changeNumebr = () => {
    setOtpStatus(false);
    setPhoneStatus(true);
  };
  return (
    <div className="login_main_box premium-dark">
      <div className="">
        <div className="login_inner_box premium-card">
          <div className="login_page_logo premium-logo">
            <img
              src="/images/ncr-fun-logo.png"
              alt="logo"
              className="img-fluid logo_img"
            />
          </div>
          <div className="login_inner_box_header premium-header">
            <h5>Welcome Back, Player</h5>
          </div>

          <div className="login_inner_box_content">
            {showAlert.status && (
              <Alert
                key="info"
                variant={showAlert?.variant === "s" ? "info" : "danger"}
                onClose={() => setShowAlert({ status: false })}
                dismissible
              >
                {showAlert?.msg}
              </Alert>
            )}
            {phoneStatus && (
              <div
                className="common_input_box_main"
                style={{ marginBottom: "40px" }}
              >
                <span className=""> +91</span>
                <input
                  type="text"
                  onChange={(e) => setPhone(e.target.value)}
                  className="login_input_box"
                  placeholder="Mobile Number"
                  inputMode="numeric"
                  disabled={otpStatus}
                />
                <span className=""> +91</span>
              </div>
            )}

            {otpStatus && (
              <>
                <div className="change_Number_Button">
                  <button onClick={changeNumebr}>
                    <IoMdArrowBack className="icons" /> Change Number
                  </button>
                </div>
                <div className="form-group">
                  <label>Enter OTP</label>

                  <div className="otp_input_box_main">
                    <OtpInput
                      value={twofactor_code}
                      onChange={settwofactor_code} // Directly pass the updated value
                      numInputs={6}
                      renderInput={(props) => (
                        <input
                          {...props}
                          className="otp_input_box premium-otp"
                          type="text"
                          inputMode="numeric"
                        />
                      )}
                    />
                  </div>
                </div>
              </>
            )}

            {seconds === 0 && otpStatus && (
              <div className="resend_otp_div">
                <p>
                  Didn't you receive the OTP ?{" "}
                  <button className="common_btn" onClick={login}>
                    Resend OTP
                  </button>
                </p>
              </div>
            )}
            {seconds !== 0 && otpStatus && timerStatus && (
              <div className="resend_otp_div">
                <p>Resend OTP in {seconds}s seconds </p>
              </div>
            )}

            <div className="terms_conditions_div">
              <p>
                By Continuing, you agree to our Legal Terms and you are 18 years
                or older.
              </p>
            </div>

            {!otpStatus && (
              <button
                disabled={loginData?.isLoading}
                className="common_btn premium-btn login_btn"
                onClick={login}
              >
                Send OTP
              </button>
            )}
            {otpStatus && (
              <button
                disabled={loginData?.isLoading}
                className="common_btn premium-btn login_btn"
                onClick={finishLogin}
              >
                Verify
              </button>
            )}
          </div>
        </div>
        {/* <div className="terms_conditions_div">
          <p>
            By continuing I agree that {settingData?.CompanyName} may
            store and process my data in accordance with the <Link to="/about-us"> About </Link> <Link to="/support"> Contact </Link>
            <Link to="/privacy-policy"> Privacy Policy </Link> and that I am 18 years or older. I am not playing
            from Assam, Odisha, Nagaland, Sikkim, Meghalaya, Andhra Pradesh, or
            Telangana.
          </p>
        </div> */}
      </div>
    </div>
  );
};

export default LoginComponent;
