import React, { useEffect, useState } from "react";
import {
  MdOutlineKeyboardBackspace,
  MdOutlineModeEdit,
  MdOutlineLogout,
  MdCheck,
} from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logOutProfile } from "./profileAPI";
import KycModel from "../kyc/KycCompo";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import Cookies from "js-cookie";
import CustomPopup from "../../components/CustomPopup";

import { imageBaseUrl } from "../../utils/helperFunction";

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
        // Swal.fire({
        //   position: "center",
        //   icon: "error",
        //   title: data?.msg,
        //   showConfirmButton: true,
        // })
        setErrorState(data?.msg);
        setShowPopup(true);
        setSuccessState(false);

        //   setErrorState(res?.msg)
        // setShowPopup(true)
        // setSuccessState(false)
      } else {
        if (data?.msg === "referal apllied") {
          // Swal.fire({
          //   position: "center",
          //   icon: "success",
          //   title: data?.msg,
          //   showConfirmButton: true,
          // })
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

  // Update Api
  // const updateDataApi = () => {
  //   handleClose();
  //   if (userProfileData?.Name !== editedName) {
  //     socket.emit('updateProfile', userId, { Name: editedName })
  //   }
  //   setIsNameEdit(false);
  // };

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
      // Swal.fire({
      //   position: "center",
      //   icon: "error",
      //   title: 'enter valid email',
      //   showConfirmButton: true,
      // })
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
    if (userProfileData?.referral) {
      // Swal.fire({
      //   title: "You can set refer code only once",
      //   icon: "error",
      //   confirmButtonText: 'OK'
      // })
      setErrorState("You can set refer code only once");
      setShowPopup(true);
      setSuccessState(false);
    }
    if (!parseFloat(referal)) {
      // Swal.fire({
      //   title: "please enter referal code",
      //   icon: "error",
      //   confirmButtonText: 'OK'
      // })
      setErrorState("Please enter referal code");
      setShowPopup(true);
      setSuccessState(false);
    } else if (parseFloat(referal).length < 6) {
      // Swal.fire({
      //   title: 'referal code must be 6 digits',
      //   icon: "error",
      //   confirmButtonText: 'OK'
      // })
      setErrorState("Referal code must be 6 digits");
      setShowPopup(true);
      setSuccessState(false);
    } else {
      socket.emit("updateProfile", userId, { referral: referal });
    }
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

  // LogOut api Function
  const handleLogOut = () => {
    dispatch(logOutProfile()).then((res) => {
      if (res?.payload?.status) {
        localStorage.removeItem("access_token");
        toast.success(res?.payload?.msg);
        navigate("/login");
      } else {
        toast.error(res?.payload?.msg);
      }
    });
  };
  return (
    <>
      <div className="profile_page_main_div">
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
            {isNameEdit ? (
              <h3 className="username">
                <input
                  type="text"
                  className="username_edit_input"
                  value={editedName ?? userProfileData?.Name}
                  onChange={(e) => setEditedName(e.target.value)}
                />
                <MdCheck
                  className="icon username_edit_icon"
                  onClick={updateDataApi}
                />
              </h3>
            ) : (
              <h3 className="username">
                {userProfileData?.Name}{" "}
                <MdOutlineModeEdit
                  className="icon username_edit_icon"
                  onClick={handleNameEdit}
                />
              </h3>
            )}

            <div className="user_profile_img">
              {userProfileData?.avatar ? (
                <img
                  src={`${userProfileData.avatar?.replace("undefined/", "")}`}
                  className="img-fluid"
                />
              ) : (
                <img src="/images/Avatar2.png" className="img-fluid" />
              )}
            </div>
          </div>
        </div>
        {/* user other  deatils*/}
        <div className="user_other_details_main">
          <div className="user_other_details_inner">
            <div className="user_other_details_img_box bg_one">
              <img src="images/phone.png" className="img-fluid" />
            </div>
            <div className="user_other_details_box">
              <h4>Mobile Number</h4>
              <input
                type="text"
                className="common_input_box"
                readOnly
                value={userProfileCk?.Phone || userProfileData?.Phone}
              />
            </div>
          </div>
          <div className="user_other_details_inner">
            <div className="user_other_details_img_box bg_two">
              <img src="images/email.png" className="img-fluid" />
            </div>
            <div className="user_other_details_box">
              <h4>Email Address</h4>
              {isEmailEdit ? (
                <div>
                  <input
                    type="text"
                    value={editedEmail ?? userProfileData?.Email}
                    className="editable_input_box"
                    onChange={(e) => {
                      setEditedEmail(e.target.value);
                    }}
                  />{" "}
                  <MdCheck
                    className="icon email_edit_btn"
                    onClick={updateEmail}
                  />
                </div>
              ) : (
                <div>
                  <input
                    type="text"
                    disabled={true}
                    className="common_input_box"
                    placeholder="Update Your Email"
                    value={
                      userProfileCk?.Email || userProfileData?.Email
                        ? userProfileCk?.Email || userProfileData?.Email
                        : ""
                    }
                  />
                  {!userProfileCk?.Email && (
                    <MdOutlineModeEdit
                      className="icon email_edit_btn"
                      onClick={handleEditClick}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="user_other_details_inner">
            <div className="user_other_details_img_box bg_three">
              <img src="images/KYC.png" className="img-fluid" />
            </div>
            <div className="user_other_details_box">
              <h4>KYC Status</h4>
              {(userProfileData || userProfileCk) && (
                <>
                  {userProfileCk?.verified === "verified" ||
                  userProfileData?.verified === "verified" ? (
                    <span>KYC Verified ✅</span>
                  ) : userProfileCk?.verified === "pending" ||
                    userProfileData?.verified === "pending" ? (
                    <span>In Process ⌚</span>
                  ) : userProfileCk?.verified === "unverified" ||
                    userProfileData?.verified === "unverified" ? (
                    <span>KYC Verification</span>
                  ) : userProfileCk?.verified === "reject" ||
                    userProfileData?.verified === "reject" ? (
                    <span>KYC Rejected ❌</span>
                  ) : (
                    <span>KYC Verification</span>
                  )}
                </>
              )}
            </div>
            {userProfileCk?.verified === "unverified" ||
            userProfileData?.verified === "unverified" ||
            userProfileCk?.verified === "reject" ||
            userProfileData?.verified === "reject" ? (
              <button className="kyc_btn" onClick={() => setShowKyc(true)}>
                Complete KYC
              </button>
            ) : (
              ""
            )}
            {showKyc && (
              <KycModel
                handleCloseKyc={handleCloseKyc}
                handleShowKyc={handleShowKyc}
                showKyc={showKyc}
                socket={socket}
                setuserProfileData={setuserProfileData}
              />
            )}
          </div>
        </div>

        {(!userProfileCk?.referral || !userProfileData?.referral) && (
          <div
            className="profile_refer_code_card"
            style={{
              backgroundColor: "whitesmoke",
              border: " 1px solid #c5c5c5",
            }}
          >
            <div
              className="create_battle_main_div"
              style={{ backgroundColor: "whitesmoke" }}
            >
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
                    readOnly={
                      userProfileCk?.referral || userProfileData?.referral
                    }
                  />
                  {(!userProfileCk?.referral || !userProfileData?.referral) && (
                    <button
                      className="create_battle_btn"
                      onClick={setUserReferal}
                    >
                      Set
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="profile_other_details_card">
          <div className="row">
            <div className="col-6 col-lg-6 col-md-6 col-sm-6">
              <div className="other_details_card_main bg_one">
                {/* <img
                  src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                  className="img-fluid rk_coin"
                /> */}
                <h3>Coin Won</h3>
                <h2>
                  {userProfileCk?.wonAmount ?? userProfileData?.wonAmount}
                </h2>
              </div>
            </div>

            <div className="col-6 col-lg-6 col-md-6 col-sm-6">
              <div className="other_details_card_main bg_four">
                {/* <img
                  src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                  className="img-fluid rk_coin"
                /> */}
                <h3>Coin Loss</h3>
                <h2>
                  {userProfileCk?.loseAmount ?? userProfileData?.loseAmount}
                </h2>
              </div>
            </div>

            <div className="col-6 col-lg-6 col-md-6 col-sm-6">
              <div className="other_details_card_main bg_two">
                {/* <img
                  src="/images/battle-played.png"
                  className="img-fluid rk_coin"
                /> */}
                <h3>Battle Played</h3>
                <h2>{Cookies.get("gameCount") ?? userTotalBattleCount}</h2>
              </div>
            </div>

            <div className="col-6 col-lg-6 col-md-6 col-sm-6">
              <div className="other_details_card_main bg_three">
                {/* <img
                  src="/images/referral.png"
                  className="img-fluid rk_coin"
                /> */}
                <h3>Referral</h3>
                <h2>
                  {userProfileCk?.referral_earning ??
                    userProfileData?.referral_earning}
                </h2>
              </div>
            </div>

            <div className="col-6 col-lg-6 col-md-6 col-sm-6"></div>
          </div>
        </div>

        {/* logout */}
        <div className="logout_btn_div">
          <button className="" onClick={handleLogOut}>
            {" "}
            Logout <MdOutlineLogout />
          </button>
        </div>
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
