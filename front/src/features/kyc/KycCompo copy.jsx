import React, { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { useDispatch, useSelector } from "react-redux";
import { fetchOffLine, fetchOnlineKyc, fetchOnlineOtpKyc } from "./kycAPI";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import CustomPopup from "../../components/CustomPopup";

const KycModel = ({ handleCloseKyc, showKyc, socket, setuserProfileData }) => {
  const [activeTab, setActiveTab] = useState();
  const [Email, setEmail] = useState();
  const [Name, setName] = useState();
  const [Number, setNumber] = useState();
  const [Address, setAddress] = useState();
  const [Gender, setGender] = useState();
  const [DOB, setDOB] = useState();
  const [front, setFront] = useState(null);
  const [back, setBack] = useState(null);
  const [otpStatus, setOtpStatus] = useState(false)
  const [otp, setOtp] = useState()
  const [kycData, setKycData] = useState();
  const [settingData, setSettingData] = useState();
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null)
  const [successState, setSuccessState] = useState(null)


  useEffect(() => {
    socket.emit('settingList', null);
  }, []);

  useEffect(() => {
    socket.on('setSettingList', (res) => {
      setActiveTab(res?.data[0]?.onLineKyc ? 'informative' : "game")
      setSettingData(res?.data[0]);
    });
  }, [socket]);

  useEffect(() => {
    socket.on('setUserProfile', (data) => {
      setuserProfileData(data.data);
    })
  }, [socket]);

  const offLineKyc = () => {
    setLoading(true)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!DOB || !Name || !front || !back || !Number || !Email || !Gender || !Address) {
      setLoading(false)
      setErrorState("All fields are required")
      setShowPopup(true)
      setSuccessState(false)

    } else if (!emailRegex.test(Email)) {
      setLoading(false)
      setErrorState("Invalid email address")
      setShowPopup(true)
      setSuccessState(false)
    }
    else {
      let formData = new FormData();
      formData.append("DOB", DOB);
      formData.append("Name", Name);
      formData.append("front", front);
      formData.append("back", back);
      formData.append("Number", Number);
      formData.append("Email", Email);
      formData.append("Gender", Gender);
      formData.append("Address", Address);
      let obj = {};
      [...formData].forEach((value) => {
        let key = value[0]
        obj[key] = value[1]
      })
      dispatch(fetchOffLine(formData)).then((res) => {
        setLoading(false)
        if (res?.payload?.status) {
          handleCloseKyc();
          setErrorState(res?.payload.msg)
          setShowPopup(true)
          setSuccessState(false)
        } else {
          setShowPopup(true)
          setSuccessState(true)
          setErrorState(res?.payload.msg,)
        }
      });
    }

  };

  const onLineKyc = () => {
    if (!Number) {
      // Swal.fire({
      //   title: 'Please enter a addhar number',
      //   icon: 'error',
      //   confirmButtonText: 'OK'
      // })
      setErrorState("Please enter a addhar number")
      setShowPopup(true)
      setSuccessState(false)
    } else if (Number.length !== 12) {
      // Swal.fire({
      //   title: "Please enter a valid 12-digit addhar number",
      //   icon: 'error',
      //   confirmButtonText: 'OK'
      // })
      setErrorState("Please enter a valid 12-digit addhar number")
      setShowPopup(true)
      setSuccessState(false)
    } else {
      dispatch(fetchOnlineKyc({ aadharNumber: Number })).then((res) => {
        setKycData(res?.payload?.data)
        if (res?.payload?.status) {
          setOtpStatus(true)
          // Swal.fire({
          //   title: "otp sent successfully",
          //   icon: 'success',
          //   confirmButtonText: 'OK'
          // })
          setShowPopup(true)
          setSuccessState(true)
          setErrorState("OTP sent successfully")
        } else {
          // Swal.fire({
          //   title: "Unable to Send Otp",
          //   icon: 'error',
          //   confirmButtonText: 'OK'
          // })
          setShowPopup(true)
          setSuccessState(true)
          setErrorState("Unable to Send OTP")
        }
      }).catch((err) => {
        console.log(err)
      })

    }
  }
  const handleOtpKyc = () => {
    const dataToSend = {
      aadharNumber: Number,
      otp: otp,
      Email: Email,
      transaction_id: kycData?.transaction_id
    }
    dispatch(fetchOnlineOtpKyc(dataToSend))
  }
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  return (
    <>

      <div className="KYC_modal_main_div">
        <Modal
          show={showKyc}
          onHide={() => handleCloseKyc(false)}
          className="KYC_modal bottom-modal"
          centered={false}

        >

          {!settingData?.offLineKyc && !settingData?.onLineKyc ? <p>Kyc Services Are Close For SomeTimes.</p> : <ul
            className="nav nav-tabs kyc_tabs"
            id="myTab"
            role="tablist"
            style={{ justifyContent: "center" }}
          >
            {settingData?.onLineKyc && <li className="nav-item mr-2" role="presentation">
              <button
                className={`nav-link ${activeTab === "informative" ? "active" : ""
                  } tabs`}
                onClick={() => handleTabChange("informative")}
              >
                Online KYC
              </button>
            </li>}
            {settingData?.offLineKyc && <li className="nav-item" role="presentation">
              <button
                className={`nav-link ${activeTab === "game" ? "active" : ""
                  } tabs`}
                onClick={() => handleTabChange("game")}
              >
                Offline KYC
              </button>
            </li>}
          </ul>}

          <div className="tab-content" id="myTabContent">
            {settingData?.onLineKyc && <div
              className={`tab-pane fade  m-3 ${activeTab === "informative" ? "show active" : ""
                }`}
              id="informative"
              role="tabpanel"
              aria-labelledby="informative-tab"
            >
              <div className="input-group input-group-sm mb-1 ">
                <label className="commaon_label">
                  Enter your Aadhar Number
                </label>
                <input
                  type="text"
                  onChange={(e) => setNumber(e.target.value)}
                  className="commaon_input_box"
                  aria-describedby="basic-addon1"
                  required
                />
                <label className="commaon_label">Enter your Email</label>
                <input
                  type="email"
                  onChange={(e) => setEmail(e.target.value)}
                  className="commaon_input_box"
                  aria-describedby="basic-addon1"
                  required
                />
                {!otpStatus &&
                  <div className="send_otp_btn">
                    <button onClick={onLineKyc}>Send OTP</button>
                  </div>}
              </div>
              {otpStatus && <div className="input-group input-group-sm mb-1">
                <label className="commaon_label">Enter OTP</label>
                <input
                  type="number"
                  onChange={(e) => setOtp(e.target.value)}
                  className="commaon_input_box"
                  aria-describedby="basic-addon1"
                />
                {/* <div className="pl-2 text-center">
                  <button onClick={handleOtpKyc}>Submit OTP</button>
                </div> */}

                <div className="send_otp_btn d-flex justify-content-between">
                  <button onClick={handleOtpKyc}>Submit OTP</button>
                  <button variant="secondary" style={{ backgroundColor: "#eb2f2f" }} onClick={() => handleCloseKyc(false)}>
                    Close
                  </button>
                </div>
              </div>}

            </div>}

            {settingData?.offLineKyc && <div
              className={`tab-pane fade m-3 ${activeTab === "game" ? "show active" : ""
                }`}
              id="game"
              role="tabpanel"
              aria-labelledby="game-tab"
            >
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
                  <label className="commaon_label">Enter DOB</label>

                  <input
                    type="date"
                    onChange={(e) => setDOB(e.target.value)}
                    className="commaon_input_box"
                    aria-label="Sizing example input"
                    aria-describedby="inputGroup-sizing-sm"
                  />
                </div>


                <div className="input-group input-group-sm mb-1">

                  <select
                    onChange={(e) => setGender(e.target.value)}
                    className="commaon_input_box"
                    aria-label="Sizing example input"
                    aria-describedby="inputGroup-sizing-sm"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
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
                  {/* <label className="commaon_label">Enter your Email</label> */}
                  <input
                    placeholder="Enter your Email"
                    type="email"
                    onChange={(e) => setEmail(e.target.value)}
                    className="commaon_input_box"
                    aria-label="Sizing example input"
                    aria-describedby="inputGroup-sizing-sm"
                  />
                </div>
                <div className="input-group input-group-sm mb-1">
                  {/* <label className="commaon_label">Enter Address</label> */}
                  <input
                    placeholder="Enter Address"
                    type="text"
                    onChange={(e) => setAddress(e.target.value)}
                    className="commaon_input_box"
                    aria-label="Sizing example input"
                    aria-describedby="inputGroup-sizing-sm"
                  />
                </div>
                <div className="input-group input-group-sm mb-1">
                  <label className="commaon_label">Front Image</label>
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
                  <label className="commaon_label">Back Image</label>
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

                <div className="send_otp_btn d-flex justify-content-between">
                  <button disabled={loading} onClick={offLineKyc}>{!loading ? 'Submit' : 'Wait...'}</button>
                  <button variant="secondary" style={{ backgroundColor: "#eb2f2f" }} onClick={() => handleCloseKyc(false)}>
                    Close
                  </button>
                </div>

              </div>
            </div>}
          </div>

          {/* <Modal.Footer>
            <Button variant="secondary" onClick={() => handleCloseKyc(false)}>
              Close
            </Button>
          </Modal.Footer> */}
        </Modal>
      </div>
      {showPopup && < CustomPopup msg={errorState} setShowPopup={setShowPopup} successState={true} />}

    </>
  );
};

export default KycModel;




