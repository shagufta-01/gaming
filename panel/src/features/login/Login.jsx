import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAdminLogin } from "./loginAPI.JS";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { fetchAdminFinish } from "./loginAPI.JS";
import { getAdminProfile } from "../header/headerProfileApi";
import Swal from "sweetalert2";
import { img_base_url } from '../../utils/commonApiService';

const Login = ({ socket, size }) => {
    const navigate = useNavigate();
    const dispatch = useDispatch()
    const [settingData, setSettngData] = useState();
    const [timerStatus, setTimerStatus] = useState(false);
    const [Phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [passwordStatus, setPasswordStatus] = useState(true)

    const [otpStatus, setOtpStatus] = useState(false)
    const [twofactor_code, settwofactor_code] = useState();
    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const loginData = useSelector((state) => state.adminLoginContentSlice);
    const [seconds, setSeconds] = useState(60);

    const adminLogin = () => {
        if (!Phone) {
            Swal.fire({
                title: "Please enter a phone number",
                icon: "error"
            });
        } else if (Phone.length !== 10) {
            Swal.fire({
                title: "Please enter a valid 10-digit phone number",
                icon: "error"
            });
        } else {
            dispatch(fetchAdminLogin({ Phone, password })).then((res) => {
                console.log(res.payload)
                if (res?.payload?.status === 500 || res?.payload?.status === 404 || !res?.payload?.status) {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                }
                 else if (res?.payload?.otp) {
                    Swal.fire({
                        icon: "success",
                        title: "OTP",
                        text: `Demo Account Testing OTP: ${res?.payload?.otp}`,
                    });
                    setOtpStatus(true);
                }
                 else {
                    setOtpStatus(true)
                    Swal.fire({
                        title: "OTP sent successfully !",
                        icon: "success"
                    });
                }
            }).catch((err) => {
                console.log(err)
            })
        }
    }




    const handleVerify = () => {

        const dataToSend = {
            Phone: Phone,
            twofactor_code: twofactor_code,
            secretCode: loginData?.contents?.secret
        };

        dispatch(fetchAdminFinish(dataToSend))
            .then((res) => {
                if (res?.payload?.status == 400) {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                } else if (res?.payload?.status) {
                    socket.emit("joinUser", res?.payload?.token)
                    localStorage.setItem("access_token", res?.payload?.token);
                    localStorage.setItem("userId", res?.payload?.user?._id);
                    setOtpStatus(false);
                    setPasswordStatus(false)
                    navigate("/home");
                } else {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                }
            })
            .catch((error) => {
                console.error("Error occurred:", error);
            });
    };


    // =========Site setting data===========
    useEffect(() => {
        socket.emit('settingList', null);
    }, [size]);

    useEffect(() => {
        socket.on('setSettingList', (res) => {
            setSettngData(res?.data[0])
        });
    }, [socket, size]);




    useEffect(() => {
        if (otpStatus) {
            const timer = setInterval(() => {
                setSeconds(prevSeconds => {
                    if (prevSeconds === 0) {
                        clearInterval(timer);
                        setTimerStatus(false)
                        return prevSeconds;
                    }
                    setTimerStatus(true)
                    return prevSeconds - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [otpStatus, timerStatus]);


    const handleResend = () => {
        adminLogin()
        setSeconds(10)
        setTimerStatus(true)

    }


    return (
        <>
            <section className="auth_main_section full_container auth_banner_img pos_rel">
                <div className="container-fluid">
                    <div className="row m-auto">
                        <div className="col-xl-4 col-lg-6 col-md-12 col-sm-12 m-auto">
                            <div className="auth_second_col_main_outer">
                                <div className="logo">
                                    <img src={`${img_base_url}${settingData?.Logo}`} alt="" className="img-fluid" />
                                </div>

                                <h2>Admin Login</h2>
                                <div className="form-group">
                                    <label className="form-label">Enter Phone Number</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Phone Number"
                                        autoCorrect="off"
                                        autoComplete="off"
                                        disabled={otpStatus}
                                        value={Phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>
                                {otpStatus === false && passwordStatus && (
                                    <div className="form-group">
                                        <label className="form-label">Enter Password</label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Enter password"
                                            autoCorrect="off"
                                            autoComplete="off"
                                            disabled={otpStatus}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                )}

                                {otpStatus && (
                                    <div className="form-group">
                                        <label className="form-label">Enter OTP</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Enter OTP"
                                            autoCorrect="off"
                                            autoComplete="off"
                                            value={twofactor_code || ""}
                                            onChange={(e) => settwofactor_code(e.target.value)}
                                        />
                                    </div>
                                )}
                                {seconds === 0 && otpStatus && <div className="resend_otp_div">
                                    <p>
                                        Didn't you receive the OTP ? {" "}
                                        <button className="common_btn" onClick={handleResend}>Resend OTP</button>
                                    </p>
                                </div>}
                                {
                                    seconds !== 0 && otpStatus && timerStatus && <div className="resend_otp_div"><p>Resend OTP in {seconds}s seconds </p></div>
                                }

                                <div className="login_register_btn_div">
                                    <button
                                        className="blue_btn login_register_btn"
                                        disabled={isLoading}
                                        onClick={otpStatus ? handleVerify : adminLogin}
                                    >
                                        {isLoading ? "Loading..." : otpStatus ? "Verify" : "Continue"}
                                    </button>
                                </div>

                                <div className="error_msg">
                                    {errorMessage && (
                                        <div className="error">
                                            <p>{errorMessage}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Login;
