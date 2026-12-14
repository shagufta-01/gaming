import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
const FindPlayerCarom = ({ socket, size }) => {
  const { gameId } = useParams();
  const [nofound, setNofound] = useState(false);
  const [game, setGame] = useState();

  const navigate = useNavigate();
  const audioRef = useRef(null);
  const [userProfileData, setuserProfileData] = useState(null);
  const userId = localStorage.getItem("udata");
  useEffect(() => {
    socket.emit("getCaromById", { game_id: gameId });
  }, [gameId]);
  useEffect(() => {
    socket.on("setCaromById", (res) => {
      console.log(res);
      setGame(res?.data);
      console.logres?.data();
      if (res?.data?.Accepetd_By?.id && res?.data?.Status === "running") {
        setTimeout(() => {
          setNofound(true);
        }, 2000);
      }
      if (res?.data?.Status === "new") {
        setNofound(null);
        setTimeout(() => {
          navigate("/carom-battles");
        }, 2000);
      }
    });
  }, [socket]);

  console.log(nofound);

  // get user profile data socket ======================
  useEffect(() => {
    socket.emit("getUserProfile", userId);
  }, [size]);
  useEffect(() => {
    socket.on("setUserProfile", (data) => {
      if (data?.data) {
        setuserProfileData(data.data);
      }
    });
  }, [socket]);

  // useEffect(() => {
  //     if (audioRef.current) {
  //         audioRef.current.play();
  //     }
  //     const searchTimer = setTimeout(() => {
  //         setNofound(null);
  //         const navigateTimer = setTimeout(() => {
  //             navigate('/carom-battles');
  //         }, 1000);
  //         return () => clearTimeout(navigateTimer);
  //     }, 15000);

  //     return () => {
  //         clearTimeout(searchTimer);
  //         if (audioRef.current) {
  //             audioRef.current.pause();
  //             audioRef.current.currentTime = 0;
  //         }
  //     };
  // }, [navigate]);
  return (
    <>
      <div className="landing_page_main other_page_main finding_player_page">
        <audio ref={audioRef} src="/path/to/your/audio/file.mp3" />
        <div className="players_find_main_div">
          <div className="player_one_main_div player__box">
            <img
              className="img-fluid"
              src={userProfileData?.avatar}
              alt="Player 1"
            />
            <h5>{userProfileData?.Name} </h5>
          </div>

          <div className="player__box">
            <div className="battle_card_body_details">
              <img
                src="https://cdn-icons-png.flaticon.com/128/7960/7960356.png"
                className="img-fluid vs_img"
                alt="VS"
              />
            </div>
          </div>
          {nofound === true && (
            <div className="player_one_main_div">
              <img
                className="img-fluid"
                src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                alt="Player 2"
              />
              <h5>
                {game?.Accepetd_By?.id !== userId
                  ? game?.Accepetd_By?.Name
                  : game?.Created_by?.Name}{" "}
              </h5>
            </div>
          )}
          {nofound === false && (
            <div div className="player__box">
              <div className="scroll-animation">
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 2"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 3"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 4"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 2"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 3"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 4"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 5"
                  />
                </div>
                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>

                <div className="player_one_main_div">
                  <img
                    className="img-fluid"
                    src="https://thumbs.dreamstime.com/b/football-player-avatar-red-uniform-black-hair-220726663.jpg"
                    alt="Player 6"
                  />
                </div>
              </div>
            </div>
          )}
          {nofound === null && (
            <div className="no_player_found_div player__box">
              <p>No player found...</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
export default FindPlayerCarom;
