import React, { useEffect, useState } from "react";
import { TfiCup } from "react-icons/tfi";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const CarromBattles = ({ socket, size }) => {
  const [battle, setBattle] = useState([]);
  const [ownRunning, setOwnRunning] = useState([]);
  const [otherBattles, setOtherBattles] = useState([]);

  const navigate = useNavigate();
  useEffect(() => {
    socket.emit("autoCaromBatles", null);
  }, [size]);
  useEffect(() => {
    socket.on("setAutoCaromBattles", (res) => {
      console.log(res);
      setBattle(res?.data);
    });
  }, [socket]);
  const userId = localStorage.getItem("udata");
  const joinnPlayer = (game_id) => {
    socket.emit("requestToPlay", { game_id, userId });
    socket.on("setRequestToPlay", (res) => {
      if (res?.status) {
        console.log(res?.data?.Created_by);
        socket.emit("autoCaromBatles", null);
        if (res.data?.Status === "requested") {
          if (res?.data?.Created_by === userId) {
            navigate(`/find-carom/${res?.data?._id}`);
          }
        }
        if (res.data?.Status === "running") {
          if (res?.data?.Accepetd_By === userId) {
            navigate(`/find-carom/${res?.data?._id}`);
          }
        }
      } else {
        if (res?.reqId === userId) {
          Swal.fire({
            title: res?.msg,
            icon: "error",
          });
        }
      }
    });
  };
  useEffect(() => {
    let ownrun =
      battle &&
      battle.filter((item) => {
        if (
          (item.Created_by === userId || item.Accepetd_By === userId) &&
          item.Status === "running"
        ) {
          return item;
        }
      });
    let other =
      battle &&
      battle.filter((item) => {
        if (item.Status !== "running") {
          return item;
        }
      });
    setOwnRunning(ownrun);
    setOtherBattles(other);
  }, [battle]);
  return (
    <>
      <div className="landing_page_main other_page_main">
        {ownRunning &&
          ownRunning.map((value) => {
            return (
              <div className="battle_card_main running_bet_card batting_card_animation_in">
                <div className="battle_card_header">
                  <h3>
                    Amount
                    <b>
                      {" "}
                      <span>: {value.Game_Ammount}</span>
                    </b>
                  </h3>
                  <h3>
                    Playing
                    <b>
                      {" "}
                      <span>: {"26"}</span>
                    </b>
                  </h3>
                </div>

                <div className="battle_card_body">
                  <div className="battle_card_body_details">
                    <h4>
                      <TfiCup className="pe-2" />
                      {value.Game_Ammount * 2}
                    </h4>
                  </div>

                  {/* <div className='battle_card_body_details'>
                        <img src='https://cdn-icons-png.flaticon.com/128/7960/7960356.png' className='img-fluid vs_img' />
                    </div> */}

                  <div className="battle_card_body_details mb-3">
                    {(value.Status === "new" ||
                      (value.Status === "requested" &&
                        value.Created_by !== userId)) && (
                      <button
                        className="battle_play_btn"
                        onClick={() => joinnPlayer(value._id)}
                        style={{
                          backgroundColor:
                            value?.Status === "requested" &&
                            (value.Created_by !== userId ||
                              value.Accepetd_By !== userId)
                              ? "tomato"
                              : "green",
                        }}
                      >
                        PLAY
                      </button>
                    )}
                    {((value.Status === "running" &&
                      (value.Created_by == userId ||
                        value.Accepetd_By == userId)) ||
                      (value.Status === "requested" &&
                        value.Created_by == userId)) && (
                      <button
                        className="battle_play_btn"
                        onClick={() => navigate(`/find-carom/${value?.id}`)}
                      >
                        VIEW
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        {otherBattles &&
          otherBattles.map((value) => {
            return (
              <div className="battle_card_main running_bet_card batting_card_animation_in">
                <div className="battle_card_header">
                  <h3>
                    Amount
                    <b>
                      {" "}
                      <span>: {value.Game_Ammount}</span>
                    </b>
                  </h3>
                  <h3>
                    Playing
                    <b>
                      {" "}
                      <span>: {"26"}</span>
                    </b>
                  </h3>
                </div>

                <div className="battle_card_body">
                  <div className="battle_card_body_details">
                    <h4>
                      <TfiCup className="pe-2" />
                      {value.Game_Ammount * 2}
                    </h4>
                  </div>

                  {/* <div className='battle_card_body_details'>
                        <img src='https://cdn-icons-png.flaticon.com/128/7960/7960356.png' className='img-fluid vs_img' />
                    </div> */}

                  <div className="battle_card_body_details mb-3">
                    {(value.Status === "new" ||
                      (value.Status === "requested" &&
                        value.Created_by !== userId)) && (
                      <button
                        className="battle_play_btn"
                        onClick={() => joinnPlayer(value._id)}
                        style={{
                          backgroundColor:
                            value?.Status === "requested" &&
                            (value.Created_by !== userId ||
                              value.Accepetd_By !== userId)
                              ? "tomato"
                              : "green",
                        }}
                      >
                        PLAY
                      </button>
                    )}
                    {((value.Status === "running" &&
                      (value.Created_by == userId ||
                        value.Accepetd_By == userId)) ||
                      (value.Status === "requested" &&
                        value.Created_by == userId)) && (
                      <button
                        className="battle_play_btn"
                        onClick={() => navigate(`/find-carom/${value?.id}`)}
                      >
                        VIEW
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </>
  );
};

export default CarromBattles;
