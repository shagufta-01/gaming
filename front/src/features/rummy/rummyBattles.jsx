import React, { useEffect, useState } from "react";
import { TfiCup } from "react-icons/tfi";
import { useNavigate } from "react-router-dom";

const RummyBattles = ({ socket, size }) => {
  const [battle, setBattle] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    socket.emit("autoRummyBattles", null);
  }, [size]);
  useEffect(() => {
    socket.on("setAutoRummyBattles", (res) => {
      console.log(res);
      setBattle(res?.data);
    });
  }, [socket]);
  return (
    <>
      <div className="landing_page_main other_page_main">
        {battle &&
          battle.map((value) => {
            return (
              <div className="battle_card_main running_bet_card batting_card_animation_in">
                <div className="battle_card_header">
                  <h3>
                    Amount
                    <b>
                      {" "}
                      <span>: {value.amount}</span>
                    </b>
                  </h3>
                  <h3>
                    Playing
                    <b>
                      {" "}
                      <span>: {value.playing}</span>
                    </b>
                  </h3>
                </div>

                <div className="battle_card_body">
                  <div className="battle_card_body_details">
                    <h4>
                      <TfiCup className="pe-2" />
                      {value.amount}
                    </h4>
                  </div>

                  {/* <div className='battle_card_body_details'>
                        <img src='https://cdn-icons-png.flaticon.com/128/7960/7960356.png' className='img-fluid vs_img' />
                    </div> */}

                  <div className="battle_card_body_details mb-3">
                    <button
                      className="battle_play_btn"
                      onClick={() => navigate("/rummy-players")}
                    >
                      Play
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </>
  );
};

export default RummyBattles;
