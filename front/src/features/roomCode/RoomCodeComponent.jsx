import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  MdOutlineKeyboardBackspace,
  MdOutlineContentCopy,
} from "react-icons/md";
import Modal from "react-bootstrap/Modal";
// import { IoCloudUploadOutline } from "react-icons/io5";
import { IoCloudUploadOutline, IoCameraOutline, IoImagesOutline } from "react-icons/io5";
import {
  fetchUserBattle,
  fetchGanerateRoomCode,
  fetchBattleResult,
  generateImageApi,
  autoResultApi
} from "./roomApi";
import { useDispatch, useSelector } from "react-redux";
import BattleCard from "./BattleCard";
import Swal from "sweetalert2";
import Compressor from "compressorjs";
import CustomPopup from "../../components/CustomPopup";

const RoomCodeComponent = ({ socket, liveUsers }) => {
  let userId = localStorage.getItem("udata");
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent
  );
  const settingList = websiteSetting?.data || websiteSetting

  const cameraInputRef = useRef(null);
const galleryInputRef = useRef(null);

const openCamera = () => {
  cameraInputRef.current.click();
};

const openGallery = () => {
  galleryInputRef.current.click();
};
  const navigate = useNavigate();
  const gameId = useLocation().pathname.split("/")[3];
  const gamePath = useLocation().pathname.split("/")[2];

  const [roomCodeValue, setRoomCodeValue] = useState(null);
  const [game, setGame] = useState(null);

  const userBattle = useSelector((state) => state.roomCodeContentSlice);

  const [showOtherReason, setShowOtherReason] = useState(false);
  const [compressedSize, setCompressedSize] = useState(null);
  const [input, setInput] = useState(null);

  const [autoCancel, setAutoCancel] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // const [settingList, setSettingList] = useState();
  const [awsImageUrl, setAwsImageUrl] = useState(null);

  // For indicating that the image is uploading/processing
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  const dispatch = useDispatch();
  const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "dkmyymkim";
  console.log(CLOUD_NAME);

  // get settingList
  // useEffect(() => {
  //   socket.emit('settingList');
  // }, [gameId, userId, liveUsers, socket]);

  // useEffect(() => {
  //   socket.on('setSettingList', (res) => {
  //     setSettingList(res?.data[0]);
  //   });
  // }, [socket]);

  // get battle result
  const getBattleResult = () => {
    dispatch(fetchUserBattle(gameId)).then((res) => {
      if (res?.payload?.status === false) {
        Swal.fire({
          title: res?.payload?.msg,
          icon: "warning",
          confirmButtonText: "OK",
        });
      }
      if (
        res?.payload?.data?.Status === "new" ||
        res?.payload?.data?.Status === "requested"
      ) {
        setTimeout(() => {
          socket.on("setGetUserBattle", (res) => {
            if (res?.payload?.status === false) {
              navigate(-1);
            }
            if (
              res?.payload?.data?.Status === "new" ||
              res?.payload?.data?.Status === "requested"
            ) {
              navigate(-1);
            }
          });
        }, 10000);
      } else {
        setGame(res?.payload?.data);
      }
    });
  };
  useEffect(() => {
    getBattleResult();
  }, [gameId]);

  const onChange = (e) => {
    setRoomCodeValue(e.target.value);
  };

  const generateRoomCode = () => {
    const isValidRoomCode =
      /^[0-9]+$/.test(roomCodeValue) &&
      roomCodeValue.length === 8 &&
      roomCodeValue[0] === "0";

    if (game.Game_type !== "LudoSnake") {
      if (isValidRoomCode) {
        dispatch(
          fetchGanerateRoomCode({ id: gameId, Room_code: roomCodeValue })
        ).then((res) => {
          if (!res?.payload?.status) {
            Swal.fire({
              position: "center",
              icon: "error",
              title: res?.payload?.msg,
              showConfirmButton: true,
            });
          }
        });
      } else {
        setErrorState("Please enter a valid 8-digit code that starts with 0.");
        setShowPopup(true);
        setSuccessState(false);
      }
    } else {
      dispatch(
        fetchGanerateRoomCode({ id: gameId, Room_code: roomCodeValue })
      ).then((res) => {
        if (!res?.payload?.status) {
          Swal.fire({
            position: "center",
            icon: "error",
            title: res?.payload?.msg,
            showConfirmButton: true,
          });
        }
      });
    }
  };

  useEffect(() => {
    socket.on("updateroomcode", (res) => {
      setGame(res);
    });
  }, [game, socket]);

  // Cancel/Win/Lose modals
  const [showCancel, setShowCancel] = useState(false);
  const handleCloseCancel = () => setShowCancel(false);
  const handleShowCancel = () => setShowCancel(true);

  const [show_won, setShow_won] = useState(false);
  const handleClose_won = () => {
    setShow_won(false);
    setInput(null);
    setAwsImageUrl(null);
    setIsUploadingImage(false);
  };
  const handleShow_won = () => setShow_won(true);

  const [showWinConfirm, setShowWinConfirm] = useState(false); // NEW confirm modal for kingId

  const [show_lost, setShow_lost] = useState(false);
  const handleClose_lost = () => setShow_lost(false);
  const handleShow_lost = () => setShow_lost(true);

  const [isChecked, setIsChecked] = useState(false);

  // =========== game result cancel select reason ===========
  const [cancelReason, setCancelReason] = useState("");
  const [selectedCancelReason, setSelectedCancelReason] = useState(null);
  const [conflictDetect, setConflictDetect] = useState(false);

  const ChoosecancelReason = (value) => {
    setCancelReason(value);
    setSelectedCancelReason(value);
    setShowOtherReason(false);
  };

  const handleChangeCheckbox = () => {
    setIsChecked(!isChecked);
  };

  // Timer logic for non-Prime Ludo
  const [showTimer, setShowTimer] = useState(true);
  const [secondsRemaining, setSecondsRemaining] = useState(null);

  const createdAtTimestamp = new Date(game?.createdAt).getTime();
  useEffect(() => {
    if (game?.Accepetd_By?._id === userId || game?.Created_by?._id === userId) {
      if (game?.Game_type !== "PrimeLudo") {
        const calculateTimeRemaining = () => {
          const currentTime = new Date().getTime();
          const differenceInSeconds = Math.floor(
            (currentTime - createdAtTimestamp) / 1000
          );
          if (differenceInSeconds >= 240) {
            setShowTimer(false);
          } else {
            setSecondsRemaining(240 - differenceInSeconds);
          }
        };

        calculateTimeRemaining();

        const timer = setInterval(() => {
          calculateTimeRemaining();
        }, 300);

        return () => {
          clearInterval(timer);
        };
      }
    }
  }, [createdAtTimestamp, game, userId]);

  const copyCode = () => {
    navigator?.clipboard?.writeText(game?.Room_code);
    setShowPopup(true);
    setSuccessState(true);
    setErrorState("Room Code Copied");
  };


  

  const uploadScreenshot = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

    // (optional) client-side guardrails
    const maxMB = 10;
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
      "image/heic",
    ];
    if (!allowed.includes(file.type)) {
      Swal.fire({ icon: "error", title: "Only image files allowed" });
      return;
    }
    if (file.size > maxMB * 1024 * 1024) {
      Swal.fire({ icon: "error", title: `Max ${maxMB}MB allowed` });
      return;
    }

    setIsUploadingImage(true);
    setInput(file);
    try {
      const url = await uploadToCloudinary(file);
      setAwsImageUrl(url); // <-- this is used by submitwon()
    } catch (err) {
      Swal.fire({
        position: "center",
        icon: "error",
        title: err.message || "Upload failed",
        showConfirmButton: true,
      });
    } finally {
      setIsUploadingImage(false);
    }
  };

  const UPLOAD_PRESET = "ludo_preset";
  const CLOUD_FOLDER =
    "battle-proofs/" + userId + "/" + new Date().toISOString().slice(0, 10);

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

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };

      xhr.onload = () => {
        try {
          const res = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            // res.secure_url is your final CDN URL
            resolve(res.secure_url);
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

  // Cancel
  const cancelBattle = () => {
    if (!conflictDetect) {
      setIsLoading(true);
      const payload = {
        gameId,
        status: "cancelled",
        reason: cancelReason ? cancelReason : "auto cancel",
      };

      dispatch(fetchBattleResult(payload))
        .then((res) => {
          setIsLoading(false);
          if (res?.payload?.status) {
            handleCloseCancel();
            setAutoCancel(false);
            socket.emit("resultAPIdata", gameId);
            navigate(`/battle/${gamePath}`);
          } else {
            setAutoCancel(false);
            if (res?.payload?.msg === "Conflict detected - please try again.") {
              handleCloseCancel();
              setConflictDetect(true);
              Swal.fire({
                position: "center",
                icon: "warning",
                title: "Conflict detected",
                text: "Please try again.",
                showConfirmButton: true,
              });
            } else {
              handleCloseCancel();
              Swal.fire({
                position: "center",
                icon: "error",
                title: res?.payload?.msg,
                showConfirmButton: true,
              });
            }
          }
        })
        .catch((error) => {
          handleCloseCancel();
          setIsLoading(false);
          setAutoCancel(false);
          Swal.fire({
            position: "center",
            icon: "error",
            title: "An error occurred",
            text: error.message,
            showConfirmButton: true,
          });
        });
    }
  };

  //api lost
  const submitLossAuto = () => {
    setIsLoading(true);
    const payload = {
      gameId,
      status: "lose",
    };
    dispatch(autoResultApi(payload)).then((res) => {
      setShow_lost(false);
      if (res?.payload?.status) {
        setIsLoading(false);
        // socket.emit("resultAPIdata", gameId);
        navigate(`/battle/${gamePath}`);
      } else {
        setIsLoading(false);
        Swal.fire({
          position: "center",
          icon: "error",
          title: res?.payload?.msg,
          showConfirmButton: true,
        });
      }
    });
  };

  // Lost
  const submitLoss = () => {
    setIsLoading(true);
    const payload = {
      gameId,
      status: "lose",
    };
    dispatch(fetchBattleResult(payload)).then((res) => {
      setShow_lost(false);
      if (res?.payload?.status) {
        setIsLoading(false);
        socket.emit("resultAPIdata", gameId);
        navigate(`/battle/${gamePath}`);
      } else {
        setIsLoading(false);
        Swal.fire({
          position: "center",
          icon: "error",
          title: res?.payload?.msg,
          showConfirmButton: true,
        });
      }
    });
  };

  // Win with screenshot (existing)
  const submitwon = () => {
    if (!awsImageUrl) {
      Swal.fire({
        position: "center",
        icon: "error",
        title:
          "Please upload a screenshot first. Wait until it finishes uploading.",
        showConfirmButton: true,
      });
      return;
    }
    setIsLoading(true);

    const payload = {
      gameId,
      status: "winn",
      imageUrl: awsImageUrl,
    };
    dispatch(fetchBattleResult(payload)).then((res) => {
      setIsLoading(false); // stop loading

      if (res?.payload?.status) {
        socket.emit("resultAPIdata", gameId);
        setShow_won(false);
        navigate(`/battle/${gamePath}`);
      } else {
        Swal.fire({
          position: "center",
          icon: "error",
          title: res?.payload?.msg,
          showConfirmButton: true,
        });
      }
      setInput(null); // reset input
      setAwsImageUrl(null); // reset image url
    });
  };

  // NEW - instant win without screenshot for kingId
  // const submitWinNoProof = () => {
  //   setIsLoading(true);
  //   const payload = {
  //     gameId,
  //     status: "winn",
  //     imageUrl: "",
  //   };
  //   dispatch(fetchBattleResult(payload))
  //     .then((res) => {
  //       setIsLoading(false);
  //       if (res?.payload?.status) {
  //         socket.emit("resultAPIdata", gameId);
  //         setShowWinConfirm(false);
  //         navigate(`/battle/${gamePath}`);
  //       } else {
  //         Swal.fire({
  //           position: "center",
  //           icon: "error",
  //           title: res?.payload?.msg,
  //           showConfirmButton: true,
  //         });
  //       }
  //     })
  //     .catch((err) => {
  //       setIsLoading(false);
  //       Swal.fire({ icon: "error", title: err.message });
  //     });
  // };
  const submitWinNoProof = () => {
    if(isLoading){
      return;
    }
    setIsLoading(true);

    const payload = {
      gameId,
      status: "winn",
      imageUrl: "",
    };
    dispatch(autoResultApi(payload)).then((res) => {
      setIsLoading(false); // stop loading
      if (res?.payload?.status) {
        // socket.emit("resultAPIdata", gameId);
        setShow_won(false);
        navigate(`/battle/${gamePath}`);
      } else {
        Swal.fire({
          position: "center",
          icon: "error",
          title: res?.payload?.msg,
          showConfirmButton: true,
        });
        if(res?.payload?.msg === 'Wait for Result By Admin.'){
          navigate(`/battle/${gamePath}`);
        }
      }
      setInput(null); // reset input
      setAwsImageUrl(null); // reset image url
    });
  };

  // Listen for generated room code from server
  useEffect(() => {
    const handleGenerateRoomCode = (res) => {
      let data = res?.data;
      setGame(data);
    };

    socket.on("setGenerateRoomCode", handleGenerateRoomCode);

    return () => {
      socket.off("setGenerateRoomCode", handleGenerateRoomCode);
    };
  }, [socket, userId]);

  // if game?.auto_cancel
  useEffect(() => {
    if (game?.auto_cancel) {
      if (
        (game?.Acceptor_status &&
          userId?.toString() ===
            (game?.Created_by?._id?.toString()
              ? game?.Created_by?._id?.toString()
              : game?.Created_by)) ||
        (game?.Creator_Status &&
          userId?.toString() ===
            (game?.Accepetd_By?._id?.toString()
              ? game?.Accepetd_By?._id?.toString()
              : game?.Accepetd_By))
      ) {
        setAutoCancel(true);
      }
    }
  }, [
    game?.auto_cancel,
    game?.Acceptor_status,
    game?.Creator_Status,
    game?.Accepetd_By?._id,
    game?.Created_by?._id,
    userId,
  ]);

  useEffect(() => {
    if (
      game?.Room_code === "0" ||
      game?.Room_code === undefined ||
      game?.Room_code === null
    ) {
      if (autoCancel) {
        cancelBattle();
      }
    }
  }, [autoCancel, game?.Room_code]);

  useEffect(() => {
    if (
      game?.Game_type !== "LudoPrime" &&
      (secondsRemaining < 2 || !secondsRemaining) &&
      game?.Room_code === "0" &&
      secondsRemaining != null
    ) {
      Swal.fire({
        position: "center",
        icon: "error",
        title: "Room code timeout,Please cancel the game",
        showConfirmButton: true,
      });
    }
  }, [secondsRemaining, game?.Room_code, game?.Game_type]);

  // Calculation for Win Amount
  function winnAmount(gameAmount) {
    let profit = 0;
    if (gameAmount > 500) {
      profit = (gameAmount * settingList?.commissionRangeludo) / 100;
    } else if (gameAmount > 250 && gameAmount <= 500) {
      profit = settingList?.commissionRange3;
    } else if (gameAmount >= 50 && gameAmount <= 250) {
      profit = (gameAmount * settingList?.commissionRange2) / 100;
    }
    return gameAmount * 2 - profit * 2;
  }

  return (
    <>
      <div className="landing_page_main other_page_main">
        {/* <div className='pages_back_btn_div'>
          <Link to={-1}><MdOutlineKeyboardBackspace /></Link>
        </div> */}
        <div className="page_heading_div">
          <h2>Room Code</h2>
          <p>Player Provide the room-code for play the game.</p>
        </div>

        <>
          {/* players card */}
          {game && (
            <BattleCard
              userBattleContent={game}
              winAmount={winnAmount}
              settingList={settingList}
            />
          )}

          {/* room_code_card */}
          {game && game?.Room_code !== "0" && (
            <div className="room_code_div_main">
              <h2>
                Room Code is &nbsp;&nbsp;<span>{game?.Room_code}</span>
              </h2>
              <button className="copy_room_code_btn" onClick={() => copyCode()}>
                Copy Code <MdOutlineContentCopy className="icons" />
              </button>
            </div>
          )}

          {/* enter room code */}
          {game?.Status === "running" &&
            game?.Room_code === "0" &&
            game?.Created_by?._id == userId &&
            secondsRemaining > 2 &&
            game.Game_type !== "LudoPrime" && (
              <div className="enter_room_code">
                <div className="room_code_div_main room_code_waiting_div_main">
                  <h2>लूडो किंग से रूम कोड अपलोड करें</h2>
                  <div className="create_battle_main_div">
                    <h1 className="text-center" style={{ color: "#000" }}>
                      {secondsRemaining} Sec
                    </h1>
                    <div className="form-group">
                      <label style={{ color: "#000" }}>Enter Room Code</label>
                      <div className="craete_battle_input">
                        <input
                          type="number"
                          className="form-control common_input_box"
                          placeholder="Enter Room Code"
                          inputMode="numeric"
                          onChange={onChange}
                        />
                        {userBattle?.roomCodeLoading ? (
                          <img
                            src="/images/battle-loading.gif"
                            style={{ height: "20px", width: "20px" }}
                            className="img-fluid"
                          />
                        ) : (
                          <button
                            className="create_battle_btn"
                            onClick={generateRoomCode}
                          >
                            Set
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <marquee>
                    <p>
                      कृपया लूडो किंग से रुम कोड निकल कर SET ROOM CODE मे डाल दे
                    </p>
                  </marquee>
                </div>
              </div>
            )}

          {game?.Status === "running" &&
            game?.Game_type !== "LudoPrime" &&
            Object.keys(game) &&
            game.Created_by._id !== userId &&
            game?.Room_code === "0" &&
            showTimer && (
              <div className="room_code_div_main room_code_waiting_div_main">
                <h2> Waiting for Room Code</h2>
                <h1 style={{ color: "#fff" }}>{secondsRemaining} Sec</h1>
                <marquee>
                  <p>
                    कृपया इंतजार करे सामने वाला यूजर लूडो किंग से रूम कोड निकल
                    कर दे रहा है |
                  </p>
                </marquee>
              </div>
            )}

          {/* Ludo King / Prime Ludo download button */}
          {game?.Game_type !== "LudoPrime" && (
            <div className="ludo_download_buttons_div">
              <p> Play ludo game in Ludo King App</p>
              <div>
                <a href="https://ludokingnew.page.link/81RNFHkNENoqCtBN6">
                  <img className="mr-2" src="/images/app-store.jpeg" />
                </a>
                <a href="https://ludokingnew.page.link/FPqXbMi3W7tAvj5t9">
                  <img src="/images/google-play.jpeg" />
                </a>
              </div>
            </div>
          )}
          {game?.Game_type === "LudoPrime" && (
            <div className="ludo_download_buttons_div">
              <p> Play ludo game in Prime Ludo App</p>
              <div>
                <a href="https://primeludo.in/">
                  <img className="mr-2" src="/images/primeLudo.jpg" />
                </a>
              </div>
            </div>
          )}

          {/* game rules */}
          <div className="room_code_game_rules_div">
            <h3>Game Rules</h3>
            <ul>
              <li>
                ◉ यह {gamePath} है यहा आप SET ROOM CODE मे दुसरे गेम के कोड देते
                है या शेयर करते है तो टेबल कैंसल कर दिया जाएगा और Penalty लगा दी
                जाए
              </li>
              <li>◉ Record Every Game While Playing.</li>
              <li>◉ For Cancellation Of Game, Video Proof Is Necessary.</li>
              <li>
                ◉ महत्वपूर्ण नोट:कृपया गलत गेम परिणाम अपलोड न करें, अन्यथा आपके
                वॉलेट बैलेंस पर Penalty लगाई जायगी। गलत रिजल्ट अपडेट करने पर 50
                रुपये पेनल्टी लगेगी।
              </li>
              <li>
                ◉ महत्वपूर्ण नोट: यदि आप गेम के परिणामों को अपडेट नहीं करते हैं,
                तो आपके वॉलेट बैलेंस पर जुर्माना लगाया जाएगा। रिजल्ट अपडेट नहीं
                करने पर 25 रुपये पेनल्टी लगेगी।
              </li>
            </ul>
          </div>

          {/* match Status */}
          {!(userId === game?.Accepetd_By?._id && game?.Acceptor_status) &&
          !(userId === game?.Created_by?._id && game?.Creator_Status) ? (
            <div className="game_status_main">
              <h2>Update Game Status</h2>
              <p>
                After completion of your game, select the status of the game and
                post your screenshot below.
              </p>
              <div className="game_result_btn_div">
                <button
                  className="game_result_btn win_btn"
                  onClick={() => {
                    // if ( settingList?.autoResult && Boolean(game?.kingId)) {
                    //   setShowWinConfirm(true); // new quick flow
                    // } else {
                      handleShow_won(); // existing screenshot flow
                    // }
                  }}
                >
                  I Won
                </button>
                <button
                  className="game_result_btn lost_btn"
                  onClick={() => {
                    handleShow_lost();
                  }}
                >
                  I Lost
                </button>
                <button
                  className="game_result_btn cancel_btn"
                  onClick={() => {
                    handleShowCancel();
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="text-danger">
                {game?.Acceptor_status_reason === "auto cancel" ||
                game?.Creator_Status_Reason === "auto cancel" ? (
                  <span>
                    Your opponent canceled the game. Please go back to the
                    Battle Page and refresh.
                  </span>
                ) : game?.Status === "conflict" &&
                  game?.Acceptor_status &&
                  game?.Creator_Status ? (
                  <span>
                    Your game result is{" "}
                    {userId === game?.Accepetd_By?._id
                      ? game?.Acceptor_status
                        ? game?.Acceptor_status
                        : "not uploaded"
                      : game?.Creator_Status
                      ? game?.Creator_Status
                      : "not uploaded"}
                  </span>
                ) : (
                  <span>
                    You have{" "}
                    {userId === game?.Accepetd_By?._id
                      ? game?.Acceptor_status
                      : game?.Creator_Status}{" "}
                    the game
                  </span>
                )}
              </div>
              {!(
                game?.Acceptor_status_reason === "auto cancel" ||
                game?.Creator_Status_Reason === "auto cancel"
              ) && (
                <div className="text-success">
                  Please wait or connect with support.
                </div>
              )}
            </div>
          )}
        </>
      </div>

      {/* ============ WIN CONFIRM MODAL (kingId quick win) ============ */}
      <Modal
        show={showWinConfirm}
        onHide={() => setShowWinConfirm(false)}
        className="cancel_popup_reason_popup"
        centered
      >
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body>
          <h3 className="text-center">
            Are you sure you want to mark yourself as Winner?
          </h3>
          <div className="lost_confirm_main mt-4">
            <button
              style={{ width: "49%" }}
              className="btn btn-danger text-white results_btn"
              onClick={submitWinNoProof}
              disabled={isLoading}
            >
              {isLoading ? "Submitting..." : "Yes"}
            </button>
            <button
              style={{ width: "49%" }}
              className="no_lost_game_btn"
              onClick={() => setShowWinConfirm(false)}
            >
              No
            </button>
          </div>
        </Modal.Body>
      </Modal>

      {/* ============ W0N MODAL ============ */}
      <section className="win_modal">
  <Modal
    show={show_won}
    onHide={handleClose_won}
    className="cancel_popup_reason_popup"
    centered
  >
    <Modal.Header closeButton />
    <Modal.Body>
      <h3 className="text-center mb-3">Upload Game Result</h3>

      {/* ===== Hidden Inputs ===== */}
      {/* Camera */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: "none" }}
        onChange={uploadScreenshot}
      />

      {/* Gallery */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={uploadScreenshot}
      />

      {/* ===== Buttons ===== */}
      {!isUploadingImage && !awsImageUrl && (
        <div className="d-flex gap-2">
          <button
            className="btn btn-primary w-50 d-flex align-items-center justify-content-center"
            onClick={openCamera}
          >
            <IoCameraOutline className="me-2" />
            Camera
          </button>

          <button
            className="btn btn-secondary w-50 d-flex align-items-center justify-content-center"
            onClick={openGallery}
          >
            <IoImagesOutline className="me-2" />
            Gallery
          </button>
        </div>
      )}

      {/* ===== Uploading State ===== */}
      {isUploadingImage && (
        <div className="mt-3 text-center">
          <img
            src="/images/battle-loading.gif"
            style={{ height: 22, width: 22 }}
            className="me-2"
          />
          Screenshot uploading… please wait
        </div>
      )}

      {/* ===== Success State ===== */}
      {!isUploadingImage && input && awsImageUrl && (
        <div className="mt-3 text-success text-center">
          <p className="mb-1">{input.name}</p>
          <p>Screenshot ready for submission</p>
        </div>
      )}

      {/* ===== Submit Button ===== */}
      {awsImageUrl && !isUploadingImage && (
        <button
          className="btn btn-danger mt-3 w-100"
          onClick={submitwon}
          disabled={isLoading}
        >
          {isLoading ? "Submitting..." : "Submit Result"}
        </button>
      )}
    </Modal.Body>
  </Modal>
</section>


      {/* ============ LOST MODAL ============ */}
      <section>
        <Modal
          show={show_lost}
          onHide={handleClose_lost}
          className="cancel_popup_reason_popup"
          aria-labelledby="contained-modal-title-vcenter"
          centered
        >
          <Modal.Header closeButton></Modal.Header>
          <Modal.Body>
            <div>
              <h3>Are you sure you Lost this game?</h3>
              <h3>क्या आप निश्चित हैं कि आप यह गेम हार गए हैं?</h3>
              <div className="checkbox_game">
                <input
                  type="checkbox"
                  id="loast"
                  name="loast"
                  value="Yes, lost"
                  checked={isChecked}
                  onChange={handleChangeCheckbox}
                />
                <label htmlFor="loast"> Yes, I Confirm</label>
              </div>
              <div className="lost_confirm_main">
                {isLoading ? (
                  <p className="btn btn-danger mt-3 text-white results_btn w-100">
                    Wait.....
                  </p>
                ) : (
                  <input
                    disabled={!isChecked}
                    type="submit"
                    value="Yes, I Lost"
                    className="btn btn-danger mt-3 text-white results_btn"
                    style={{ width: "49%" }}
                    onClick={ submitLoss}
                  />
                )}
                <button
                  onClick={handleClose_lost}
                  className="no_lost_game_btn"
                  style={{ width: "49%" }}
                >
                  No
                </button>
              </div>
            </div>
          </Modal.Body>
        </Modal>
      </section>

      {/* ============ CANCEL MODAL ============ */}
      <section className="game_result_submit_model">
        <Modal
          show={showCancel}
          onHide={handleCloseCancel}
          className="cancel_popup_reason_popup"
          aria-labelledby="contained-modal-title-vcenter"
          centered
        >
          <Modal.Header closeButton></Modal.Header>
          <Modal.Body>
            <div>
              <h3>We would like to know more</h3>
              <h5>Select Reason for cancelling</h5>
              <div className="game_cancel_reasons_main">
                <button
                  onClick={() => ChoosecancelReason("No Romm code")}
                  className={
                    selectedCancelReason === "No Romm code" ? "active" : ""
                  }
                >
                  No Room code
                </button>
                <button
                  onClick={() => ChoosecancelReason("Not Joined")}
                  className={
                    selectedCancelReason === "Not Joined" ? "active" : ""
                  }
                >
                  Not Joined
                </button>
                <button
                  onClick={() => ChoosecancelReason("Not Playing")}
                  className={
                    selectedCancelReason === "Not Playing" ? "active" : ""
                  }
                >
                  Not Playing
                </button>
                <button
                  onClick={() => ChoosecancelReason("Don't want to play")}
                  className={
                    selectedCancelReason === "Don't want to play"
                      ? "active"
                      : ""
                  }
                >
                  Don't want to play
                </button>
                <button
                  onClick={() => ChoosecancelReason("Opponent Absuing")}
                  className={
                    selectedCancelReason === "Opponent Absuing" ? "active" : ""
                  }
                >
                  Opponent Absuing
                </button>
                <button
                  onClick={() => ChoosecancelReason("Game not started")}
                  className={
                    selectedCancelReason === "Game not started" ? "active" : ""
                  }
                >
                  Game not started
                </button>
              </div>

              {showOtherReason && (
                <div className="form-group mt-3">
                  <textarea
                    className="form-control border-secondary"
                    placeholder="Write your Reason......"
                    rows="3"
                  ></textarea>
                </div>
              )}

              {isLoading ? (
                <p className="btn btn-danger mt-3 text-white results_btn w-100">
                  Wait.....
                </p>
              ) : (
                <input
                  type="submit"
                  className="btn btn-danger mt-3 text-white results_btn w-100"
                  onClick={cancelBattle}
                  value="Submit"
                />
              )}
            </div>
          </Modal.Body>
        </Modal>
      </section>

      {/* ============ AUTO CANCEL ============ */}
      <section className="game_result_submit_model">
        <Modal
          show={autoCancel}
          className="cancel_popup_reason_popup"
          aria-labelledby="contained-modal-title-vcenter"
          centered
        >
          <Modal.Header closeButton></Modal.Header>
          <Modal.Body>
            <div>
              <h3>
                <b>Game Cancelled By Opponent</b>
              </h3>
              <h5>Auto Cancelling Game</h5>
              <h5>Thank your for your patience</h5>
              <button className="btn btn-danger mt-3 text-white results_btn w-100">
                Please Wait...
              </button>
            </div>
          </Modal.Body>
        </Modal>
      </section>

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

export default RoomCodeComponent;
