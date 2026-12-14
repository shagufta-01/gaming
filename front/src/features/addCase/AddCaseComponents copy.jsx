import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAddCaseSabPaisa,
  fetchRazorpayDeposit,
  fetchKvmpayIn,
  fetchIOPpayIn,
  fetchReqMannualDeposit,
  createOrderBustoApi,
  generatePayRequestApi,
  generatePayIMBRequestApi,
} from "./addCaseApi";
import toast from "react-hot-toast";
import SabPaisaGateWay from "./sabPaisaGateWay";
import Modal from "react-bootstrap/Modal";
import Cookies from "js-cookie";
import { imageBaseUrl } from "../../utils/helperFunction";
import Swal from "sweetalert2";
import { MdOutlineContentCopy } from "react-icons/md";
import { settingWebsite } from "../../components/commonApis/commonSlice";
const AddCaseComponents = ({ socket, liveUsers }) => {
  const selector = useSelector((state) => state.addCaseContentSlice);
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent,
  );
  const settingList = websiteSetting?.data || websiteSetting;
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [clientRefId, setClientRefId] = useState("SUBP1711615531885RKWwwwKi");
  const [clientCode, setClientCode] = useState("RADH78");
  const [transUserName, setTransUserName] = useState(
    "chetanyawebsolusoin_15176",
  );
  const [transUserPassword, setTransUserPassword] = useState("RADH78_SP15176");
  const [authkey, setAuthkey] = useState("ykf6Gl85Vp9BvEuB");
  const [authiv, setAuthiv] = useState("J6Jr307roNewUbKu");
  const [payerName, setPayerName] = useState("dilkhush");
  const [payerEmail, setPayerEmail] = useState("dk@gmail.com");
  const [payerMobile, setPayerMobile] = useState("8290971658");
  const [clientTxnId, setclientTxnId] = useState("");
  const [amount, setAmount] = useState();
  const [payerAddress, setPayerAddress] = useState("Kolkata");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [paymentType, setPaymentType] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const [openRazPayModel, setOpenRazPayModel] = useState(false);
  const [payUrlRaz, setPayUrlRaz] = useState("");

  const [amountInputValue, setAmountInputValue] = useState();
  const [selectedAmountButton, setSelectedAmountButton] = useState(null);
  const [payAmountnextBox, setPayAmountnextBox] = useState(true);
  const [showBnkTrfEditButton, setShowBnkTrfEditButton] = useState(false);

  const handleUtrChange = (e) => {
    setUtrNumber(e.target.value);
  };

  const userId = localStorage.getItem("udata");
  const [userProfileData, setUserProfileData] = useState(null);
  // const [settingList, setSettingList] = useState(null);
  const [settingKRA, setSettingKRA] = useState(null);

  useEffect(() => {
    socket.emit("userProfile", userId);
    socket.emit("settingList", null);
  }, [liveUsers]);
  useEffect(() => {
    socket.on("setSettingList", (res) => {
      dispatch(settingWebsite(res?.data[0]));
    });
  }, [socket]);

  useEffect(() => {
    let res = Cookies.get("siteCn") && JSON.parse(Cookies.get("siteCn"));
    setSettingKRA(res);
  }, []);
  useEffect(() => {
    socket?.on("setUserProfile", (res) => {
      setUserProfileData(res?.data);
    });
    // socket?.on("setSettingList", (res) => {
    //   setSettingList(res?.data[0]);
    // });
  }, [socket]);

  const handleDeposit = () => {
    setLoading(true);
    if (!amountInputValue) {
      Swal.fire({
        title: "amount is required",
        icon: "error",
        confirmButtonText: "OK",
      });
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    } else if (!utrNumber) {
      Swal.fire({
        title: "UTR number is required",
        icon: "error",
        confirmButtonText: "OK",
      });
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    } else if (utrNumber?.length !== 12) {
      Swal.fire({
        title: "UTR number should be 12 digit",
        icon: "error",
        confirmButtonText: "OK",
      });
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    } else if (amountInputValue < settingList?.depositlimitMin) {
      Swal.fire({
        title: `amount must be greater than ${settingList?.depositlimitMin}`,
        icon: "error",
        confirmButtonText: "OK",
      });
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    } else if (amountInputValue > settingList?.depositlimitMax) {
      Swal.fire({
        title: `amount must be less than ${settingList?.depositlimitMax}`,
        icon: "error",
        confirmButtonText: "OK",
      });
      setTimeout(() => {
        setLoading(false);
      }, 2000);
    } else {
      let payload = {
        amount: amountInputValue,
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

  const dispatch = useDispatch();

  function createOrderBustoFun() {
    if (!amountInputValue || amountInputValue < settingList?.depositlimitMin) {
      Swal.fire({
        title: "Error",
        text: `Min Amount ${settingList?.depositlimitMin}`,
      });
      return;
    }

    if (amountInputValue > settingList?.depositlimitMax) {
      Swal.fire({
        title: "Error",
        text: `Max Amount ${settingList?.depositlimitMax}`,
      });
      return;
    }

    setLoading(true);

    // Open a blank tab immediately (to prevent pop-up blocking in Safari)
    const newTab = window.open("", "_blank");

    dispatch(createOrderBustoApi({ amount: amountInputValue }))
      .then((res) => {
        setTimeout(() => {
          setLoading(false);
        }, 1500);

        if (res?.payload?.status && res?.payload?.data) {
          if (newTab) {
            newTab.location.href = res.payload.data; // Redirect to payment URL
          } else {
            Swal.fire({
              title: "Error",
              text: "Please allow pop-ups and try again.",
            });
          }
        } else {
          if (newTab) newTab.close(); // Close blank tab if no valid URL
          Swal.fire({
            title: "Error",
            text: "Invalid payment URL",
          });
        }
      })
      .catch((error) => {
        setLoading(false);
        if (newTab) newTab.close(); // Close tab on error
        console.error("Order creation failed:", error);
        Swal.fire({
          title: "Error",
          text: "Failed to create order. Please try again.",
        });
      });
  }

  // ============UPI Gateway===============
  const handleDeposits = () => {
    if (!amountInputValue) {
      toast.error("Enter an amount");
      return;
    }
    if (amountInputValue < settingList?.depositlimitMin) {
      toast.error(`Min Amount ${settingList?.depositlimitMin}`);
      return;
    }

    if (amountInputValue > settingList?.depositlimitMax) {
      toast.error(`Max Amount ${settingList?.depositlimitMax}`);
      return;
    }
    dispatch(generatePayRequestApi({ amount: amountInputValue }))
      .then((res) => {
        if (res?.payload?.status) {
          const { payment_url } = res.payload.data;
          // Open UPI payment URL safely
          setTimeout(() => {
            window.open(payment_url, "_blank");
          }, 500);
        } else {
          toast.error("Payment failed");
        }
      })
      .catch((error) => {
        console.error("Error generating payment request:", error);
        toast.error("Something went wrong!");
      });
  };

  // ============IMB Gateway===============
  const handleDepositsIMB = () => {
    if (!amountInputValue) {
      toast.error("Enter an amount");
      return;
    }

    if (amountInputValue < settingList?.depositlimitMin) {
      toast.error(`Min Amount ${settingList?.depositlimitMin}`);
      return;
    }

    if (amountInputValue > settingList?.depositlimitMax) {
      toast.error(`Max Amount ${settingList?.depositlimitMax}`);
      return;
    }

    dispatch(generatePayIMBRequestApi({ amount: amountInputValue }))
      .then((res) => {
        if (res?.payload?.status) {
          const { payment_url } = res.payload;

          // ✅ iPhone-safe redirect
          window.location.href = payment_url;
        } else {
          toast.error("Payment failed");
        }
      })
      .catch((error) => {
        console.error("Error generating payment request:", error);
        toast.error("Something went wrong!");
      });
  };

  const ChooseAmountHandle = (value) => {
    setAmountInputValue(value);
    setSelectedAmountButton(value);
  };

  const AmountNextButton = () => {
    toast.dismiss();

    if (
      settingKRA < settingKRA?.depositlimitMin ||
      amountInputValue < settingList?.depositlimitMin ||
      !amountInputValue
    ) {
      toast.error(`Min Amount ${settingList?.depositlimitMin}`);
    } else if (amountInputValue > settingList?.depositlimitMax) {
      toast.error(`Max Amount ${settingList?.depositlimitMax}`);
    } else {
      setPayAmountnextBox(!payAmountnextBox);
      setShowBnkTrfEditButton(!payAmountnextBox);
    }
  };

  const ChooseAmountBox = () => {
    setPayAmountnextBox(true);
    setShowBnkTrfEditButton(false);
  };

  useEffect(() => {
    if (location?.search) {
      if (
        typeof location?.search === "string" &&
        location?.search?.startsWith("?client")
      ) {
        setIsOpen(true);
      }
      if (
        typeof location?.search === "string" &&
        location?.search?.startsWith("?payer")
      ) {
        localStorage.setItem("playerDetails", location?.search);
        navigate("/result");
      }
    }
  }, [location?.search]);

  let searchCash =
    (location?.search &&
      typeof location?.search === "string" &&
      location?.search?.startsWith("?client")) ||
    (location?.search &&
      typeof location?.search === "string" &&
      location?.search?.startsWith("?payer"));

  const proceedToRazPayment = () => {
    window.location.href = payUrlRaz;
  };

  const handlePaymentChange = (e) => {
    setPaymentType(e.target.value);
  };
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

  return (
    <>
      <div className="landing_page_main other_page_main">
        {/* <div className='pages_back_btn_div'>
                    <Link to={-1}><MdOutlineKeyboardBackspace /></Link>
                </div> */}
        <div className="page_heading_div">
          <h2 className="mb-3">Add Money </h2>
          <p>
            You can add amount in your wallet from here using following methods.
          </p>
        </div>

        {/* <div className="add_balance_amount_main_div">
          <div
            className="choose_aamount_div_main"
            style={{ display: payAmountnextBox ? "block" : "none" }}
          >
            <div className="form-group">
              <label>Enter Amount</label>
              <div className="amount_input_div">
                <img src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png" className="img-fluid rk_coin" />
                <input
                  type="number"
                  className="form-control common_input_box"
                  placeholder="Enter amount here"
                  inputMode="numeric"
                  style={{ color: "#000" }}
                  value={amountInputValue}
                  onChange={(e) => setAmountInputValue(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div
            className="choose_aamount_div_main"
            style={{ display: payAmountnextBox ? "block" : "none" }}
          >
            {settingList?.isDeposit && (
              <>
                {settingList?.isAutoDeposit === true && (
                  <div className="add_amount_next_btn">
                    <button
                      disabled={settingList?.isAutoDeposit === false}
                      id="proceed"
                      onClick={createOrderBustoFun}
                    >
                      {loading ? "Wait.." : "Pay Auto"}
                    </button>
                  </div>
                )}
                {settingList?.isManualDeposit === true && (
                  <div className="add_amount_next_btn">
                    <button
                      id="proceed"
                      disabled={settingList?.isManualDeposit === false}
                      onClick={AmountNextButton}
                    >
                      Pay Manual
                    </button>
                  </div>
                )}

                
                {settingList?.isDepositUPIGateway === true && (
                  <div className="add_amount_next_btn">
                    <button
                      id="proceed"
                      disabled={settingList?.isDepositUPIGateway === false}
                      onClick={handleDeposits}
                    >
                      Pay Now
                    </button>
                  </div>
                )}
            
                {settingList?.isImbpGateway === true && (
                  <div className="add_amount_next_btn">
                    <button
                      id="proceed"
                      disabled={settingList?.isImbpGateway === false}
                      onClick={handleDepositsIMB}
                    >
                      Pay Now
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div> */}

        {userProfileData?.verified === "verified" ? (
          <div className="add_balance_amount_main_div">
            <div
              className="choose_aamount_div_main"
              style={{ display: payAmountnextBox ? "block" : "none" }}
            >
              <div className="form-group">
                <label>Enter Amount</label>
                <div className="amount_input_div">
                  {/* <img
                    src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                    className="img-fluid rk_coin"
                  /> */}
                  <input
                    type="number"
                    className="form-control common_input_box"
                    placeholder="Enter amount here"
                    inputMode="numeric"
                    style={{ color: "#000" }}
                    value={amountInputValue}
                    onChange={(e) => setAmountInputValue(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div
              className="choose_aamount_div_main"
              style={{ display: payAmountnextBox ? "block" : "none" }}
            >
              {settingList?.isDeposit && (
                <>
                  {settingList?.isAutoDeposit && (
                    <div className="add_amount_next_btn">
                      <button
                        disabled={!settingList?.isAutoDeposit}
                        id="proceed"
                        onClick={createOrderBustoFun}
                      >
                        {loading ? "Wait.." : "Pay Auto"}
                      </button>
                    </div>
                  )}

                  {settingList?.isManualDeposit && (
                    <div className="add_amount_next_btn">
                      <button
                        id="proceed"
                        disabled={!settingList?.isManualDeposit}
                        onClick={AmountNextButton}
                      >
                        Pay Manual
                      </button>
                    </div>
                  )}

                  {settingList?.isDepositUPIGateway && (
                    <div className="add_amount_next_btn">
                      <button
                        id="proceed"
                        disabled={!settingList?.isDepositUPIGateway}
                        onClick={handleDeposits}
                      >
                        Pay Now
                      </button>
                    </div>
                  )}

                  {settingList?.isImbpGateway && (
                    <div className="add_amount_next_btn">
                      <button
                        id="proceed"
                        disabled={!settingList?.isImbpGateway}
                        onClick={handleDepositsIMB}
                      >
                        Pay Now
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div
            className="kyc-warning"
            style={{ color: "red", textAlign: "center", padding: "1rem" }}
          >
            <Link to="/kyc">
              <p>Please complete your KYC before depositing.</p>
            </Link>
                      
          </div>
        )}

        {/* <div className="add_balance_amount_main_div">
            <div
              className="choose_aamount_div_main"
              style={{ display: payAmountnextBox ? "block" : "none" }}
            >
              <div className="form-group">
                <label>Enter Amount</label>
                <div className="amount_input_div">
                  <img
                    src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                    className="img-fluid rk_coin"
                  />
                  <input
                    type="number"
                    className="form-control common_input_box"
                    placeholder="Enter amount here"
                    inputMode="numeric"
                    style={{ color: "#000" }}
                    value={amountInputValue}
                    onChange={(e) => setAmountInputValue(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div
              className="choose_aamount_div_main"
              style={{ display: payAmountnextBox ? "block" : "none" }}
            >
              {settingList?.isDeposit && (
                <>
                  {settingList?.isAutoDeposit && (
                    <div className="add_amount_next_btn">
                      <button
                        disabled={!settingList?.isAutoDeposit}
                        id="proceed"
                        onClick={createOrderBustoFun}
                      >
                        {loading ? "Wait.." : "Pay Auto"}
                      </button>
                    </div>
                  )}

                  {settingList?.isManualDeposit && (
                    <div className="add_amount_next_btn">
                      <button
                        id="proceed"
                        disabled={!settingList?.isManualDeposit}
                        onClick={AmountNextButton}
                      >
                        Pay Manual
                      </button>
                    </div>
                  )}

                  {settingList?.isDepositUPIGateway && (
                    <div className="add_amount_next_btn">
                      <button
                        id="proceed"
                        disabled={!settingList?.isDepositUPIGateway}
                        onClick={handleDeposits}
                      >
                        Pay Now
                      </button>
                    </div>
                  )}

                  {settingList?.isImbpGateway && (
                    <div className="add_amount_next_btn">
                      <button
                        id="proceed"
                        disabled={!settingList?.isImbpGateway}
                        onClick={handleDepositsIMB}
                      >
                        Pay Now
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div> */}

        {!payAmountnextBox && (
          <>
            <div className="pay_now_main_box KYC_modal">
              {settingList?.rk3g ? (
                <div className="site_message_main deposit_page_msg">
                  <p>{settingList?.rk3g}</p>
                </div>
              ) : null}
              <ul
                class="nav nav-tabs"
                id="myTab"
                role="tablist"
                style={{ justifyContent: "space-around" }}
              >
                <li class="nav-item" role="presentation">
                  <button
                    class="nav-link active"
                    id="home-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#home"
                    type="button"
                    role="tab"
                    aria-controls="home"
                    aria-selected="true"
                  >
                    UPI Details
                  </button>
                </li>
                <li class="nav-item" role="presentation">
                  <button
                    class="nav-link"
                    id="profile-tab"
                    data-bs-toggle="tab"
                    data-bs-target="#profile"
                    type="button"
                    role="tab"
                    aria-controls="profile"
                    aria-selected="false"
                  >
                    IMPS Transfer
                  </button>
                </li>
              </ul>
              <div class="tab-content" id="myTabContent">
                <div
                  class="tab-pane fade show active"
                  id="home"
                  role="tabpanel"
                  aria-labelledby="home-tab"
                >
                  <div className="scanner_code_main_div IMPS_details_main">
                    <div className="qr_code_div">
                      <img
                        src={`${imageBaseUrl}${settingList?.qrCodeImage}`}
                        className="img-fluid"
                      />
                      <div className="upi_id_div">
                        {settingList?.mannualUpi && (
                          <>
                            <p>{settingList?.mannualUpi}</p>
                            <button onClick={copyToClipboard}>
                              <MdOutlineContentCopy />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="tab-pane fade"
                  id="profile"
                  role="tabpanel"
                  aria-labelledby="profile-tab"
                >
                  <div className="IMPS_details_main">
                    <div className="IMPS_details_inner">
                      <h3>Beneficiary Name</h3>
                      <h4>{settingList?.accountHolderName}</h4>
                    </div>
                    <div className="IMPS_details_inner">
                      <h3>Bank A/C Number</h3>
                      <h4>{settingList?.accountNumber}</h4>
                    </div>
                    <div className="IMPS_details_inner">
                      <h3>IFSC Code</h3>
                      <h4>{settingList?.IfscCode}</h4>
                    </div>
                  </div>
                </div>
              </div>

              <div className="IMPS_details_main">
                <div className="payemnt_proof_main_div mt-3">
                  <div className="input-group input-group-sm mb-1">
                    <label className="commaon_label">Enter Amount</label>
                    <input
                      type="text"
                      className="commaon_input_box"
                      placeholder="Enter amount"
                      value={amountInputValue}
                      onChange={(e) => setAmountInputValue(e.target.value)}
                      readOnly
                    />
                  </div>
                  <div className="input-group input-group-sm mb-1">
                    <label className="commaon_label">Enter UTR Number </label>
                    <input
                      type="text"
                      inputMode="numeric"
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
              </div>
            </div>

            <section className="game_result_submit_model">
              <Modal
                show={openRazPayModel}
                onHide={() => setOpenRazPayModel(false)}
                className="cancel_popup_reason_popup"
                aria-labelledby="contained-modal-title-vcenter"
                centered
              >
                <Modal.Header closeButton></Modal.Header>
                <Modal.Body>
                  <div>
                    <h3>
                      <b>Generating Payment Link</b>
                    </h3>
                    <h5>Please Wait</h5>
                    <h5>Thank your for your patience</h5>
                    {payUrlRaz ? (
                      <button
                        className="btn btn-success mt-3 text-white results_btn w-100"
                        onClick={proceedToRazPayment}
                      >
                        Pay
                      </button>
                    ) : (
                      <button className="btn btn-danger mt-3 text-white results_btn w-100">
                        Please Wait...
                      </button>
                    )}
                  </div>
                </Modal.Body>
              </Modal>
            </section>
          </>
        )}
        {isOpen && (
          <SabPaisaGateWay
            clientCode={clientCode}
            transUserName={transUserName}
            transUserPassword={transUserPassword}
            authkey={authkey}
            authiv={authiv}
            payerName={payerName}
            payerEmail={payerEmail}
            payerMobile={payerMobile}
            clientTxnId={clientTxnId}
            amount={amount}
            payerAddress={payerAddress}
            callbackUrl={callbackUrl}
            isOpen={isOpen}
          />
        )}
        <div className="banner-message mt-3">
          <p>
            💡 कृपया कोई भी धोखाधड़ी वाला भुगतान न करवाएँ। ऐसा करने पर आपका
            अकाउंट ब्लॉक कर दिया जाएगा और हम आपके खिलाफ शिकायत दर्ज करवा देंगे।
            कृपया ईमानदारी से और सही तरीके से खेलें।
          </p>
        </div>
        {/* <SabPaisaGateWay clientCode={clientCode} transUserName={transUserName} transUserPassword={transUserPassword} authkey={authkey} authiv={authiv} payerName={payerName} payerEmail={payerEmail} payerMobile={payerMobile} clientRefId={clientRefId} amount={amountInputValue} payerAddress={payerAddress} callbackUrl={callbackUrl} isOpen={isOpen} /> */}
      </div>
    </>
  );
};

export default AddCaseComponents;
