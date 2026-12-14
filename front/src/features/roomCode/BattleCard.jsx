import React from "react";

const BattleCard = (props) => {
  const { userBattleContent, winAmount, settingList } = props;

  return (
    <>
      <div className="room_code_player_card">
        <div className="battle_card_main ">
          <div className="battle_card_header">
            <div className="battle_card_body_details">
              <h4>{userBattleContent?.Created_by?.Name}</h4>
              <img src="/images/Avatar2.png" className="img-fluid user_img" />
            </div>
            <div className="battle_card_body_details">
              <h4>{userBattleContent?.Accepetd_By?.Name}</h4>
              <h4></h4>
              <img src="/images/Avatar2.png" className="img-fluid user_img" />
            </div>
          </div>

          <div className="battle_card_body">
            <div className="battle_card_body_details">
              <h4>Entry Fee</h4>
              <h4>
                <img
                  src="https://cdn-icons-png.flaticon.com/128/10432/10432943.png"
                  className="img-fluid rk_coin"
                />
                {userBattleContent?.Game_Ammount}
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
                />
                {winAmount(
                  userBattleContent?.Game_Ammount,
                  settingList?.commissionRangeludo,
                )}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default BattleCard;
