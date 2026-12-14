import React, { useState, useEffect } from "react";
import { fetchReqMannualDeposit } from "./addCaseApi";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { imageBaseUrl } from "../../utils/helperFunction";
import Swal from "sweetalert2";
const ManualDeposit = ({ socket, size }) => {
    const websiteSetting = useSelector(state => state?.commonSlice?.wenSettingContent);
    const settingList = websiteSetting?.data
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [utrNumber, setUtrNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  // const [settingList, setSettingList] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // useEffect(() => {
  //   socket.emit("settingList", null);
  // }, [size]);
  // useEffect(() => {
  //   socket.on("setSettingList", (res) => {
  //     setSettingList(res?.data[0]);
  //   });
  // }, [socket]);
  const handleUtrChange = (e) => {
    setUtrNumber(e.target.value);
  };
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    if (file) {
      reader.readAsDataURL(file);
    }
  };
  const handleDeposit = () => {
    setLoading(true);
    if (!amount) {
      Swal.fire({
        title: "amount is required",
        icon: "error",
        confirmButtonText: "OK",
      });
    } else if (!utrNumber) {
      Swal.fire({
        title: "utr number is required",
        icon: "error",
        confirmButtonText: "OK",
      });
    } else if (amount < settingList?.depositlimitMin) {
      Swal.fire({
        title: `amount must be greater than ${settingList?.depositlimitMin}`,
        icon: "error",
        confirmButtonText: "OK",
      });
      setLoading(false);
    } else if (amount > settingList?.depositlimitMax) {
      Swal.fire({
        title: `amount must be less than ${settingList?.depositlimitMax}`,
        icon: "error",
        confirmButtonText: "OK",
      });
      setLoading(false);
    } else {
      let payload = {
        amount: amount,
        utr_number: utrNumber,
      };
      dispatch(fetchReqMannualDeposit(payload)).then((res) => {
        if (res?.payload?.status) {
          setTimeout(() => {
            setLoading(false);
          }, 2000);
          Swal.fire({
            title: "Request Succesfully Deposit",
            icon: "success",
            confirmButtonText: "OK",
          });
          navigate("/home");
        } else {
          setTimeout(() => {
            setLoading(false);
          }, 2000);
          Swal.fire({
            title: res?.payload?.msg,
            icon: "error",
            confirmButtonText: "OK",
          });
          // navigate("/home")
        }
      });
    }
  };

  // const copyToClipboard = () => {
  //     navigator.clipboard.writeText('7878873643-2@ybl').then(() => {
  //         Swal.fire({
  //             title: 'Copied',
  //             icon: "success",
  //             // confirmButtonText: 'OK'
  //         })
  //     }).catch(err => {
  //         console.error('Could not copy text: ', err);
  //     });
  // };
  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(settingList?.mannualUpi)
      .then(() => {
        Swal.fire({
          title: "Copied",
          icon: "success",
          // confirmButtonText: 'OK'
        });
      })
      .catch((err) => {
        console.error("Could not copy text: ", err);
      });
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  return (
    <>
      <div className="landing_page_main other_page_main">
        <div className="page_heading_div">
          <h2>Enter details here</h2>
          {console.log(settingList,"settingWallet")}
          {settingList?.bankDetailShow && (
            <div className="">
              <div className="site_message_main mt-3">
                <p>
                  नोट : अगर आप बैंक डायरेक्ट बैंक अकाउंट नंबर से पेमेंट /
                  डिपाजिट करना चाहते है तो  Bank Detail बटन पर क्लिक करे
                  और कोई समस्या है तो आप help support number 7296853953 WhatsApp
                  9602263853 पर कॉल करे
                </p>
              </div>

              <button
                disabled={loading}
                className="btn btn-primary mb-1"
                onClick={openModal}
              >
                Bank Detail
              </button>
            </div>
          )}
        </div>
        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3 style={{ font: "bold" }}>Bank Details</h3>
              <h5>
                Account Number: <span>{settingList?.accountNumber}</span>
              </h5>
              <h4>
                Account Holder Name: <span>{settingList?.accountHolder}</span>
              </h4>
              <h4>
                IFSC Code: <span>{settingList?.ifscCode}</span>
              </h4>
              <button className="btn btn-secondary mt-3" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        )}
        <div className="scanner_code_main_div">
          <div className="qr_code_div">
            <img
              src={`${imageBaseUrl}${settingList?.qrCodeImage}`}
              className="img-fluid"
            />
            {settingList?.mannualUpi && (
              <>
                <div>{settingList?.mannualUpi}</div>
                <span
                  onClick={copyToClipboard}
                  style={{
                    cursor: "pointer",
                    color: "blue",
                    textDecoration: "underline",
                  }}
                >
                  COPY
                </span>
              </>
            )}
          </div>
          <div className="payemnt_proof_main_div mt-3">
            <div className="input-group input-group-sm mb-1">
              <label className="commaon_label">Enter Amount</label>
              <input
                type="text"
                className="commaon_input_box"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="input-group input-group-sm mb-1">
              <label className="commaon_label">Enter UTR Number</label>
              <input
                type="text"
                className="commaon_input_box"
                placeholder="Enter UTR Number "
                value={utrNumber}
                onChange={handleUtrChange}
              />
            </div>
          </div>
          <div className="text-center">
            <button
              disabled={loading}
              className="btn btn-primary mb-1"
              onClick={handleDeposit}
            >
              {loading ? "Wait..." : "Deposit"}
            </button>
          </div>

          <div className="site_message_main mt-3">
            <p>
              नोट लगे हुए Qr और यूपीआई आईडी पर ही पेमेंट करना है अगर अन्य QR or
              UPI id पे पेमेंट करोगे तो पेमेंट एड नहीं होगा हम सिस्टम पर Qr OR
              UPI आईडी चेंज करते रहते है अतः आप रिफ्रेश करके Qr or UPI ID जांच
              ले और डिपाजिट करने में कोई समस्या है तो आप help support number
              7296853953 WhatsApp 9602263853 पर कॉल क
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ManualDeposit;
