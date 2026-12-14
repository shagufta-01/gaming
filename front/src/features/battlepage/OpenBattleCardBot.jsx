import React, { useState, useEffect } from "react";
import { MdOutlineDelete } from "react-icons/md";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import CustomPopup from "../../components/CustomPopup";
import { useDispatch } from "react-redux";
import { updateBotRunningApi } from "./battleApi";

const OpenBattleCardBot = (props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [disable, setDisable] = useState(false);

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

  const acceptChallange = (id) => {
    dispatch(updateBotRunningApi(id)).then((res) => {
      if (!res?.payload?.status) {
        setErrorState(res?.payload?.msg);
        setShowPopup(true);
        setSuccessState(false);
      }
    });
  };

  return (
    <>
      <div className="battle_card_main open_Battle_bg">
        <div className="battle_card_header">
          <h3>
            Challange From <span>{allgame?.Created_by}</span>
          </h3>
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
            {/* waiting gif */}
            {/* created by other end user (play btn) */}
            {allgame?.Status == "new" && (
              <>
                <button
                  className="battle_play_btn"
                  disabled={disable}
                  onClick={() => {
                    disablebtn();
                    acceptChallange(allgame?._id);
                  }}
                >
                  Play
                </button>
              </>
            )}
            {/* game created by other user and accept my request (start) */}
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

export default OpenBattleCardBot;
