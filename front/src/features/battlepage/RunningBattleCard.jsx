import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const RunningBattleCard = (props) => {
  const { runnig, user, commissionRangeludo, winnAmount } = props;
  const navigate = useNavigate();
  const [commissionCk, setCommisionCk] = useState();
  const toRoomCodePage = (id) => {
    navigate(`/viewgame/${props.game_type}/${id}`);
  };
  // function winnAmount(gameAmount, addCaseSetting) {
  //     let profit = null;
  //     profit = (gameAmount * addCaseSetting) / 100;
  //     return gameAmount * 2 - profit * 2;
  // }
  return (
    <>
      {/* <div className="running_bet_card_main">
        <div className="battle_card_main running_bet_card batting_card_animation_out">
          <div className="battle_card_header">
            <h3>
              Game Play between <span> {runnig?.Created_by?.Name}</span> &{" "}
              <span>{runnig?.Accepetd_By?.Name}</span>
            </h3>
          </div>

          <div className="battle_card_body">
            <div className="battle_card_body_details">
              <h4>Entry Fee</h4>
              <h4>
                <img
                  src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                  className="img-fluid rk_coin"
                />
                {runnig.Game_Ammount}
              </h4>
            </div>

            {user == runnig.Accepetd_By._id || user == runnig.Created_by._id ? (
              <button
                disabled={props.disableView}
                className={
                  runnig.Status === "conflict"
                    ? `battle_play_btn bg-danger`
                    : `battle_play_btn view_btn`
                }
                onClick={() => toRoomCodePage(runnig?._id)}
              >
                {runnig.Status === "conflict" ? "VIEW CONFLICT" : "VIEW"}
              </button>
            ) : (
              <div className="battle_card_body_details">
                <img
                  src="https://cdn-icons-png.flaticon.com/128/7960/7960356.png"
                  className="img-fluid vs_img"
                />
              </div>
            )}
            <div className="battle_card_body_details">
              <h4>Winning Prize</h4>
              <h4>
                <img
                  src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                  className="img-fluid rk_coin"
                />{" "}
                {winnAmount(
                  runnig.Game_Ammount,
                  localStorage.getItem("commisionRangeLudo") ??
                    commissionRangeludo,
                )}
              </h4>
            </div>
          </div>
        </div>
      </div> */}
      <div className="running_bet_card_main">
        <div className="battle_card_main running_bet_card batting_card_animation_out">
          <div className="battle_card_header">
            <div className="battle_card_header_inner">
              <h3>Playing For</h3>
              <img
                src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                className="rupee_symbol"
              />{" "}
              <h4> {runnig.Game_Ammount}</h4>
            </div>
            <div className="battle_card_header_inner">
              <h3>Prize</h3>{" "}
              <img
                src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                className="rupee_symbol"
              />{" "}
              <h4>
                {" "}
                {winnAmount(
                  runnig.Game_Ammount,
                  localStorage.getItem("commisionRangeLudo") ??
                    commissionRangeludo,
                )}
              </h4>
            </div>
          </div>

          <div className="battle_card_body">
            <div className="battle_card_body_details new_battle_card_body_details">
              <img src="../images/Avatar2.png" className="img-fluid" />
              <h4>{runnig?.Created_by?.Name}</h4>
            </div>

            {user == runnig.Accepetd_By._id || user == runnig.Created_by._id ? (
              <button
                disabled={props.disableView}
                className={
                  runnig.Status === "conflict"
                    ? `battle_play_btn bg-danger`
                    : `battle_play_btn view_btn`
                }
                onClick={() => toRoomCodePage(runnig?._id)}
              >
                {runnig.Status === "conflict" ? "VIEW CONFLICT" : "VIEW"}
              </button>
            ) : (
              <div className="battle_card_body_details">
                <img
                  src="https://cdn-icons-png.flaticon.com/128/17401/17401872.png"
                  className="img-fluid vs_img"
                />
              </div>
            )}
            <div className="battle_card_body_details new_battle_card_body_details">
              <img src="../images/Avatar2.png" className="img-fluid" />

              <h4>{runnig?.Accepetd_By?.Name}</h4>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RunningBattleCard;
