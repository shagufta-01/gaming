import React, { useState, useEffect } from "react";
import { MdOutlineDelete } from "react-icons/md";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import CustomPopup from "../../components/CustomPopup";

const OpenBattleCard = (props) => {
  const navigate = useNavigate();
  const [disable, setDisable] = useState(false);
  const [myOpenBattleCk, mySetOpenBattleCk] = useState(false);

  const [showPopup, setShowPopup] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  const {
    allgame,
    userId,
    winnAmount,
    game_type,
    socket,
    commissionRangeludo,
  } = props;

  useEffect(() => {
    Cookies.set("myOpenBattleCk");
  }, [allgame, userId, winnAmount, game_type, socket, commissionRangeludo]);

  const disablebtn = (id) => {
    setDisable(true);
    setTimeout(() => {
      setDisable(false);
    }, 5000);
  };

  const deleteBattle = (id) => {
    socket.emit("deleteBattle", userId, id);
    socket.on("setDeleteBattle", (res) => {
      if (res.status === false) {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(false);
      }
    });
  };
  const acceptChallange = (id) => {
    socket.emit("acceptBattle", userId, id);
    socket.on("setAcceptBattle", (res) => {
      if (res.status === false) {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(false);
      } else {
        setShowPopup(true);
        setSuccessState(true);
        setErrorState(res?.msg);
      }
    });
  };

  const rejectChallange = (id) => {
    socket.emit("rejectBattle", userId, id);
    socket.on("setRejectBattle", (res) => {
      if (res.status === false) {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(false);
      }
    });
  };
  const reqChallange = (id) => {
    if (game_type === "LudoPrime") {
      if (allgame?.Status === "requested") {
        socket.emit("requestGameTypeBattle", userId, id);
        socket.on("setRequestBattle", (res) => {
          if (res.status === false) {
            setErrorState(res?.msg);
            setShowPopup(true);
            setSuccessState(false);
          } else {
            if (
              res?.data?.Status === "running" &&
              res?.data?.Accepetd_By?._id !== userId &&
              res?.data?.Created_by?._id === userId
            ) {
              navigate(`/viewgame/${game_type}/${res?.data?._id}`);
            }
          }
        });
      }
    } else if (game_type === "ludo4G") {
      socket.emit("requestOwnGameType", userId, id);
      socket.on("setRequestBattle", (res) => {
        if (res.status === false) {
          setErrorState(res?.msg);
          setShowPopup(true);
          setSuccessState(false);
        } else {
          navigate(`/viewgame/${game_type}/${res?.data?._id}`);
        }
      });
    } else {
      if (allgame?.Status === "requested") {
        socket.emit("requestBattle", userId, id);
        socket.on("setRequestBattle", (res) => {
          if (res.status === false) {
            setErrorState(res?.msg);
            setShowPopup(true);
            setSuccessState(false);
          } else {
            let data = res?.data;
            if (
              res?.data?.Created_by?._id === userId &&
              res?.data?.Accepetd_By?._id !== userId &&
              res?.data?.Status === "running"
            ) {
              navigate(`/viewgame/${game_type}/${data?._id}`);
            }
          }
        });
      }
    }
  };
  const updateChallenge = (id) => {
    socket.emit("updateBattle", userId, id, { Acceptor_seen: true });
    socket.on("setUpdateBattle", (res) => {
      if (res.status === false) {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(false);
      } else {
        let data = res?.data;
        if (
          userId !== allgame?.Created_by?._id &&
          res?.data?.Accepetd_By?._id === userId
        ) {
          navigate(`/viewgame/${game_type}/${data?._id}`);
        }
      }
    });
  };
  return (
    <>
      <div className="battle_card_main batting_card_animation_in">
        <div className="battle_card_header">
          <h3>
            Challange From <span>{allgame?.Created_by?.Name}</span>
          </h3>
          {userId == allgame?.Created_by?._id && allgame?.Status == "new" && (
            <button
              className="battle_delete_btn"
              onClick={() => deleteBattle(allgame?._id)}
            >
              {" "}
              Delete
            </button>
          )}
          <>
            {allgame?.Status === "requested" && (
              <h3>
                {" "}
                Accepted By <span>{allgame?.Accepetd_By?.Name}</span>
              </h3>
            )}
          </>
        </div>

        <div className="battle_card_body">
          <div className="battle_card_body_details">
            <h4>Entry Fee</h4>
            <h4>
              <img
                src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                className="img-fluid rk_coin"
              />{" "}
              {allgame?.Game_Ammount}
            </h4>
          </div>

          {/* OTHER USER press play btn and request to accept play(start reject btn) */}
          <div className="battle_card_body_details">
            {userId == allgame?.Created_by?._id &&
              allgame?.Status == "requested" && (
                <>
                  <audio src="/sounds/gamenoty.wav" autoPlay />
                  <button
                    className="battle_play_btn"
                    style={{ backgroundColor: "#1b9547" }}
                    disabled={disable}
                    onClick={() => {
                      disablebtn();
                      reqChallange(allgame?._id);
                    }}
                  >
                    Start
                  </button>
                  <button
                    className="battle_play_btn battle_cancel_btn"
                    onClick={() => rejectChallange(allgame?.id)}
                  >
                    Reject
                  </button>
                </>
              )}
            {/* waiting gif */}
            {userId == allgame?.Created_by?._id && allgame?.Status == "new" && (
              <img
                src="/images/battle-loading.gif"
                className="img-fluid batting_loader"
              />
            )}
            {/* created by other end user (play btn) */}
            {userId !== allgame?.Created_by?._id &&
              allgame?.Status == "new" && (
                <>
                  <button
                    className="battle_play_btn"
                    disabled={disable}
                    onClick={() => {
                      disablebtn();
                      acceptChallange(allgame?._id);
                    }}
                    id="play_col"
                  >
                    Play
                  </button>
                </>
              )}
            {/* game created by other end user and me request to play */}
            {userId !== allgame?.Created_by?._id &&
              allgame?.Status == "requested" && (
                <div className="d-flex  align-items-center">
                  <audio src="/sounds/gamenoty.wav" autoPlay />
                  <button className="battle_play_btn" id="requst">
                    Requested
                  </button>
                  <button
                    className="battle_play_btn battle_cancel_btn"
                    onClick={() => rejectChallange(allgame?._id)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            {/* game created by other user and accept my request (start) */}
            {userId !== allgame?.Created_by?._id &&
              allgame?.Status == "running" && (
                <div className="">
                  <audio src="/sounds/gamenoty.wav" autoPlay />
                  <button
                    className="battle_play_btn"
                    disabled={disable}
                    onClick={(e) => {
                      disablebtn(allgame?._id);
                      updateChallenge(allgame?._id);
                    }}
                  >
                    Start
                  </button>
                </div>
              )}
            {/* {userId == allgame?.Created_by?._id &&
              allgame.Status == "requested" && (
                <span>{allgame?.Accepetd_By.Name}</span>
              )} */}
          </div>

          <div className="battle_card_body_details">
            <h4>Winning Prize</h4>
            <h4>
              <img
                src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                className="img-fluid rk_coin"
              />{" "}
              {winnAmount(allgame?.Game_Ammount, commissionRangeludo)}
            </h4>
          </div>
        </div>
      </div>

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

export default OpenBattleCard;
