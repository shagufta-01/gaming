import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const CasualRender = (props) => {
  const { game } = props;
  console.log(game);

  return (
    <>
      <div className="battle_card_main running_bet_card batting_card_animation_in">
        <div className="battle_card_header">
          <h3>
            Game Play between{" "}
            <b>
              {" "}
              <span> {game?.user1}</span> & <span>{game?.user2}</span>
            </b>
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
              {game?.gameAmt}
            </h4>
          </div>

          <div className="battle_card_body_details">
            <img
              src="https://cdn-icons-png.flaticon.com/128/7960/7960356.png"
              className="img-fluid vs_img"
            />
          </div>

          <div className="battle_card_body_details">
            <h4>Winning Prize</h4>
            <h4>
              <img
                src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                className="img-fluid rk_coin"
              />{" "}
              {game.winAmont}
            </h4>
          </div>
        </div>
      </div>
    </>
  );
};

export default CasualRender;
