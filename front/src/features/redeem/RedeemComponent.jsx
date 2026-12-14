import React, { useEffect, useState } from "react";
import { MdOutlineKeyboardBackspace } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { fetchPanKycSubmit } from "./referalApi";
import CustomPopup from "../../components/CustomPopup";
const RedeemComponent = ({ socket, liveUsers }) => {
  const userId = localStorage.getItem("udata");
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent,
  );
  const settingData = websiteSetting?.data || websiteSetting;
  const dispatch = useDispatch();
  const reedem = useSelector((state) => state.userReferalReedemSlice);
  const { isReferalReedemLoading } = reedem;
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  const submitPanKyc = () => {
    const formdata = new FormData();
    formdata.append("Name", userName);
    formdata.append("FatherName", fatherName);
    formdata.append("DOB", dob);
    formdata.append("Gender", gender);
    formdata.append("Number", panNumber);
    formdata.append("docs", files);

    dispatch(fetchPanKycSubmit(formdata));
    handleClose();
  };

  const [amount, setAmount] = useState(null);
  // const [settingData, setsettingData] = useState(null)
  const [userProfileData, setUserProfileData] = useState(null);

  const referalRefemApi = () => {
    if (!amount) {
      setErrorState("Please Enter Amount");
      setShowPopup(true);
      setSuccessState(false);
    } else if (amount < settingData?.refRedeemMin) {
      setErrorState(`Minimum amount is ${settingData?.refRedeemMin}`);
      setShowPopup(true);
      setSuccessState(false);
    } else if (amount > settingData?.refRedeemMax) {
      setErrorState(`Maximum amount is ${settingData?.refRedeemMax}`);
      setShowPopup(true);
      setSuccessState(false);
    } else {
      socket.emit("referalRedeem", userId, { amount });
      socket.on("setReferalRedeem", (res) => {
        if (res?.status) {
          setAmount(); // clear the amount input
          setShowPopup(true);
          setSuccessState(true);
          setErrorState("Successfully Redeemed");
        } else {
          setErrorState(res?.msg);
          setShowPopup(true);
          setSuccessState(false);
        }
      });
    }
  };

  useEffect(() => {
    // socket.emit('settingDataList', null);
    socket.emit("getUserProfile", userId);
  }, [liveUsers]);

  useEffect(() => {
    // socket.on('setsettingDataList', (res) => {
    //     setsettingData(res?.data[0])
    // });
    socket.on("setUserProfile", (res) => {
      setUserProfileData(res?.data);
    });
  }, [socket]);
  const handleRefReedemChange = (e) => {
    setAmount(e.target.value);
  };

  const [userName, setUserName] = useState(null);
  const [fatherName, setFatherName] = useState(null);
  const [panNumber, setPanNumber] = useState(null);
  const [dob, setDob] = useState(null);
  const [files, setFiles] = useState(null);
  const [gender, setGender] = useState(null);

  return (
    <>
      <div className="landing_page_main other_page_main">
        <div className="page_heading_div">
          <h2 className="mb-3">Redeem your refer balance </h2>
          <p>
            TDS (5%) Will Be Deducted After Annual Referral Earning Of{" "}
            <img
              src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
              className="img-fluid rk_coin"
            />{" "}
            15,000.
          </p>
        </div>
        <div className="redeem_box_main">
          <div className="form-group">
            <label>Enter Amount</label>
            <input
              type="text"
              className="form-control common_input_box"
              placeholder="Enter Amount"
              inputMode="numeric"
              value={amount}
              onChange={handleRefReedemChange}
            />
          </div>

          <div className="redeem_limit">
            <p>
              Min: {settingData?.refRedeemMin}, Max: {settingData?.refRedeemMax}
            </p>
          </div>
        </div>
        <div className="money_added_div">
          <p>Money Will Be Added To NCR-Fun Coin.</p>
        </div>
        {amount &&
        amount > 9999 &&
        (userProfileData?.pan_kyc !== "verified" ||
          userProfileData?.pan_kyc !== "pending" ||
          userProfileData?.pan_kyc === "reject") ? (
          <Button className="Redeem_btn" onClick={handleShow}>
            PAN KYC
          </Button>
        ) : userProfileData?.pan_kyc === "pending" ? (
          <div className="Redeem_btn">
            <button>Pan Kyc Pending</button>
          </div>
        ) : (
          <div className="Redeem_btn" onClick={referalRefemApi}>
            <button>{isReferalReedemLoading ? "Wait..." : "Redeem"}</button>
          </div>
        )}
      </div>

      {/* PAN KYC modal */}
      <Modal
        show={show}
        onHide={handleClose}
        className="KYC_modal bottom-modal"
        centered={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>PAN Card Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <div className="input-group input-group-sm mb-1 ">
              <label className="commaon_label">Enter your Name</label>
              <input
                type="text"
                //   onChange={(e) => setNumber(e.target.value)}
                className="commaon_input_box"
                aria-describedby="basic-addon1"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>
            <div className="input-group input-group-sm mb-1 ">
              <label className="commaon_label">Enter Father Name</label>
              <input
                type="text"
                //   onChange={(e) => setNumber(e.target.value)}
                className="commaon_input_box"
                aria-describedby="basic-addon1"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                required
              />
            </div>
            <div className="input-group input-group-sm mb-1 ">
              <label className="commaon_label">Enter your PAN Number</label>
              <input
                type="text"
                //   onChange={(e) => setNumber(e.target.value)}
                className="commaon_input_box"
                aria-describedby="basic-addon1"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value)}
                required
              />
            </div>
            <div className="input-group input-group-sm mb-1 ">
              <label className="commaon_label w-100">Select Gender</label>
              <select
                class="form-select commaon_input_box"
                aria-label="Default select example"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option> Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="input-group input-group-sm mb-1 ">
              <label className="commaon_label">Enter DOB</label>
              <input
                type="date"
                //   onChange={(e) => setNumber(e.target.value)}
                className="commaon_input_box"
                aria-describedby="basic-addon1"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
              />
            </div>

            <div className="input-group input-group-sm mb-1">
              <label className="commaon_label">Front Image</label>
              <input
                className="commaon_input_box"
                id="frontPhoto"
                name="frontPhoto"
                // onChange={(e) => setFront(e.target.files[0])}
                type="file"
                accept="image/*"
                onChange={(e) => setFiles(e.target.files[0])}
                required
                aria-label="Sizing example input"
                aria-describedby="inputGroup-sizing-sm"
              />
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={submitPanKyc}>
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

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

export default RedeemComponent;
