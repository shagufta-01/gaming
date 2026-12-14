import React, { useEffect, useState } from "react";
import { CiBank } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchGateWaySetting } from "../../components/commonApis/commonApi";
import { updateProfile } from "../profile/profileAPI";
import { fetchRazWithdrawReq } from "./walletApi";
import { toast } from "react-hot-toast";

/* ---------- Cloudinary (client-only unsigned) ---------- */
/* 1) Create an Unsigned upload preset in Cloudinary (e.g., ludo_preset)
   2) Put your cloud name below
*/
const CLOUD_NAME = "dkmyymkim"; // <- your cloud name
const UPLOAD_PRESET = "ludo_preset"; // <- your unsigned preset
const CLOUD_FOLDER = "qr-codes"; // (optional) folder

function uploadToCloudinary(file, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", UPLOAD_PRESET);
    if (CLOUD_FOLDER) fd.append("folder", CLOUD_FOLDER);

    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`
    );
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && typeof onProgress === "function") {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            url: res.secure_url,
            public_id: res.public_id,
          });
        } else {
          reject(new Error(res?.error?.message || "Upload failed"));
        }
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(fd);
  });
}
/* ------------------------------------------------------- */

const WithdrawalOptionsComponent = ({ socket, liveUsers }) => {
  const navigate = useNavigate();
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent
  );
  const settingList = websiteSetting?.data || websiteSetting;
  const userId = localStorage.getItem("userId");
  const walletState = useSelector((state) => state.walletSlice);

  const [userProfileData, setuserProfileData] = useState();
  const [gateWaySettingList, setGateWaySettingList] = useState();

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchGateWaySetting());
  }, [dispatch]);

  useEffect(() => {
    socket.emit("getUserProfile", userId);
    socket.emit("gateWaySettingList", null);
  }, [userId, liveUsers, socket]);

  useEffect(() => {
    socket.on("setUserProfile", (data) => setuserProfileData(data.data));
    socket.on("setGateWaySettingList", (data) =>
      setGateWaySettingList(data.data)
    );
  }, [socket, userId]);

  // visibility and type
  const [banktrfVisible, setBanktrfVisible] = useState(true);
  const [showBnkTrfEditButton, setShowBnkTrfEditButton] = useState(false);
  // 'banktransfer' | 'upitransfer' | 'qrtransfer'
  const [type, setType] = useState(null);

  // common inputs
  const [coinValue, setCoinValue] = useState("");
  const [emergency, setEmergency] = useState(false);

  // bank inputs
  const [accHolder, setAccHolder] = useState("");
  const [accNumber, setAccNumber] = useState("");
  const [accNumConfirm, setAccNumConfirm] = useState("");
  const [ifsc, setIfsc] = useState("");

  // upi inputs (also reused by QR)
  const [upiNumber, setUpiNumber] = useState("");
  const [upiNumConfirm, setUpiNumConfirm] = useState("");

  // qr-specific
  const [qrName, setQrName] = useState(""); // display/recipient name
  const [qrImageUrl, setQrImageUrl] = useState(""); // uploaded cloud URL
  const [qrUploadProgress, setQrUploadProgress] = useState(0);
  const [qrUploading, setQrUploading] = useState(false);

  // ---------- NEW: amount-based enable/disable flags ----------

  const minLimit = Number(settingList?.withdrawalLimitMin || 0);
  const amountNum = Number(coinValue);
  const hasValidAmount = !Number.isNaN(amountNum) && amountNum >= minLimit;

  const disableAllOptions = !hasValidAmount; // disable if amount empty OR < min limit
  const disableUpiQrOptions = hasValidAmount && amountNum > 100000;

  const handleOptionClick = (nextType, isDisabled) => {
    if (isDisabled) {
      if (Number(amountNum) < minLimit) {
        return toast.error(`Minimum withdrawal amount is ${minLimit}`);
      }
      if (!hasValidAmount) {
        return toast.error("Please enter a valid amount first.");
      }
      if (nextType !== "banktransfer" && disableUpiQrOptions) {
        return toast.error(
          "For amounts above 1000, only Bank Transfer is available."
        );
      }
      return;
    }
    toggleVisibility(nextType);
  };
  // ------------------------------------------------------------

  const toggleVisibility = (nextType) => {
    setBanktrfVisible(false);
    setType(nextType);
    setShowBnkTrfEditButton(true);

    // Prefill
    setAccHolder(userProfileData?.holder_name || "");
    setAccNumber(userProfileData?.account_number || "");
    setAccNumConfirm("");
    setIfsc(userProfileData?.ifsc_code || "");

    setUpiNumber(userProfileData?.upi_id || "");
    setUpiNumConfirm("");

    // QR fields: try to prefill from profile if exists
    setQrName("");
    setQrImageUrl("");
  };

  const showOldDiv = () => {
    setBanktrfVisible(true);
    setType(null);
    setShowBnkTrfEditButton(false);
  };

  const withinLimits = (amt) => {
    const min = Number(settingList?.withdrawalLimitMin || 0);
    const max = Number(
      settingList?.withdrawalLimitMax || Number.MAX_SAFE_INTEGER
    );
    const n = Number(amt);
    return !Number.isNaN(n) && n >= min && n <= max;
  };

  const handleQrFile = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
      "image/heic",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload an image file (jpg/png/webp/gif/avif/heic).");
      return;
    }

    try {
      setQrUploading(true);
      setQrUploadProgress(0);
      const res = await uploadToCloudinary(file, setQrUploadProgress);
      setQrImageUrl(res.url);
      toast.success("QR image uploaded.");
    } catch (err) {
      toast.error(err.message || "QR upload failed");
    } finally {
      setQrUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.dismiss();

    // Bank validations
    if (type === "banktransfer") {
      if (!accHolder || !accNumber || !accNumConfirm || !ifsc || !coinValue) {
        return toast.error("All fields are required");
      }
      if (accNumber !== accNumConfirm) {
        return toast.error(
          "Account Number and Confirm Account Number do not match"
        );
      }
    }

    // UPI validations
    if (type === "upitransfer") {
      if (!upiNumber || !upiNumConfirm || !coinValue) {
        return toast.error("All fields are required");
      }
      if (upiNumber !== upiNumConfirm) {
        return toast.error("UPI ID and Confirm UPI ID do not match");
      }
    }

    // QR validations
    if (type === "qrtransfer") {
      if (!qrName || !qrImageUrl || !coinValue) {
        return toast.error("Please provide Name, QR Image and Amount");
      }
      if (qrUploading) {
        return toast.error("Please wait for the QR image to finish uploading");
      }
  if (!qrImageUrl) {
    return toast.error("QR upload is mandatory");
}
    }

    if (!withinLimits(coinValue)) {
      return toast.error(
        `Min amount ${settingList?.withdrawalLimitMin}, max amount ${settingList?.withdrawalLimitMax}`
      );
    }

    // Build profile update payload
    const payloadBank = {
      holder_name: accHolder,
      type,
      account_number: accNumber,
      ifsc_code: ifsc,
      upi_id: upiNumber,
      bankDetails: true,
      isManualWithdraw: true,
    };

    const payloadUPI = {
      type,
      upi_id: upiNumber,
      bankDetails: true,
      isManualWithdraw: true,
    };

    const payloadQR = {
      type, // 'qrtransfer'
      qr_name: qrName,
      qr_image: qrImageUrl, // cloud URL
      bankDetails: true,
      isManualWithdraw: true,
    };

    const profilePayload =
      type === "banktransfer"
        ? payloadBank
        : type === "upitransfer"
        ? payloadUPI
        : payloadQR;

    // Withdraw request payload
    const withdrawPayload = {
      amount: coinValue,
      method: type, // includes 'qrtransfer'
      payment_gatway: "MYPAY",
      emergencyWithdraw: emergency ? false : false,
    };

    dispatch(updateProfile(profilePayload)).then((res) => {
      if (res?.payload?.status) {
        dispatch(fetchRazWithdrawReq(withdrawPayload)).then((res2) => {
          if (res2?.payload?.status) {
            toast.success(res2?.payload?.msg);
            navigate("/wallet");
          } else {
            toast.error(res2?.payload?.msg);
            navigate("/wallet");
          }
        });
      } else {
        toast.error(res?.payload?.msg);
      }
    });
  };

  const isTrue = (v) => v === true || v === "true";

  return (
    <>
      {userProfileData ? (
        <>
          <div className="landing_page_main other_page_main">
            {userProfileData?.verified === "verified" ? (
              <>
                {isTrue(gateWaySettingList?.payWizePayoutActive) && (
                  <div
                    className="page_heading_div"
                    style={{ display: banktrfVisible ? "block" : "none" }}
                  >
                    <h2 className="mb-2">Choose Withdrawal Option</h2>

                    {/* Amount + Bulb indicator row */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        gap: 16,
                        textAlign: "left",
                      }}
                    >
                      {/* Amount form (left) */}
                      <div
                        className="form-group support_main_box mt-3"
                        style={{ maxWidth: 420, flex: "0 1 420px" }}
                      >
                        <label>Amount to Withdraw</label>
                        <b style={{ display: "block", color: "red" }}>
                          Minimum Amount {settingList?.withdrawalLimitMin}
                        </b>
                        <div style={{ position: "relative" }}>
                          <input
                            type="number"
                            className="form-control common_input_box"
                            placeholder="Enter amount"
                            value={coinValue}
                            onChange={(e) => setCoinValue(e.target.value)}
                            style={{
                              paddingRight: "50px", // space for bulb
                            }}
                          />

                          {/* Bulb inside input */}
                          <img
                            src={
                              !hasValidAmount
                                ? "/images/bulbon.png"
                                : "/images/bulboff.png"
                            }
                            alt="bulb"
                            style={{
                              position: "absolute",
                              right: "8px",
                              top: "50%",
                              transform: "translateY(-50%) rotate(180deg)", // ✅ rotated upside down
                              height: "100%", // match input height ratio
                              pointerEvents: "none", // avoid clicking issues
                            }}
                          />
                        </div>
                        <small className="text-white d-block mt-1">
                          Minimum {minLimit} required to enable options.
                          {amountNum > 1000
                            ? " UPI/QR disabled above 1000."
                            : ""}
                        </small>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bank transfer option */}
                {isTrue(settingList?.isBankWithdrawal) && (
                  <div
                    className={`Withdrawal_Option_main_box ${
                      disableAllOptions ? "disabled" : ""
                    }`}
                  >
                    <div
                      className="support_main_box"
                      style={{ display: banktrfVisible ? "block" : "none" }}
                      onClick={() =>
                        handleOptionClick("banktransfer", disableAllOptions)
                      }
                      aria-disabled={disableAllOptions}
                    >
                      <div className="wallet_box_main">
                        <div className="wallet_box_main_inner">
                          <div className="wallet_box_sub_inner">
                            {/* <div className="user_other_details_img_box bg_one">
                              <CiBank className="icons" />
                            </div> */}
                            <div className="user_other_details_box">
                              <h4>Bank Transfer</h4>
                            </div>
                          </div>
                        </div>
                        <ul>
                          <li>
                            Minimum withdrawal {settingList?.withdrawalLimitMin}
                            .
                          </li>
                          <li>Instant withdrawal within 30 sec.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* UPI transfer option */}
                {isTrue(settingList?.isUpiWithdrawal) && (
                  <div
                    className={`Withdrawal_Option_main_box ${
                      disableAllOptions || disableUpiQrOptions ? "disabled" : ""
                    }`}
                  >
                    <div
                      className="support_main_box"
                      style={{ display: banktrfVisible ? "block" : "none" }}
                      onClick={() =>
                        handleOptionClick(
                          "upitransfer",
                          disableAllOptions || disableUpiQrOptions
                        )
                      }
                      aria-disabled={disableAllOptions || disableUpiQrOptions}
                    >
                      <div className="wallet_box_main">
                        <div className="wallet_box_main_inner">
                          <div className="wallet_box_sub_inner">
                            {/* <div className="user_other_details_img_box bg_one">
                              <CiBank className="icons" />
                            </div> */}
                            <div className="user_other_details_box">
                              <h4>UPI Transfer</h4>
                            </div>
                          </div>
                        </div>
                        <ul>
                          <li>
                            Minimum withdrawal {settingList?.withdrawalLimitMin}
                            .
                          </li>
                          <li>Instant withdrawal within 30 sec.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* QR Code transfer option */}
                {(settingList?.isQrWithdrawal !== undefined ||
                  isTrue(settingList?.isQrWithdrawal)) && (
                  <div
                    className={`Withdrawal_Option_main_box ${
                      disableAllOptions || disableUpiQrOptions ? "disabled" : ""
                    }`}
                  >
                    <div
                      className="support_main_box"
                      style={{ display: banktrfVisible ? "block" : "none" }}
                      onClick={() =>
                        handleOptionClick(
                          "qrtransfer",
                          disableAllOptions || disableUpiQrOptions
                        )
                      }
                      aria-disabled={disableAllOptions || disableUpiQrOptions}
                    >
                      <div className="wallet_box_main">
                        <div className="wallet_box_main_inner">
                          <div className="wallet_box_sub_inner">
                            {/* <div className='user_other_details_img_box bg_one'>
                          <CiBank className='icons' />
                        </div> */}
                            <div className="user_other_details_box">
                              <h4>QR Code Transfer</h4>
                            </div>
                          </div>
                        </div>
                        <ul>
                          <li>
                            Upload your QR image every time before withdrawal.
                          </li>
                          <li>
                            Minimum withdrawal {settingList?.withdrawalLimitMin}
                            .
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {settingList?.withdrawMsg && (
                  <div className="site_message_main">
                    <p>{settingList?.withdrawMsg}</p>
                  </div>
                )}
              </>
            ) : userProfileData?.verified === "pending" ? (
              <div className="comp_kyc_div pending_kyc_div">
                Your KYC is pending Please wait...
              </div>
            ) : (
              <Link to="/kyc" className="comp_kyc_div">
                Complete your KYC Before Withdrawal
              </Link>
            )}

            {/* Forms section */}
            {!banktrfVisible &&
              isTrue(gateWaySettingList?.payWizePayoutActive) && (
                <>
                  {!showBnkTrfEditButton && (
                    <button
                      onClick={showOldDiv}
                      className="choose_another_option"
                    >
                      Choose another Option
                    </button>
                  )}

                  {/* Bank form */}
                  {isTrue(settingList?.isBankWithdrawal) &&
                    type === "banktransfer" && (
                      <div className="Bank_transfer_details_main_div">
                        <h3>बैंक डिटेल्स सावधानी से भरें…</h3>
                        <form>
                          <div className="form-group">
                            <label>Account holder name </label>
                            <input
                              type="text"
                              className="form-control common_input_box"
                              placeholder="Account holder name"
                              value={accHolder}
                              onChange={(e) => setAccHolder(e.target.value)}
                              // readOnly={userProfileData?.isBankEdit}
                            />
                          </div>
                          <div className="form-group">
                            <label>Account number</label>
                            <input
                              type="text"
                              className="form-control common_input_box"
                              placeholder="Account number"
                              value={accNumber}
                              onChange={(e) => setAccNumber(e.target.value)}
                              // readOnly={userProfileData?.isBankEdit}
                            />
                          </div>
                          <div className="form-group">
                            <label>Confirm account number</label>
                            <input
                              type="text"
                              className="form-control common_input_box"
                              placeholder="Confirm account number"
                              value={accNumConfirm}
                              onChange={(e) => setAccNumConfirm(e.target.value)}
                            />
                          </div>
                          <div className="form-group">
                            <label>IFSC code</label>
                            <input
                              type="text"
                              className="form-control common_input_box"
                              placeholder="IFSC code"
                              value={ifsc}
                              onChange={(e) => setIfsc(e.target.value)}
                              // readOnly={userProfileData?.isBankEdit}
                            />
                          </div>
                          <div className="form-group">
                            <label>Coin</label>
                            <input
                              type="number"
                              readOnly
                              className="form-control common_input_box"
                              placeholder="Coin"
                              value={coinValue}
                              onChange={(e) => setCoinValue(e.target.value)}
                            />
                          </div>

                          <div className="withdrawal_button_div">
                            <button
                              disabled={walletState?.withdrawLoading}
                              onClick={handleSubmit}
                            >
                              {walletState?.withdrawLoading
                                ? "WAIT"
                                : "WITHDRAW"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                  {/* UPI form */}
                  {type === "upitransfer" &&
                    isTrue(settingList?.isUpiWithdrawal) && (
                      <div className="Bank_transfer_details_main_div">
                        <h3>UPI आईडी ध्यान से भरें…</h3>
                        <form>
                          <div className="form-group">
                            <label>UPI ID</label>
                            <input
                              type="text"
                              className="form-control common_input_box"
                              placeholder="example@upi"
                              value={upiNumber}
                              onChange={(e) => setUpiNumber(e.target.value)}
                              // readOnly={userProfileData?.isBankEdit}
                            />
                          </div>
                          <div className="form-group">
                            <label>Confirm UPI ID</label>
                            <input
                              type="text"
                              className="form-control common_input_box"
                              placeholder="Confirm example@upi"
                              value={upiNumConfirm}
                              onChange={(e) => setUpiNumConfirm(e.target.value)}
                            />
                          </div>
                          <div className="form-group">
                            <label>Coin</label>
                            <input
                              type="number"
                              readOnly
                              className="form-control common_input_box"
                              placeholder="Coin"
                              value={coinValue}
                              onChange={(e) => setCoinValue(e.target.value)}
                            />
                          </div>

                          <div className="withdrawal_button_div">
                            <button
                              disabled={walletState?.withdrawLoading}
                              onClick={handleSubmit}
                            >
                              {walletState?.withdrawLoading
                                ? "WAIT"
                                : "WITHDRAW"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                  {/* QR form (Name + Image + Preview) */}
                  {type === "qrtransfer" && (
                    <div className="Bank_transfer_details_main_div">
                      <h3>
                        अपना QR विवरण जोड़ें (एक बार सेव करने के बाद अगली बार
                        स्वतः दिखेगा):
                      </h3>
                      <form>
                        <div className="form-group">
                          <label>Receiver / Account Name</label>
                          <input
                            type="text"
                            className="form-control common_input_box"
                            placeholder="e.g., Ravi Sharma"
                            value={qrName}
                            onChange={(e) => setQrName(e.target.value)}
                          />
                        </div>

                        {/* Styled QR upload area */}
                        <div className="form-group">
                          <label>QR Image</label>
                          <div className="qr-upload-wrapper">
                            <input
                              id="qrUpload"
                              type="file"
                              accept="image/*"
                              onChange={handleQrFile}
                              hidden
                            />
                            <label
                              htmlFor="qrUpload"
                              className="qr-upload-label"
                            >
                              <span className="qr-upload-icon">📤</span>
                              {qrImageUrl
                                ? "Change QR"
                                : "Upload QR"}
                            </label>
                            {qrUploading && (
                              <div className="qr-progress">
                                Uploading… {qrUploadProgress}%
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Preview */}
                        {qrImageUrl && (
  <div className="qr-preview">
    <p className="mb-2">Preview:</p>
    <img
      src={qrImageUrl}
      alt="QR Preview"
      className="qr-preview-img"
    />
  </div>
)}

                        <div className="form-group mt-3">
                          <label>Coin</label>
                          <input
                            type="number"
                            readOnly
                            className="form-control common_input_box"
                            placeholder="Coin"
                            value={coinValue}
                            onChange={(e) => setCoinValue(e.target.value)}
                          />
                        </div>

                        <div className="withdrawal_button_div">
                          <button
                            disabled={
                              walletState?.withdrawLoading || qrUploading
                            }
                            onClick={handleSubmit}
                          >
                            {walletState?.withdrawLoading || qrUploading
                              ? "WAIT"
                              : "WITHDRAW"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </>
              )}
          </div>

          {/* Optional styles for disabled state */}
          <style>{`
        .Withdrawal_Option_main_box.disabled { opacity: 0.5; }
        .Withdrawal_Option_main_box[aria-disabled="true"] .support_main_box,
        .Withdrawal_Option_main_box.disabled .support_main_box { cursor: not-allowed; }
      `}</style>
        </>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignContent: "center",
            alignItems: "center",
            fontWeight: "bold",
            marginTop: "50px",
            fontSize: "22px",
            color: "red",
          }}
        >
          Please refresh the page if data is not available
        </div>
      )}
    </>
  );
};

export default WithdrawalOptionsComponent;
