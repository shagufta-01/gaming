import React, { useEffect, useState } from "react";
import { Link, useParams, useLocation, useNavigate } from "react-router-dom";
import { IoIosInformationCircleOutline } from "react-icons/io";
import Swal from "sweetalert2";
import OpenBattleCard from "./OpenBattleCard";
import RunningBattleCard from "./RunningBattleCard";
import { useDispatch, useSelector } from "react-redux";
import OpenBattleCardOther from "./OpenBattleCardOther";
import Cookies from "js-cookie";
import CasualRender from "./CasualBattle";
import CustomPopup from "../../components/CustomPopup";
import {
  battleRunningAllApi,
  generateBotTableApi,
  openBattlesAll,
} from "./battleApi";
import openBotJson from "./battleJson";
import OpenBattleCardBot from "./OpenBattleCardBot";
import RunningBattleCardBot from "./RunningBattleCardBot";
import { safeParseCookie } from "../../utils/helperFunction";

const BattlePageComponent = ({ socket, liveUsers }) => {
  const websiteSetting = useSelector(
    (state) => state?.commonSlice?.wenSettingContent,
  );
  const settingData = websiteSetting?.data || websiteSetting;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const state = useSelector((state) => state.battleContentSlice);
  const {
    isCrateBattleLoading,
    createBattleContent,
    runningBattleLoading,
    deleteBattleLoading,
  } = state;
  const [battleAmt, setBattleAmt] = useState(null);
  const [MyopenBattle, setMyOpenBattle] = useState([]);
  const [OtheropenBattle, setOtherMyOpenBattle] = useState([]);
  const [MyrunningBattle, setMyRunningBattle] = useState([]);
  const [OtherrunningBattle, setOtherRunningBattle] = useState([]);
  // const [settingData, setSettngData] = useState();
  const [settingCk, setSettngCk] = useState();
  const [casualRender, setCasualRender] = useState();

  const [showPopup, setShowPopup] = useState(false);
  const [hide, setHide] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [successState, setSuccessState] = useState(null);

  const pathName = useLocation().pathname;
  const [loading, setLoading] = useState(false);
  const [GameList, setGameList] = useState([]);
  const location = useLocation();
  const gamePath = location.pathname.split("/")[2];
  const [game_type, setGame_type] = useState(location.pathname.split("/")[2]);
  let userId = localStorage.getItem("udata");

  const params = useParams();
  const createBattleChange = (e) => {
    console.log(parseFloat(e.target.value));

    if (
      parseFloat(e.target.value) >
      (settingCk?.battleLimit || settingData?.battleLimit)
    ) {
      setErrorState(
        `Please Enter Amount Less than Equal To ${
          settingCk?.battleLimit || settingData?.battleLimit
        }`,
      );
      setShowPopup(true);
      setSuccessState(false);
      setBattleAmt("");
    } else if (e.target.value.startsWith("0")) {
      setBattleAmt("");
    } else if (isNaN(parseFloat(e.target.value))) {
      setBattleAmt("");
    } else {
      setBattleAmt(e.target.value.replace(/\D/g, ""));
    }
  };
  useEffect(() => {
    if (game_type !== localStorage.getItem("gameR")) {
      navigate("/home");
    }
  }, [localStorage.getItem("gameR"), game_type]);
  // ================================create battle socket =====================================
  const setBattle = () => {
    if (battleAmt == 0 || !battleAmt) {
      setErrorState(`Please enter amount`);
      setShowPopup(true);
      setSuccessState(false);
    } else if (battleAmt > settingData?.battleLimit) {
      setErrorState(
        `Please enter valid amount, You Can Play Battle ${settingData?.battleLimit} Amount`,
      );
      setShowPopup(true);
      setSuccessState(false);
    } else {
      if (!userId) {
        setErrorState(`Invalid User`);
        setShowPopup(true);
        setSuccessState(false);
      } else {
        let payload = {
          Game_type: params?.id,
          Game_Ammount: battleAmt,
        };

        let validAmtRange = false;
        let minAmt = 0;
        let maxAmt = 0;

        switch (game_type) {
          case "ludoClassicManual":
            minAmt = settingData?.minBattleLimit;
            maxAmt = 100000;
            validAmtRange = battleAmt >= minAmt && battleAmt <= maxAmt;
            break;
          case "ludoClassicRich":
            minAmt = 550;
            maxAmt = 100000;
            validAmtRange = battleAmt >= minAmt && battleAmt <= maxAmt;
            break;
          default:
            validAmtRange = true;
        }
        if (validAmtRange) {
          socket.emit("createBattle", userId, payload);
          setBattleAmt(null);
        } else {
          setErrorState(
            `Please Amount should be greater ${minAmt} and less ${maxAmt}!`,
          );
          setShowPopup(true);
          setSuccessState(false);

          setLoading(false);
        }
      }
    }
  };

  // ======================game list ==========================================================
  //  useEffect(() => {
  //   dispatch(openBattlesAll()).then((res)=>{
  //     console.log(res)
  //     setGameList(res)
  //   })
  // }, []);
  useEffect(() => {
    socket.emit("getgamelist", userId);
    socket.on("setGamelist", (data) => {
      setGameList(data);
    });
  }, [liveUsers, socket]);

  // const [settingData, setsettingData] = useState(null);

  // useEffect(() => {
  //   socket.emit('settingData', null)
  // }, [liveUsers])
  useEffect(() => {
    if (!settingData) return;
    localStorage.setItem(
      "commisionRangeLudo",
      settingData?.commissionRangeludo,
    );
    Cookies.set(
      "battleSetting",
      JSON.stringify({
        ludoCommissionRange: settingData?.commissionRangeludo,
        gameSearch: settingData?.gameSearch,
        battleLimit: settingData?.battleLimit,
      }),
    );
  }, [settingData]);

  useEffect(() => {
    let res = safeParseCookie("battleSetting");
    setSettngCk(res);
  }, [settingData]);

  useEffect(() => {
    socket.emit("runningBattles", userId);
  }, [GameList, liveUsers]);

  useEffect(() => {
    socket.on("setRunningBattles", (res) => {
      let owenedRunning = [];
      let remainingRunning = [];
      res.data?.forEach(function (ele) {
        if (ele.Created_by && ele.Accepetd_By)
          if (ele.Created_by._id == userId || ele.Accepetd_By._id == userId) {
            owenedRunning.push(ele);
          } else {
            remainingRunning.push(ele);
          }
      });
      setMyRunningBattle(owenedRunning);
      setOtherRunningBattle(remainingRunning);
    });
  }, []);

  useEffect(() => {
    dispatch(battleRunningAllApi()).then((res) => {
      let owenedRunning = [];
      let remainingRunning = [];
      res?.payload?.data?.forEach(function (ele) {
        if (ele.Created_by && ele.Accepetd_By)
          if (ele.Created_by._id == userId || ele.Accepetd_By._id == userId) {
            owenedRunning.push(ele);
          } else {
            remainingRunning.push(ele);
          }
      });
      setMyRunningBattle(owenedRunning);
      setOtherRunningBattle(remainingRunning);
    });
  }, []);

  useEffect(() => {
    socket.on("setCreateBattle", (res) => {
      if (res?.status === false) {
        setErrorState(res?.msg);
        setShowPopup(true);
        setSuccessState(false);
      } else {
        let data = res?.data;
        if (
          data?.Accepetd_By?._id === userId ||
          data?.Created_by?._id === userId
        ) {
          if (!MyopenBattle.some((item) => item._id === data._id)) {
            setMyOpenBattle((MyopenBattle) => [...MyopenBattle, data]);
          }
        } else {
          if (!OtheropenBattle.some((item) => item._id === data._id)) {
            setOtherMyOpenBattle((OtheropenBattle) => [
              data,
              ...OtheropenBattle,
            ]);
          }
        }
      }
    });
    socket.on("setDeleteBattle", (res) => {
      let data = res.data;
      setMyOpenBattle((MyopenBattle) => {
        const updatedMyOpenBattle = MyopenBattle.filter(
          (item) => item._id !== data,
        );
        return updatedMyOpenBattle;
      });
      setOtherMyOpenBattle((OtheropenBattle) => {
        const updatedOtheropenBattle = OtheropenBattle.filter(
          (item) => item._id !== data,
        );
        return updatedOtheropenBattle;
      });
    });
    socket.on("setRejectBattle", (res) => {
      const data = res?.data;
      setMyOpenBattle((MyopenBattle) => {
        const updatedMyOpenBattle = MyopenBattle.filter(
          (item) => item?._id !== data?._id,
        );
        return updatedMyOpenBattle;
      });
      setOtherMyOpenBattle((OtheropenBattle) => {
        const updatedOtheropenBattle = OtheropenBattle.filter(
          (item) => item?._id !== data?._id,
        );
        return updatedOtheropenBattle;
      });
      if (
        data?.Accepetd_By?._id === userId ||
        data?.Created_by?._id === userId
      ) {
        if (!MyopenBattle.some((item) => item._id === data._id)) {
          setMyOpenBattle((MyopenBattle) => [...MyopenBattle, data]);
        }
      } else {
        if (!OtheropenBattle.some((item) => item._id === data._id)) {
          setOtherMyOpenBattle((OtheropenBattle) => [data, ...OtheropenBattle]);
        }
      }
    });
    socket.on("setAcceptBattle", (res) => {
      let data = res?.data;
      setMyOpenBattle((MyopenBattle) => {
        const updatedMyOpenBattle = MyopenBattle?.filter(
          (item) => item._id !== data?._id,
        );
        return updatedMyOpenBattle;
      });
      setOtherMyOpenBattle((OtheropenBattle) => {
        const updatedOtheropenBattle = OtheropenBattle?.filter(
          (item) => item?._id !== data?._id,
        );
        return updatedOtheropenBattle;
      });

      if (
        data?.Accepetd_By?._id === userId ||
        data?.Created_by?._id === userId
      ) {
        if (!MyrunningBattle.some((item) => item._id === data._id)) {
          setMyOpenBattle((MyrunningBattle) => [...MyrunningBattle, data]);
        }
      }
    });
    socket.on("setRequestBattle", (res) => {
      let data = res?.data;
      // if(res?.data?.Created_by?._id === userId && res?.data?.Accepetd_By?._id !== userId && res?.data?.Status === 'running'){
      //   pathName === `/battle/${game_type}` && navigate(`/viewgame/${game_type}/${data?._id}`);
      // }
      if (res.status) {
        setMyOpenBattle((MyopenBattle) => {
          const updatedMyOpenBattle = MyopenBattle.filter(
            (item) => item?._id !== data?._id,
          );
          return updatedMyOpenBattle;
        });
        setOtherMyOpenBattle((OtheropenBattle) => {
          const updatedOtheropenBattle = OtheropenBattle.filter(
            (item) => item?._id !== data?._id,
          );
          return updatedOtheropenBattle;
        });
        if (data?.Status === "running" && data?.Created_by?._id === userId) {
          if (!MyrunningBattle.some((item) => item._id === data._id)) {
            setMyOpenBattle((MyrunningBattle) => [...MyrunningBattle, data]);
          }
        } else if (
          data?.Status === "running" &&
          data?.Accepetd_By?._id === userId
        ) {
          if (!MyopenBattle?.some((item) => item?._id === data?._id)) {
            setMyOpenBattle((MyopenBattle) => [...MyopenBattle, data]);
          }
        } else {
          if (!OtherrunningBattle?.some((item) => item?._id === data?._id)) {
            setOtherRunningBattle((OtherrunningBattle) => [
              data,
              ...OtherrunningBattle,
            ]);
          }
        }
        socket.on("setUpdateBattle", (res) => {
          let data = res?.data;
          // if(res?.data?.Created_by?._id !== userId && res?.data?.Status === 'running'){
          //   navigate(`/viewgame/${game_type}/${data?._id}`);
          // }
          setMyOpenBattle((MyopenBattle) => {
            const updatedMyOpenBattle = MyopenBattle?.filter(
              (item) => item?._id !== data?._id,
            );
            return updatedMyOpenBattle;
          });
          setOtherMyOpenBattle((OtheropenBattle) => {
            const updatedOtheropenBattle = OtheropenBattle?.filter(
              (item) => item?._id !== data?._id,
            );
            return updatedOtheropenBattle;
          });

          if (
            data?.Accepetd_By?._id === userId ||
            data?.Created_by?._id === userId
          ) {
            if (!MyrunningBattle.some((item) => item._id === data._id)) {
              setMyOpenBattle((MyrunningBattle) => [...MyrunningBattle, data]);
            }
          }
        });
      }
    });
    socket.on("setBattleResultAdmin", (res) => {
      let data = res?.data;
      const isUserOwned =
        data?.Created_by?._id === userId || data?.Accepetd_By?._id === userId;
      setMyRunningBattle((MyrunningBattle) => {
        const updatedowenedRunning = MyrunningBattle?.filter(
          (item) => item?._id !== data?._id,
        );
        if (isUserOwned) {
          updatedowenedRunning.push(data);
        }
        return updatedowenedRunning;
      });
    });
  }, [socket]);

  useEffect(() => {
    socket.on("resultUpdateReq1", (data) => {
      setMyOpenBattle((MyopenBattle) => {
        const updatedMyOpenBattle = MyopenBattle?.filter(
          (item) => item?._id !== data?._id,
        );
        return updatedMyOpenBattle;
      });

      if (data.Status === "cancelled" || data.Status === "completed") {
        setMyRunningBattle((MyrunningBattle) => {
          const updatedowenedRunning = MyrunningBattle?.filter(
            (item) => item?._id !== data?._id,
          );
          return updatedowenedRunning;
        });
        setOtherRunningBattle((OtherrunningBattle) => {
          const updatedrunningGames = OtherrunningBattle?.filter(
            (item) => item?._id !== data?._id,
          );
          return updatedrunningGames;
        });
      } else {
        const isUserOwned =
          data?.Created_by?._id === userId || data?.Accepetd_By?._id === userId;

        setMyRunningBattle((MyrunningBattle) => {
          const updatedowenedRunning = MyrunningBattle?.filter(
            (item) => item?._id !== data?._id,
          );
          if (isUserOwned) {
            updatedowenedRunning.push(data);
          }
          return updatedowenedRunning;
        });

        setOtherRunningBattle((OtherrunningBattle) => {
          const updatedrunningGames = OtherrunningBattle?.filter(
            (item) => item?._id !== data?._id,
          );
          if (!isUserOwned) {
            updatedrunningGames.push(data);
          }
          return updatedrunningGames;
        });
      }
    });
  }, [socket]);

  useEffect(() => {
    let owenedCreated = [];
    let remainingGame = [];
    GameList?.openBattle?.forEach(function (ele) {
      if (ele?.Created_by)
        if (
          (ele?.Created_by?._id == userId || ele?.Accepetd_By?._id == userId) &&
          (ele?.Status == "new" || ele?.Status == "requested")
        ) {
          owenedCreated.push(ele);
        } else if (ele?.Status == "new") {
          remainingGame.push(ele);
        } else if (
          ele?.Status == "running" &&
          ele?.Accepetd_By?._id == userId &&
          ele?.Acceptor_seen === false
        ) {
          owenedCreated.push(ele);
        }
    });
    setMyOpenBattle(owenedCreated);
    setOtherMyOpenBattle(remainingGame);
    let owenedRunning = [];
    let remainingRunning = [];
    GameList?.runningBattle?.forEach(function (ele) {
      if (ele.Created_by && ele.Accepetd_By)
        if (ele.Created_by?._id == userId || ele.Accepetd_By?._id == userId) {
          owenedRunning.push(ele);
        } else {
          remainingRunning.push(ele);
        }
    });
    setMyRunningBattle(owenedRunning);

    setOtherRunningBattle(remainingRunning);
    // walletUpdate();
  }, [GameList]);

  // function winnAmount(gameAmount) {
  //   let profit = null;
  //   profit = (gameAmount * settingData?.commissionRangeludo) / 100;
  //   return gameAmount * 2 - profit * 2;
  // }

  function winnAmount(gameAmount) {
    let profit = 0;
    if (gameAmount > 500) {
      profit = (gameAmount * settingData?.commissionRangeludo) / 100;
    } else if (gameAmount > 250 && gameAmount <= 500) {
      profit = settingData?.commissionRange3;
    } else if (gameAmount >= 50 && gameAmount <= 250) {
      profit = (gameAmount * settingData?.commissionRange2) / 100;
    }

    return gameAmount * 2 - profit * 2;
  }

  useEffect(() => {
    socket.emit("settingData", null);
  }, []);

  // useEffect(() => {
  //   socket.on('setsettingData', (res) => {
  //     setSettngData(settingData)
  //   });
  // }, [socket]);
  //   useEffect(() => {
  //     let numbers = settingData?.ludoBot && settingData?.ludoBot > 0 ? settingData?.ludoBot : 7
  //     socket.emit('casualRender',Math.ceil(numbers/2));
  //     const interval = setInterval(() => {
  //         socket.emit('casualRender', Math.ceil(numbers));
  //         setTimeout(() => {
  //             socket.emit('casualRender', Math.ceil(numbers/3));
  //             setTimeout(() => {
  //               socket.emit('casualRender', Math.ceil(numbers/2));
  //           }, 2000);
  //         }, 3000);
  //     }, 6000);

  //     return () => clearInterval(interval);
  // }, [liveUsers]);

  const [botResponse, setBotResponse] = useState([]);

  useEffect(() => {
    socket.on("setCasualRender", (res) => {
      setCasualRender(res?.data);
    });
  }, [socket]);

  useEffect(() => {
    dispatch(generateBotTableApi()).then((res) => {
      setBotResponse(res?.payload?.battles);
    });
  }, []);

  useEffect(() => {
    socket.on("battlesUpdated", (res) => {
      setBotResponse(res?.battles);
    });
  }, [socket]);

  return (
    <>
      <div className="landing_page_main other_page_main battle_page_main">
        {/* <div className='pages_back_btn_div' >
          <Link to={-2}><MdOutlineKeyboardBackspace /></Link>
          
        </div> */}

        {/* <div className='site_message_main'>
          {
            gamePath == "ludoClassicManual" ? <p>{settingData?.ludoClassicsMsg}</p> : gamePath == "RkRummy" ? <p>{settingData?.rkRummyMsg}</p> : ""
          }
        </div> */}

        {settingData && (
          <>
            {" "}
            {gamePath === "ludoClassicManual" && settingData.ludoClassicsMsg ? (
              <div className="site_message_main">
                <p>{settingData.ludoClassicsMsg}</p>
              </div>
            ) : gamePath === "RkRummy" && settingData.rkRummyMsg ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.rkRummyMsg}</p>{" "}
              </div>
            ) : gamePath === "LudoSnake" && settingData.ludoSnakeMsg ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.ludoSnakeMsg}</p>{" "}
              </div>
            ) : gamePath === "ludo1G" && settingData.isludo1g ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.isludo1g}</p>{" "}
              </div>
            ) : gamePath === "ludo2G" && settingData.isludo2g ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.isludo2g}</p>{" "}
              </div>
            ) : gamePath === "ludo3G" && settingData.ludo3G ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.ludo3G}</p>{" "}
              </div>
            ) : gamePath === "rk1g" && settingData.isrk1g ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.isrk1g}</p>{" "}
              </div>
            ) : gamePath === "rk2g" && settingData.isrk2g ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.isrk2g}</p>{" "}
              </div>
            ) : gamePath === "rk3g" && settingData.rk3g ? (
              <div className="site_message_main">
                {" "}
                <p>{settingData.rk3g}</p>{" "}
              </div>
            ) : null}
          </>
        )}

        {/* <div className='page_heading_div d-flex justify-content-between'>
          <div>
            <h2>Battle</h2>
            <p>You can create or join any battle here. </p>
          </div>
          <div className='rules_btn'>
            <Link to="/game-rules">Rules <IoIosInformationCircleOutline className="icons" /></Link>
          </div>
        </div> */}

        {/* create a battle input  box */}

        {settingData?.gameSearch && (
          <div className="create_battle_main_div corona-gradient-card">
            <div className="form-group">
              <div className="d-flex justify-content-between">
                <label>Create a Battle</label>
                {/* <div className="rules_btn">
                  <Link to="/game-rules">
                    Rules <IoIosInformationCircleOutline className="icons" />
                  </Link>
                </div> */}
              </div>
              <div className="craete_battle_input">
                <input
                  type="text"
                  className="form-control common_input_box"
                  placeholder="Enter Coin"
                  inputMode="numeric"
                  value={battleAmt || ""}
                  onChange={createBattleChange}
                />
                {isCrateBattleLoading ? (
                  <img
                    src="/images/battle-loading.gif"
                    style={{ height: "30px", width: "30px" }}
                    className="img-fluid create_battle_loader"
                  />
                ) : (
                  <button className="create_battle_btn" onClick={setBattle}>
                    Set
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Open battle box */}

        {((MyopenBattle &&
          MyopenBattle.length > 0 &&
          MyopenBattle.some((game) => game.Game_type === game_type)) ||
          (OtheropenBattle &&
            OtheropenBattle.length > 0 &&
            OtheropenBattle.some((game) => game.Game_type === game_type))) && (
          <div className="open_battle_headings">
            <h3>
              {/* <img src="/images/open-battle.png" className="img-fluid" /> */}
              Open Battles
            </h3>
          </div>
        )}

        {MyopenBattle && MyopenBattle.length > 0 && (
          <>
            {MyopenBattle?.length > 0 &&
              MyopenBattle.filter((allgame) => {
                return (
                  ((allgame.Game_Ammount >= 50 &&
                    allgame.Game_Ammount <= 500) ||
                    (allgame.Game_Ammount >= 550 &&
                      allgame.Game_Ammount <= 100000) ||
                    allgame?.Game_type === "LudoPrime" ||
                    allgame?.Game_type === "LudoSnake") &&
                  allgame.Game_type === game_type
                );
              })
                .reduce((uniqueGames, allgame) => {
                  if (!uniqueGames.some((game) => game._id === allgame._id)) {
                    uniqueGames.push(allgame);
                  }
                  return uniqueGames;
                }, [])
                .map((allgame) => (
                  <OpenBattleCard
                    key={allgame._id}
                    allgame={allgame}
                    userId={userId}
                    winnAmount={winnAmount}
                    commissionRangeludo={settingData?.commissionRangeludo}
                    game_type={game_type}
                    deleteBattleLoading={deleteBattleLoading}
                    socket={socket}
                    className=""
                  />
                ))}
          </>
        )}
        {OtheropenBattle && OtheropenBattle.length > 0 && (
          <>
            {" "}
            {OtheropenBattle?.length > 0 &&
              OtheropenBattle.filter((allgame) => {
                return (
                  ((allgame?.Game_Ammount >= 50 &&
                    allgame?.Game_Ammount <= 500) ||
                    (allgame?.Game_Ammount >= 550 &&
                      allgame?.Game_Ammount <= 100000) ||
                    game_type === "LudoPrime" ||
                    game_type === "LudoSnake") &&
                  allgame.Game_type === game_type
                );
              })
                .reduce((uniqueGames, allgame) => {
                  if (!uniqueGames.some((game) => game._id === allgame._id)) {
                    uniqueGames.push(allgame);
                  }
                  return uniqueGames;
                }, [])
                .map((allgame) => (
                  <OpenBattleCardOther
                    key={allgame._id}
                    allgame={allgame}
                    userId={userId}
                    winnAmount={winnAmount}
                    commissionRangeludo={settingData?.commissionRangeludo}
                    game_type={game_type}
                    runningBattleLoading={runningBattleLoading}
                    socket={socket}
                    className="wow  animate__backInDown"
                  />
                ))}
          </>
        )}
        {/* new */}
        {/* {botResponse && botResponse.length > 0 && (
          <>
            {botResponse?.length > 0 &&
              botResponse
                .filter((allgame) => {
                  return (
                    ((allgame.Game_Ammount >= 50 &&
                      allgame.Game_Ammount <= 500) ||
                      (allgame.Game_Ammount >= 550 &&
                        allgame.Game_Ammount <= 100000) ||
                      allgame?.Game_type === "LudoPrime" ||
                      allgame?.Game_type === "LudoSnake") &&
                    allgame.Game_type === game_type &&
                    allgame?.Status === "new"
                  );
                })
                .reduce((uniqueGames, allgame) => {
                  if (!uniqueGames.some((game) => game._id === allgame._id)) {
                    uniqueGames.push(allgame);
                  }
                  return uniqueGames;
                }, [])
                .map((allgame) => (
                  <OpenBattleCardBot
                    key={allgame._id}
                    allgame={allgame}
                    userId={userId}
                    winnAmount={winnAmount}
                    commissionRangeludo={settingData?.commissionRangeludo}
                    game_type={game_type}
                    deleteBattleLoading={deleteBattleLoading}
                    socket={socket}
                    className=""
                  />
                ))}
          </>
        )} */}

        <div className="battle_devider"></div>
        {/* Running battle box */}
        <>
          {/* {((MyrunningBattle && MyrunningBattle.length > 0) && MyrunningBattle.some(game => game.Game_type === game_type)) || ((OtherrunningBattle && OtherrunningBattle.length > 0) && OtherrunningBattle.some(game => game.Game_type === game_type)) &&
            <div className='open_battle_headings running_battle'>
              <h3>
                <img src='/images/running-battle.png' className='img-fluid' />
                Running Battles</h3>
            </div>} */}
          {/* {((botResponse && botResponse.length > 0) && botResponse.some(game => game.Game_type === game_type)) &&
            <div className='open_battle_headings running_battle'>
              <h3>
                <img src='/images/running-battle.png' className='img-fluid' />
                Running Battles</h3>
            </div>} */}
          <div className="open_battle_headings running_battle">
            <h3>
              {/* <img src="/images/running-battle.png" className="img-fluid" /> */}
              Running Battles
            </h3>
          </div>
        </>
        {settingData?.ludoBot > 0 &&
          casualRender?.map((game, index) => {
            return <CasualRender key={index} game={game} />;
          })}

        {MyrunningBattle &&
          MyrunningBattle.filter((runnig) => {
            return (
              ((userId === runnig.Accepetd_By._id
                ? (runnig.Status === "running" &&
                    userId === runnig.Accepetd_By._id &&
                    runnig.Acceptor_seen === true) ||
                  runnig.Status === "pending"
                : (runnig.Status === "running" &&
                    userId === runnig.Created_by._id) ||
                  runnig.Status === "pending") ||
                runnig.Status === "conflict") &&
              runnig.Game_type === game_type
            );
          })
            .filter((runnig) => {
              return (
                (game_type === "ludoClassicManual" ||
                  game_type === "ludoClassicRich" ||
                  game_type === "LudoPrime" ||
                  game_type === "LudoSnake") &&
                runnig.Game_type === game_type
              );
            })
            .map((runnig) => (
              <RunningBattleCard
                key={runnig._id}
                runnig={runnig}
                user={userId}
                winnAmount={winnAmount}
                commissionRangeludo={settingData?.commissionRangeludo}
                game_type={game_type}
              />
            ))}
        {OtherrunningBattle &&
          OtherrunningBattle.filter(Boolean) &&
          [...new Set(OtherrunningBattle.map((runnig) => runnig?._id))]?.map(
            (uniqueId) => {
              const runnig = OtherrunningBattle.find(
                (item) => item?._id === uniqueId,
              );
              if (
                (userId == runnig?.Accepetd_By?._id ||
                userId == runnig?.Created_by?._id
                  ? userId == runnig?.Accepetd_By?._id
                    ? (runnig?.Status === "running" &&
                        userId == runnig?.Accepetd_By?._id &&
                        runnig?.Acceptor_seen == true) ||
                      (runnig?.Status === "pending" &&
                        runnig?.Acceptor_status == null)
                    : (runnig?.Status === "running" &&
                        userId == runnig?.Created_by?._id) ||
                      (runnig?.Status === "pending" &&
                        runnig?.Creator_Status == null)
                  : runnig?.Status === "running" ||
                    runnig?.Status === "pending") &&
                (runnig?.Game_type == game_type ||
                  game_type == "ludoClassicManual" ||
                  game_type == "ludoClassicRich") &&
                (game_type === "ludoClassicManual" ||
                  game_type === "ludoClassicRich" ||
                  game_type === "LudoPrime" ||
                  game_type === "LudoSnake") &&
                runnig.Game_type === game_type
              )
                return (
                  <RunningBattleCard
                    key={runnig._id}
                    runnig={runnig}
                    user={userId}
                    commissionRangeludo={settingData?.commissionRangeludo}
                    winnAmount={winnAmount}
                    game_type={game_type}
                  />
                );
            },
          )}

        {botResponse &&
          botResponse
            .filter((runnig) => {
              return (
                (game_type === "ludoClassicManual" ||
                  game_type === "ludoClassicRich" ||
                  game_type === "LudoPrime" ||
                  game_type === "LudoSnake") &&
                runnig.Game_type === game_type &&
                runnig.Status === "running"
              );
            })
            .map((runnig) => (
              <RunningBattleCardBot
                key={runnig.id}
                runnig={runnig}
                user={userId}
                winnAmount={winnAmount}
                commissionRangeludo={settingData?.commissionRangeludo}
                game_type={game_type}
              />
            ))}

        {/* {
                      ((MyrunningBattle && MyrunningBattle.length === 0 && !gamesVarMyRunning.includes(game_type)) || (OtherrunningBattle && OtherrunningBattle.length === 0 && !gamesVarOtherRunning.includes(game_type)) ||
                      (OtheropenBattle && OtheropenBattle.length === 0 && !gamesVarOtherOpen.includes(game_type)) || (MyopenBattle && MyopenBattle.length === 0 && !gamesVarMyOpen.includes(game_type) ) ) &&
                       <div className='text-center mt-3'>
                       <p> No Battle Found </p>
                       <p>Create Battle to win cash</p>
                       </div>
                    } */}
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

export default BattlePageComponent;
