import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { imageBaseUrl } from "../../utils/helperFunction";
const LudoGameList = ({ gameList }) => {
  const [time, setTime] = useState(0);
  let imgArray = [
    "/images/ludo1.png",
    "/images/ludo2.png",
    "/images/ludo-2-token.png",
    "/images/ludo-1-cut.png",
  ];
  useEffect(() => {
    setTimeout(() => {
      setTime(3);
    }, 3000);
  }, []);
  return (
    <>
      <div className="game_details_main">
        <div className="">
          {/* <div className="row">
            <div className="col-6 col-lg-6 col-md-6 col-sm-12">
              <div className="landing_page_game_card">
                <h4 className="blinking_text">Live</h4>
                <Link>
                  <img src="/images/ludo-classic1.png" className="img-fluid" />
                </Link>
              </div>
            </div>

            <div className="col-6 col-lg-6 col-md-6 col-sm-12">
              <div className="landing_page_game_card">
                <h4 className="blinking_text">Comming Soon</h4>
                <Link>
                  <img
                    src="/images/udo-classic-speed1.png"
                    className="img-fluid"
                  />
                </Link>
              </div>
            </div>
          </div> */}
          {gameList &&
            gameList.map((game, index) => (
              <div className=" single_main_game" key={index}>
                <div className="row">
                  {game.variant &&
                    game.variant.map(
                      (variant, variantIndex) =>
                        !variant.lock && (
                          <div
                            key={variantIndex}
                            className="col-6 col-lg-6 col-md-6 col-sm-12"
                          >
                            <div className="landing_page_game_card">
                              <h4 className="blinking_text">
                                {variant?.coming_soon === false
                                  ? "Comming Soon"
                                  : "Live"}
                              </h4>
                              <Link
                                onClick={() =>
                                  localStorage.setItem(
                                    "gameR",
                                    variant.variant_type,
                                  )
                                }
                                to={
                                  variant?.coming_soon
                                    ? variant.variant_type === "prime-rummy"
                                      ? `/rummy-battles`
                                      : `/battle/${variant.variant_type}`
                                    : "#"
                                }
                                key={variantIndex}
                              >
                                <img
                                  src={
                                    time === 3
                                      ? `${imageBaseUrl}${variant.file}`
                                      : imgArray[variantIndex]
                                  }
                                  alt={variant.variant_type}
                                  className="img-fluid"
                                />
                              </Link>
                            </div>
                          </div>
                        ),
                    )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </>
  );
};

export default LudoGameList;
