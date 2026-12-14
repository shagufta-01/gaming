import React, { useEffect, useState } from "react";
import { MdOutlineDelete } from "react-icons/md";
import {
  battleDelete,
  acceptBattle,
  rejectBattle,
  requestBattle,
  updateBattle,
} from "./battleApi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

import Swal from "sweetalert2";
import CustomPopup from "../../components/CustomPopup";
const OpenBattleCardOther = (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = {
    prevPath: location.pathname,
  };
  const [disable, setDisable] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  const {
    allgame,
    userId,
    winnAmount,
    socket,
    game_type,
    commissionRangeludo,
  } = props;

  const closePopup = () => {
    setShowPopup(false);
    setHide(true);
  };

  const disablebtn = () => {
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
      let gameType = "LudoPrime";
      socket.emit("requestGameTypeBattle", userId, id, gameType);
      socket.on("setRequestBattle", (res) => {
        if (res.status === false) {
          setErrorState(res?.msg);
          setShowPopup(true);
          setSuccessState(false);
        }
      });
    } else if (game_type === "ludo4G") {
      socket.emit("requestOwnGameType", userId, id);
      socket.on("setRequestBattle", (res) => {
        if (res.status === false) {
          setErrorState(res?.msg);
          setShowPopup(true);
          setSuccessState(false);
        }
      });
    } else {
      socket.emit("requestBattle", userId, id);
      socket.on("setRequestBattle", (res) => {
        if (res.status === false) {
          setErrorState(res?.msg);
          setShowPopup(true);
          setSuccessState(false);
        }
      });
    }
  };
  const updateChallenge = (id) => {
    socket.emit("updateBattle", userId, id, { Acceptor_seen: true });
    socket.on("setRequestBattle", (res) => {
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
      <div className="battle_card_main open_Battle_bg">
        <div className="battle_card_header">
          <h3>
            Challange From <span>{allgame?.Created_by?.Name}</span>
          </h3>
          {/* delete challange  */}
          {userId == allgame?.Created_by?._id && allgame?.Status == "new" && (
            <button
              className="battle_delete_btn"
              onClick={() => deleteBattle(allgame?._id)}
            >
              {" "}
              Delete{" "}
            </button>
          )}

          {/* <h3>Accepted By <span>{allgame?.Accepetd_By?.Name}</span></h3>
          {console.log("xcv", allgame)} */}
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
            {/* when game is accepted by other end user(requested) start btn */}
            {userId == allgame?.Created_by?._id &&
              allgame?.Status == "requested" && (
                <div className="d-flex ml-auto align-items-center">
                  <audio src="/sounds/gamenoty.wav" autoPlay />
                  <button
                    className="battle_play_btn"
                    disabled={disable}
                    onClick={(e) => {
                      disablebtn(allgame?._id);
                      reqChallange(allgame?._id);
                    }}
                  >
                    {" "}
                    START{" "}
                  </button>
                  <button className="battle_play_btn">Wait</button>
                  <button
                    className="battle_play_btn"
                    onClick={() => rejectChallange(allgame?._id)}
                  >
                    REJECT
                  </button>
                </div>
              )}

            {/* game created by other end user(play btn) */}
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

            {/* waiting gif */}
            {userId == allgame?.Created_by?._id && allgame?.Status == "new" && (
              <button className="battle_play_btn">WAIT</button>
            )}

            {/* game created by other end user (requested by me) */}
            {userId !== allgame?.Created_by?._id &&
              allgame?.Status == "requested" && (
                <div className="d-flex  align-items-center">
                  <audio src="/sounds/gamenoty.wav" autoPlay />
                  <button className="battle_play_btn" id="requst">
                    REQUESTED
                  </button>
                  <button
                    className="battle_play_btn"
                    onClick={() => rejectChallange(allgame?.id)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            {/* when request is accept on ther end (game created by other end user)(start btn) */}
            {userId !== allgame?.Created_by?._id &&
              allgame?.Status == "running" && (
                <>
                  <audio src="/sounds/gamenoty.wav" autoPlay />
                  <button
                    className="battle_play_btn"
                    disabled={disable}
                    onClick={(e) => {
                      disablebtn();
                      updateChallenge(allgame?._id);
                    }}
                  >
                    Start
                  </button>
                </>
              )}
            {/* game is acccepted by other end user (requesting to accept play) (name avtar display) */}
            {userId == allgame?.Created_by?._id &&
              allgame.Status == "requested" && (
                <span className="">{allgame?.Accepetd_By.Name}</span>
              )}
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

export default OpenBattleCardOther;
