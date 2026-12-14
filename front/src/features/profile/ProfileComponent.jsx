import React, { useEffect, useState } from "react";
import {
  MdOutlineKeyboardBackspace,
  MdOutlineModeEdit,
  MdOutlineLogout,
  MdCheck,
  MdOutlineHistory,
  MdPendingActions,
} from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { changeReferApi, logOutProfile } from "./profileAPI";
import KycModel from "../kyc/KycCompo";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import Cookies from "js-cookie";
import CustomPopup from "../../components/CustomPopup";
import { IoIosArrowForward, IoIosLogOut, IoMdLogOut } from "react-icons/io";
import { BsWallet } from "react-icons/bs";
import { CiGift } from "react-icons/ci";
import { MdSupportAgent } from "react-icons/md";

import { imageBaseUrl } from "../../utils/helperFunction";
import { IoChatbubbleOutline } from "react-icons/io5";

const ProfileComponent = ({ socket, liveUsers }) => {
  const userId = localStorage.getItem("udata");
  const navigate = useNavigate();
  const [isNameEdit, setIsNameEdit] = useState(false);
  const [isEmailEdit, setIsEmailEdit] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [showKyc, setShowKyc] = useState(false);
  const [referal, setReferal] = useState(null);
  const [userTotalBattleCount, setUserTotalBattleCount] = useState(null);
  const [userProfileData, setuserProfileData] = useState(null);
  const [userProfileCk, setuserProfileCk] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  const handleShowKyc = (val) => setShowKyc(val);
  const handleCloseKyc = (val) => setShowKyc(val);

  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const dispatch = useDispatch();

  const handleNameEdit = () => {
    setIsNameEdit(true);
  };
  const handleEditClick = () => {
    setIsEmailEdit(true);
  };

  useEffect(() => {
    socket.emit("getUserProfile", userId);
  }, [liveUsers]);
  //get user profile data socket ======================
  useEffect(() => {
    socket.on("setUserProfile", (data) => {
      if (data?.status === false) {
        if (data?.msg === "user not found") {
          localStorage.clear();
          navigate("/login");
        }
        socket.emit("getUserProfile", userId);

        setErrorState(data?.msg);
        setShowPopup(true);
        setSuccessState(false);
      } else {
        if (data?.msg === "referal apllied") {
          setShowPopup(true);
          setSuccessState(true);
          setErrorState(data?.msg);
        }
        setuserProfileData(data?.data);
      }
    });
  }, [socket]);

  useEffect(() => {
    let res = Cookies.get("user") && JSON.parse(Cookies.get("user"));
    setuserProfileCk(res);
  }, [userProfileData]);

  const updateDataApi = () => {
    handleClose();
    toast.dismiss();

    const trimmedName = editedName?.trim();

    // Validate length
    if (trimmedName.length < 5 || trimmedName.length > 8) {
      toast.error("Name must be between 5 and 8 characters", {
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
      });
      return;
    }

    // Validate only alphabet characters
    const onlyLettersRegex = /^[A-Za-z\s]+$/;
    if (!onlyLettersRegex.test(trimmedName)) {
      toast.error("Name must contain only letters (no numbers or symbols)", {
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
      });
      return;
    }

    if (userProfileData?.Name !== trimmedName) {
      socket.emit("updateProfile", userId, { Name: trimmedName });
    }

    setIsNameEdit(false);
  };

  const updateEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editedEmail)) {
      setErrorState("Enter valid email");
      setShowPopup(true);
      setSuccessState(false);
    } else {
      handleClose();
      socket.emit("updateProfile", userId, { Email: editedEmail });
      setIsEmailEdit(false);
    }
  };

  const setUserReferal = () => {
  const payload = {
    id: userId,
    refer_code: referal
  };

  dispatch(changeReferApi(payload)).then((res) => {
    if (res?.payload?.status) {
      socket.emit("getUserProfile", userId);
    }
  });
};

  const handleReferalChange = (e) => {
    setReferal(e.target.value);
  };

  useEffect(() => {
    setEditedName(userProfileData?.Name);
    setEditedEmail(userProfileData?.Email);
    setReferal(userProfileData?.referral);
  }, [userProfileData]);

  useEffect(() => {
    socket.emit("userTotalBattles", userId);
  }, [userId, liveUsers]);

  useEffect(() => {
    socket.on("setUserTotalBattles", (res) => {
      Cookies.set("gameCount", res.data);
      setUserTotalBattleCount(res.data);
    });
  }, [socket, userTotalBattleCount]);

  useEffect(() => {
    socket?.on("setUserProfile", (res) => {
      if (res?.msg === "user not found") {
        localStorage.clear();
        navigate("/login");
      }
      setEditedName(res?.data?.Name);
      setEditedEmail(userProfileData?.Email);
    });
  }, [userProfileData?.Name, userProfileData?.Email, socket]);

  const handleLogOut = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, logout",
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(logOutProfile()).then((res) => {
          if (res?.payload?.status) {
            localStorage.removeItem("access_token");
            toast.success(res?.payload?.msg);
            navigate("/login");
          } else {
            toast.error(res?.payload?.msg);
          }
        });
      }
    });
  };

  const [modalOpen, setModalOpen] = useState(false);
  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);
  const handleCompleteKYC = () => {
    // Add your complete KYC logic here
    closeModal();
  };

  return (
    <>
      {/* <div
        className="pages_back_btn_div"
        onClick={() => navigate(-1)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && navigate(-1)}
      >
        <MdOutlineKeyboardBackspace className="icon" />{" "}
        <h2> Profile Details</h2>
      </div> */}

      <div className="profile_page_main_div ">
        <div className="profile_top_div">
          {/* <div className="pages_back_btn_div" onClick={()=>navigate(-1)}>
            <Link to="#">
              <MdOutlineKeyboardBackspace />
            </Link>
            <button onClick={handleShow}>
              {" "}
              Edit <MdOutlineModeEdit className="icon" />
            </button>
          </div> */}
          {/* <div className="profile_bg_shape"></div> */}
          <div className="profile_details">
            <div className="user_profile_img">
              <img src="../images/Avatar2.png" className="img-fluid" />
            </div>
            <div className="user_profile_top">
              {isNameEdit ? (
                <div style={{ display: "flex", alignItems: "center" }}>
                  <h3 className="username">
                    <input
                      type="text"
                      className="username_edit_input"
                      value={editedName ?? userProfileData?.Name}
                      onChange={(e) => setEditedName(e.target.value)}
                    />
                  </h3>
                  <MdCheck
                    className="icon username_edit_icon"
                    onClick={updateDataApi}
                  />
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center" }}>
                  <h3 className="username">{userProfileData?.Name}</h3>
                  <MdOutlineModeEdit
                    className="icon username_edit_icon"
                    onClick={handleNameEdit}
                  />
                </div>
              )}

              <h3>{userProfileData?.Phone}</h3>
            </div>
          </div>
        </div>

        <div className="profile_coin_main_div">
          <div className="profile_coin_main_single ">
            <div className="">
              <h4>{userProfileData?.wonAmount}</h4>
              <h5>Won</h5>
            </div>
            <img
              src="https://cdn-icons-gif.flaticon.com/17905/17905336.gif"
              alt="coin"
            />
          </div>

          <div className="profile_coin_main_single ">
            <div className="">
              <h4>{userTotalBattleCount}</h4>
              <h5>Games</h5>
            </div>
            <img
              src="https://cdn-icons-gif.flaticon.com/12764/12764333.gif"
              alt="coin"
            />
          </div>
        </div>

        {/* KYC Box */}
        <div
          className="profile_KYC_box_main"
          onClick={openModal}
          role="button"
          tabIndex={0}
          onKeyPress={(e) => {
            if (e.key === "Enter" || e.key === " ") openModal();
          }}
        >
          <div className="profile_KYC_box_inner">
            <div>
              <h4>KYC Status</h4>
              <h5>
                {(() => {
                  const status =
                    userProfileCk?.verified || userProfileData?.verified;
                  if (status === "verified") return "Verified ✅";
                  if (status === "pending") return "In Process ⌚";
                  if (status === "unverified") return "Pending";
                  return "";
                })()}
              </h5>
            </div>
          </div>

          <div className="compl_btn">
            {(() => {
              const status =
                userProfileCk?.verified || userProfileData?.verified;
              if (status === "verified") return <span>Details</span>;
              if (status === "pending") return <span>In Process ⌚</span>;
              if (status === "unverified") return <span>Complete</span>;
              return null;
            })()}
          </div>
        </div>

        <div
  className="profile_refer_code_card"
  style={{
    background: "#ffffff",
    border: "1px solid #e6e6e6",
    borderRadius: "12px",
    padding: "14px",
    marginTop: "12px",
  }}
>
  <h5 style={{ marginBottom: "8px" }}>Referral Code</h5>

  <div
    style={{
      display: "flex",
      gap: "10px",
      alignItems: "center",
    }}
  >
    <input
      type="text"
      placeholder="Enter refer code"
      value={referal ?? ""}
      onChange={handleReferalChange}
      readOnly={!!userProfileData?.referral}
      style={{
        flex: 1,
        padding: "8px 10px",
        borderRadius: "8px",
        border: "1px solid #dcdcdc",
        background: userProfileData?.referral ? "#f5f5f5" : "#fff",
      }}
    />

    <button
      onClick={setUserReferal}
      disabled={!!userProfileData?.referral}
      style={{
        padding: "8px 14px",
        borderRadius: "8px",
        border: "none",
        background: userProfileData?.referral ? "#ccc" : "#1e88e5",
        color: "#fff",
        cursor: userProfileData?.referral ? "not-allowed" : "pointer",
      }}
    >
      Set
    </button>
  </div>
</div>

        {/* Modal */}
        {modalOpen && (
          <div
            className="modal_overlay"
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modalTitle"
          >
            <div
              className="modal_container"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal_header" id="modalTitle">
                {userProfileCk?.verified !== "verified" &&
                userProfileData?.verified !== "verified"
                  ? "KYC Status"
                  : "KYC Details"}
              </div>
              {console.log("first", userProfileData)}
              <div className="modal_status">
                {(() => {
                  const status =
                    userProfileCk?.verified || userProfileData?.verified;
                  if (status === "verified")
                    return (
                      <>
                        <div className="KYC_details_div">
                          <div className="KYC_details_inner">
                            {" "}
                            <h3>Name :</h3>{" "}
                            <h3>{userProfileData?.aadhaar_name}</h3>
                          </div>

                          <div className="KYC_details_inner">
                            {" "}
                            <h3>Email :</h3> <h3>{userProfileData?.Email}</h3>
                          </div>
                          <div className="KYC_details_inner">
                            {" "}
                            <h3>DOB :</h3>{" "}
                            <h3>{userProfileData?.aadhaar_dob}</h3>
                          </div>
                        </div>
                      </>
                    );
                  if (status === "pending") return <span>In Process ⌚</span>;
                  if (status === "unverified")
                    return <span>Please complete your KYC</span>;
                  return null;
                })()}
              </div>
              {/* Hide buttons if verified */}
              {userProfileCk?.verified !== "verified" &&
                userProfileData?.verified !== "verified" && (
                  <div className="modal_buttons">
                    <Link to="/kyc" className="modal_button btn_complete">
                      Complete KYC
                    </Link>
                    <button
                      className="modal_button btn_notnow"
                      onClick={closeModal}
                    >
                      Not Now
                    </button>
                  </div>
                )}
            </div>
          </div>
        )}

        {/* refer box */}
        {/* {
          (!userProfileCk?.referral || !userProfileData?.referral) &&
          <div className="profile_refer_code_card" style={{ backgroundColor: "whitesmoke", border: " 1px solid #c5c5c5" }}>
            <div className="create_battle_main_div" style={{ backgroundColor: "whitesmoke" }}>
              <div className="form-group">
                <label>Enter refer code</label>
                <div className="craete_battle_input">
                  <input
                    type="string"
                    className="form-control common_input_box"
                    placeholder="Enter refer code"
                    inputMode="numeric"
                    value={referal ?? userProfileData?.referral ?? ""}
                    onChange={handleReferalChange}
                    readOnly={userProfileCk?.referral || userProfileData?.referral}
                  />
                  {
                    (!userProfileCk?.referral || !userProfileData?.referral) && <button className="create_battle_btn" onClick={setUserReferal} >Set</button>
                  }

                </div>
              </div>
            </div>
          </div>
        } */}

        {/* link box */}

        <div className="profile_page_link_box_main">
          <div className="profile_page_link_box_single">
            <Link to="/history">
              <div className="">
                <div className="icons_box">
                  <MdOutlineHistory className="icon" />
                </div>
                <h6>History</h6>
              </div>
              <IoIosArrowForward className="arrow_icon" />
            </Link>
          </div>

          <div className="profile_page_link_box_single">
            <Link to="/wallet">
              <div className="">
                <div className="icons_box">
                  <BsWallet className="icon" />
                </div>
                <h6>My Wallet</h6>
              </div>
              <IoIosArrowForward className="arrow_icon" />
            </Link>
          </div>

          <div className="profile_page_link_box_single">
            <Link to="/refer">
              <div className="">
                <div className="icons_box">
                  <CiGift className="icon" />
                </div>
                <h6>Refer & Earn</h6>
              </div>
              <IoIosArrowForward className="arrow_icon" />
            </Link>
          </div>

          <div className="profile_page_link_box_single">
            <Link to="/support">
              <div className="">
                <div className="icons_box">
                  <IoChatbubbleOutline className="icon" />
                </div>
                <h6>Support</h6>
              </div>
              <IoIosArrowForward className="arrow_icon" />
            </Link>
          </div>
          <div className="profile_page_link_box_single">
            <Link onClick={handleLogOut}>
              <div className="">
                <div className="icons_box">
                  <IoIosLogOut className="icon" />
                </div>
                <h6>Logout</h6>
              </div>
              <IoIosArrowForward className="arrow_icon" />
            </Link>
          </div>
        </div>

        {/* logout */}
        {/* <div className="logout_btn_div">
          <button className="" onClick={handleLogOut}>
            {" "}
            Logout <MdOutlineLogout />
          </button>
        </div> */}
      </div>

      {/* profile edit modal */}
      {/* <Modal
        show={show}
        onHide={handleClose}
        className="user_prfile_edit_modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Profile Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <form>
              <div className="form-group">
                <label>User Name</label>
                <input
                  type="text"
                  onChange={(e) => setName(e.target.value)}
                  className="form-control common_input_box"
                  placeholder=""
                />
              </div>
              <div className="form-group">
                <label>User Email Address</label>
                <input
                  type="email"
                  className="form-control common_input_box"
                  placeholder=""
                />
              </div>
              <div className="form-group">
                <label>User Profile Image</label>
                <input
                  type="file"
                  className="form-control common_input_box"
                  placeholder=""
                />
              </div>
            </form>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={updateDataApi}>
            Update Profile
          </Button>
        </Modal.Footer>
      </Modal> */}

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

export default ProfileComponent;
