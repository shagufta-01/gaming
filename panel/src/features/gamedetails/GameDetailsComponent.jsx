import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { img_base_url } from "../../utils/commonApiService";
import toast from "react-hot-toast";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Swal from "sweetalert2";
import { useDispatch } from "react-redux";
import { conflictClearGames } from "../games/allGamesAPI.JS";
import { conflictCancelGames } from "../games/allGamesAPI.JS";
import { fetchUserDataByGame } from "../games/allGamesAPI.JS";
import { conflictGames } from "../games/allGamesAPI.JS";
import { checkStatusLudoKingApi } from "../feature1Api";

const GameDetailsComponent = ({ socket, size }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const adminId = localStorage.getItem("userId");
  const [page, setPage] = useState(1);
  const [_limit, setLimit] = useState(10);
  const [query, setQuery] = useState("");
  const [show, setShow] = useState(false);
  // console.log(gameId,"fghjk")
  const [showPenalty, setShowPenalty] = useState(false);
  const [showCancel, setShowCancel] = useState(false);

  const [settingList, setSettingList] = useState([]);
  const [userId, setUserId] = useState(null);
  const [gameId, setGameId] = useState([]);
  const [winner, setWinner] = useState("");
  const [searchInput, setSearchInput] = useState();

  const [penaltyId, setPenaltyId] = useState(null);
  const [penaltyAmount, setPenaltyAmount] = useState();
  const [addReasone, setAddReasone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  // const [limit, setLimit] = useState(10);

  // ==========Kyc Image modal==========

  const [enlargedImageUrl, setEnlargedImageUrl] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gameDetail, setGameDetail] = useState([]);
  const [ludoKingStatus, setLudoKingStatus] = useState(null);

  // console.log(gameDetail, "gamedetail");

  const handleImageClick = (imageUrl) => {
    setEnlargedImageUrl(imageUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleClosePenalty = () => setShowPenalty(false);
  const handleCloseCancel = () => {
    setShowCancel(false);
  };

  const handleShowCancel = (id) => {
    setGameId(id);
    setShowCancel(true);
  };

  const handleClose = () => {
    setShow(false);
  };
  const handleShow = (id, gameid, winner) => {
    setShow(true);
    setUserId(id);
    setWinner(id);
    setGameId(gameid);
  };

  const handleShowPenalty = (id) => {
    if (
      penaltyAmount === "" ||
      penaltyAmount === 0 ||
      penaltyAmount == undefined
    ) {
      Swal.fire({
        title: "Please Enter Amount",
        icon: "error",
      });
      setShowPenalty(false);
    } else {
      setShowPenalty(true);
      setPenaltyId(id);
    }
  };

  // ============== GET CHALLENGES DETAILS BY ID =============

  // useEffect(() => {
  //     socket.emit("getChallengeById", { adminId, id })
  //     socket.emit("settingList")
  // }, [adminId, id, size])

  // useEffect(() => {
  //     try {
  //         socket.on("setgetChallengeById", (res) => {
  //             setGameDetail(res.data);
  //         });
  //     } catch (error) {
  //         console.error("Error setting getChallengeById listener:", error);
  //     }
  //     return () => {
  //         socket.off("setgetChallengeById");
  //     };
  // }, [socket, size]);

  useEffect(() => {
    dispatch(fetchUserDataByGame(id))
      .then((res) => {
        setGameDetail(res?.payload?.data);
        setTotalPages(res?.payload?.totalPages || 1);
      })
      .catch((error) => {
        console.error("Error fetching user game history:", error);
        setUserGameHistory([]);
        setTotalPages(1);
      });
  }, [dispatch, id]);

  //============ CANCEL MATCH SOCKET ================
  const handleCancelMatch = async () => {
    try {
      socket.emit("cancelBattleAdmin", { adminId, gameId });
      socket.on("setBattleResultAdmin", (res) => {
        if (res?.status == false) {
          Swal.fire({
            title: res?.msg,
            icon: "error",
          });
        } else {
          Swal.fire({
            title: res?.msg,
            icon: "success",
          });
          socket.emit("getChallengeById", { adminId, id });
          // socket.emit("allGameList", { id: adminId });
          handleCloseCancel();
          setShowCancel(false);
        }
      });
    } catch (error) {
      console.error("Error updating game status:", error);
    } finally {
      return () => {
        socket.off("setBattleResultAdmin");
      };
    }
  };

  //   ======= Handle conflic Game =======

  const handleStatusUpdate = async () => {
    try {
      const response = await dispatch(
        conflictGames({ adminId, gameId: gameDetail._id, Status: "conflict" })
      );
      if (response?.payload?.success) {
        // Correct condition
        setGameDetail((prev) => ({
          ...prev,
          Status: "conflict",
        }));

        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.payload.msg || "Game status changed to Conflict.",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed!",
          text: response?.payload?.msg || "Failed to update status.",
        });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Something went wrong while updating status.",
      });
    }
  };

  const handleClear = async () => {
    try {
      const body = { winner };
      const res = await dispatch(
        conflictClearGames({ id: gameId, userId: adminId, body })
      );

      if (res?.payload?.status) {
        Swal.fire({
          title: res.payload.msg,
          icon: "success",
        });
        handleClose();

        const userRes = await dispatch(fetchUserDataByGame(gameId));
        setGameDetail(userRes?.payload?.data);
        setTotalPages(userRes?.payload?.totalPages || 1);
      } else {
        Swal.fire({
          title: res?.payload?.msg || "An error occurred",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Error fetching user game history:", error);
      setUserGameHistory([]);
      setTotalPages(1);
    } finally {
      socket.emit("allGameList", {
        id: adminId,
        page: currentPage + 1,
        _limit,
        _q: searchInput,
      });
    }
  };

  //  PENALTY ADD BY WRONG RESULT UPDATE
  const addPenaltyUpdate = (penaltyId) => {
    if (addReasone === "") {
      Swal.fire({
        title: "Please Enter Valid Reasone",
        icon: "error",
      });
    } else {
      socket.emit("addPenaltyByAdmin", {
        reason: addReasone,
        penalty: penaltyAmount,
        id: penaltyId,
        adminId,
      });
    }
  };

  useEffect(() => {
    const handleAddPenaltyResponse = (res) => {
      if (res?.status === false) {
        Swal.fire({
          title: res?.msg,
          icon: "error",
        });
      } else {
        Swal.fire({
          title: res?.msg,
          icon: "success",
        });
        handleClosePenalty();
        socket.emit("userPenaltyHistory", { userId, adminId, page, query });
      }
    };

    socket.on("setaddPenaltyByAdmin", handleAddPenaltyResponse);

    return () => {
      socket.off("setaddPenaltyByAdmin", handleAddPenaltyResponse);
    };
  }, [socket, handleClosePenalty, size]);

  useEffect(() => {
    socket.emit("settingList", null);
  }, [size]);

  useEffect(() => {
    socket.on("setSettingList", (res) => {
      setSettingList(res?.data[0]);
    });
  }, [socket]);

  function winnAmount(gameAmount) {
    let profit = 0;
    if (gameAmount > 500) {
      profit = (gameAmount * settingList?.commissionRangeludo) / 100;
    } else if (gameAmount > 250 && gameAmount <= 500) {
      profit = settingList?.commissionRange3;
    } else if (gameAmount >= 50 && gameAmount <= 250) {
      profit = (gameAmount * settingList?.commissionRange2) / 100;
    }

    return gameAmount * 2 - profit * 2;
  }
  const gamePrize = winnAmount(
    gameDetail?.Game_Ammount,
    settingList?.commissionRangeludo
  );

  function gameStatusKing() {
    setIsLoading(true); // ✅ start loading
    dispatch(checkStatusLudoKingApi(id)).then((res) => {
      if (res?.payload?.status) {
        setLudoKingStatus(res?.payload?.data);
      } else {
        alert("no data or api undone");
      }
      setIsLoading(false); // ✅ stop loading after response
    });
  }

  return (
    <>
      <div className="main_content">
        <div className="container-fluid">
          <div className="page-header">
            <div className="page-block">
              <div className="row align-items-center">
                <div className="col-md-12">
                  <div className="page-header-title">
                    <h2 className="mb-0">Game Details</h2>
                    {gameDetail?.Status === "conflict" ||
                    gameDetail?.Status === "pending" ? (
                      <div>
                        {" "}
                        <button
                          className="bg_red"
                          onClick={() => handleShowCancel(id)}
                        >
                          Cancel Match
                        </button>
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <section>
            <div className="row">
              <div className="col-12">
                <div className="game_details_main_card">
                  {/* <div className='cancel_btn mb-1'>
                                        <h4>Check participants data and announced result.</h4>

                                    </div> */}
                  <div className="game_palyer_details_card large_table">
                    <div className="user_details players_details_card bg_card">
                      <table>
                        <tr>
                          <td> Game Fee</td>
                          <td>₹{gameDetail?.Game_Ammount}</td>
                        </tr>
                        <tr>
                          <td> Game Price</td>
                          <td>₹ {gamePrize ? gamePrize : "0"}</td>
                        </tr>
                        <tr>
                          <td> Game Type</td>
                          <td>
                            {" "}
                            <span className="bg-light text-dark p-1 rounded">
                              {" "}
                              {gameDetail?.Game_type}{" "}
                            </span>
                          </td>
                        </tr>

                        <tr>
                          <td> Room Code</td>
                          <td style={{ fontSize: "20px" }}>
                            {gameDetail?.Room_code}
                          </td>
                        </tr>
                        <tr>
                          <td>Game Status</td>
                          <td>
                            <span
                              className={
                                gameDetail?.Status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Status === "completed"
                                  ? "bg-light text-dark p-1 rounded"
                                  : gameDetail?.Status === "pending"
                                  ? "bg_blue"
                                  : gameDetail?.Status === "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Status}
                            </span>

                            {(gameDetail?.Status === "pending" ||
                              gameDetail?.Status === "running") && (
                              <button
                                className="bg_green bg_green_light m-2 ml-3"
                                onClick={handleStatusUpdate}
                              >
                                Click Conflict
                              </button>
                            )}
                          </td>
                        </tr>

                        {/* {ludoKingStatus && (
                          <tr>
                            <td> Game Status Ludo king</td>
                            <td>{ludoKingStatus?.game_status}</td>
                          </tr>
                        )}
                        {ludoKingStatus && (
                          <tr>
                            <td>Creator Positions</td>
                            <td>
                              {(() => {
                                const pos =
                                  ludoKingStatus?.tokenPositions?.creator || {};
                                const all = [pos.L0, pos.L1, pos.L2, pos.L3];
                                if (all.every((p) => p == "56"))
                                  return "जीत गया";
                                if (all.every((p) => p == "-1"))
                                  return "नहीं खुली";

                                return `L0: ${pos.L0 || "N/A"}, L1: ${
                                  pos.L1 || "N/A"
                                }, L2: ${pos.L2 || "N/A"}, L3: ${
                                  pos.L3 || "N/A"
                                }`;
                              })()}
                            </td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td>Acceptor Positions</td>
                            <td>
                              {(() => {
                                const pos =
                                  ludoKingStatus?.tokenPositions?.player || {};
                                const all = [pos.L0, pos.L1, pos.L2, pos.L3];

                                if (all.every((p) => p == "56"))
                                  return "जीत गया";
                                if (all.every((p) => p == "-1"))
                                  return "नहीं खुली";

                                return `L0: ${pos.L0 || "N/A"}, L1: ${
                                  pos.L1 || "N/A"
                                }, L2: ${pos.L2 || "N/A"}, L3: ${
                                  pos.L3 || "N/A"
                                }`;
                              })()}
                            </td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Fraud</td>
                            <td>
                              {ludoKingStatus?.isSuspicious ? "true" : "false"}
                            </td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Left</td>
                            <td
                              style={{
                                background: ludoKingStatus?.isExit
                                  ? "green"
                                  : "",
                              }}
                            >
                              {ludoKingStatus?.isExit ? "YES" : "NO"}
                            </td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Auto Left</td>
                            <td
                              style={{
                                background: ludoKingStatus?.isAutoExit
                                  ? "tomato"
                                  : "",
                              }}
                            >
                              {ludoKingStatus?.isAutoExit ? "YES" : "NO"}
                            </td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Winner</td>
                            <td>
                              {ludoKingStatus?.creator_id ==
                              ludoKingStatus?.winner_id
                                ? "Creator"
                                : ludoKingStatus?.player_id ==
                                  ludoKingStatus?.winner_id
                                ? "Acceptor"
                                : "Not Available"}
                            </td>
                           
                          </tr>
                        )} */}

                         {ludoKingStatus && (
                          <tr>
                            <td> Game Status Ludo king</td>
                            <td>{ludoKingStatus?.game_status}</td>
                          </tr>
                        )}
                        {ludoKingStatus && (
                          <tr>
                            <td> Creator Positions</td>
                            <td>{`L0: ${
                              ludoKingStatus?.tokenPositions?.creator?.L0 ||
                              "N/A"
                            },L1: ${
                              ludoKingStatus?.tokenPositions?.creator?.L1 ||
                              "N/A"
                            },L2: ${
                              ludoKingStatus?.tokenPositions?.creator?.L2 ||
                              "N/A"
                            },L3: ${
                              ludoKingStatus?.tokenPositions?.creator?.L3 ||
                              "N/A"
                            } ${
                              ludoKingStatus?.tokenPositions?.creator?.L0 ==
                                "56" &&
                              ludoKingStatus?.tokenPositions?.creator?.L1 ==
                                "56" &&
                              ludoKingStatus?.tokenPositions?.creator?.L2 ==
                                "56" &&
                              ludoKingStatus?.tokenPositions?.creator?.L3 ==
                                "56"
                                ? "(complete)"
                                : ""
                            }`}</td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Acceptor Positions</td>
                            <td>{`L0: ${
                              ludoKingStatus?.tokenPositions?.player?.L0 ||
                              "N/A"
                            },L1: ${
                              ludoKingStatus?.tokenPositions?.player?.L1 ||
                              "N/A"
                            },L2: ${
                              ludoKingStatus?.tokenPositions?.player?.L2 ||
                              "N/A"
                            },L3: ${
                              ludoKingStatus?.tokenPositions?.player?.L3 ||
                              "N/A"
                            } ${
                              ludoKingStatus?.tokenPositions?.player?.L0 ==
                                "56" &&
                              ludoKingStatus?.tokenPositions?.player?.L1 ==
                                "56" &&
                              ludoKingStatus?.tokenPositions?.player?.L2 ==
                                "56" &&
                              ludoKingStatus?.tokenPositions?.player?.L3 == "56"
                                ? "(complete)"
                                : ""
                            }`}</td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Fraud</td>
                            <td>
                              {ludoKingStatus?.isSuspicious ? "true" : "false"}
                            </td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Exit</td>
                            <td>{ludoKingStatus?.isExit ? "true" : "false"}</td>
                          </tr>
                        )}

                        {ludoKingStatus && (
                          <tr>
                            <td> Winner</td>
                            <td>
                              {ludoKingStatus?.creator_id ==
                              ludoKingStatus?.winner_id
                                ? "Creator"
                                : ludoKingStatus?.player_id ==
                                  ludoKingStatus?.winner_id
                                ? "Acceptor"
                                : "Not Available"}
                            </td>
                          </tr>
                        )}

                        {
                          <tr>
                            <td> Result</td>
                            <td>
                            <Button
          variant="danger"
          onClick={gameStatusKing}
          disabled={isLoading} // ✅ disable while loading
        >
          {isLoading ? "Loading..." : "Check Result"} {/* ✅ change text */}
        </Button>
                            </td>
                          </tr>
                        }

                        {gameDetail?.Status == "cancelled" ||
                        gameDetail?.Status == "completed" ? (
                          <tr>
                            <td>Action By</td>
                            {console.log(gameDetail, "gameDetail?.action_by")}
                            <td>
                              {gameDetail?.action_by?.Name
                                ? `${gameDetail?.action_by?.Name} (${
                                    gameDetail?.action_by?.user_type || ""
                                  })`
                                : "Self"}
                              <br />
                              {gameDetail?.action_by
                                ? gameDetail?.actionby_Date
                                  ? dayjs(gameDetail?.actionby_Date).format(
                                      "hh:mm a, MMM DD, YYYY"
                                    )
                                  : "N/A"
                                : gameDetail?.updatedAt
                                ? dayjs(gameDetail?.updatedAt).format(
                                    "hh:mm a, MMM DD, YYYY"
                                  )
                                : "N/A"}
                            </td>
                          </tr>
                        ) : (
                          ""
                        )}
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="row mt-3">
              <div className="col-lg-6 col-md-6 col-sm-12">
                <div className="game_palyer_details_card large_table">
                  <h1 className="w-100">Game Creator Details</h1>

                  <div className="user_details">
                    <table>
                      <tr>
                        <td>Player Name</td>
                        <td>
                          {" "}
                          <Link
                            to={`/user-details/${gameDetail?.Created_by?.id}`}
                          >
                            {" "}
                            {gameDetail?.Created_by?.Name}{" "}
                          </Link>{" "}
                        </td>
                      </tr>
                      <tr>
                        <td>Hold Balance</td>
                        <td>
                          {" "}
                          <span className="bg_green">
                            ₹ {gameDetail?.Game_Ammount}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>Game Created Time</td>
                        <td>
                          {" "}
                          {dayjs(gameDetail?.createdAt).format(
                            "hh:mm a, MMM DD, YYYY"
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>Creator Result Time</td>
                        <td>
                          {" "}
                          {gameDetail?.Creator_Status_Updated_at
                            ? dayjs(
                                gameDetail?.Creator_Status_Updated_at
                              ).format("hh:mm a, MMM DD, YYYY")
                            : "NA"}{" "}
                        </td>
                      </tr>
                      <tr>
                        <td>Participants Status</td>
                        <td>Joining</td>
                      </tr>

                      {gameDetail?.Status === "cancelled" ? (
                        <tr>
                          <td>Cancel Reason</td>
                          <td>{gameDetail?.Creator_Status_Reason}</td>
                        </tr>
                      ) : (
                        ""
                      )}

                      {gameDetail?.Creator_last_status == "winn" ? (
                        <tr>
                          <td>Creater Last Status (Game Proof)</td>
                          <td>
                            {gameDetail?.Creator_Screenshot ? (
                              <img
                                src={`${gameDetail?.Creator_Screenshot}`}
                                className="img-fluid thumbnail_img mx-2"
                                onClick={() =>
                                  handleImageClick(
                                    `${gameDetail?.Creator_Screenshot}`
                                  )
                                }
                              />
                            ) : null}

                            <span
                              className={
                                gameDetail?.Creator_last_status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Creator_last_status === "winn"
                                  ? "bg_blue"
                                  : gameDetail?.Creator_last_status === "lose"
                                  ? "bg_red"
                                  : gameDetail?.Creator_last_status ===
                                    "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Creator_last_status
                                ? gameDetail?.Creator_last_status
                                : "Not Update"}
                            </span>
                          </td>
                        </tr>
                      ) : (
                        <tr>
                          <td> Creater Last Status (Game Status) </td>
                          <td>
                            <span
                              className={
                                gameDetail?.Creator_last_status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Creator_last_status === "winn"
                                  ? "bg_blue"
                                  : gameDetail?.Creator_last_status === "lose"
                                  ? "bg_red"
                                  : gameDetail?.Creator_last_status ===
                                    "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Creator_last_status
                                ? gameDetail?.Creator_last_status
                                : "Not Update"}
                            </span>
                          </td>
                        </tr>
                      )}

                      {gameDetail?.Status == "completed" ? (
                        <tr>
                          <td>Updated Status by Agent/Admin</td>

                          <td>
                            {" "}
                            <span
                              className={
                                gameDetail?.Creator_Status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Creator_Status === "winn"
                                  ? "bg_blue"
                                  : gameDetail?.Creator_Status === "lose"
                                  ? "bg_red"
                                  : gameDetail?.Creator_Status === "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Creator_Status}
                            </span>
                          </td>
                        </tr>
                      ) : (
                        ""
                      )}

                      {gameDetail?.Status == "cancelled" && (
                        <tr>
                          <td>Updated Status by Agent/Admin</td>
                          <td>
                            {" "}
                            <span className="bg_red">{"cancelled"}</span>
                          </td>
                        </tr>
                      )}
                    </table>
                  </div>
                  {gameDetail?.Status === "conflict" ||
                  gameDetail?.Status === "pending" ? (
                    <div className="update_game_status_div mt-3">
                      <span>Update Game Status</span>
                      <span>
                        <button
                          className="bg_green"
                          onClick={() =>
                            handleShow(
                              gameDetail?.Created_by?.id,
                              gameDetail?.id,
                              "winner"
                            )
                          }
                        >
                          Win
                        </button>
                      </span>
                    </div>
                  ) : (
                    ""
                  )}
                </div>
                {gameDetail?.Status === "conflict" ? (
                  <>
                    {" "}
                    <div
                      className="game_palyer_details_card mt-4"
                      style={{ textAlign: "left" }}
                    >
                      <h1 className="w-100">Add Planty to Creator </h1>
                      <div className="user_details">
                        <div className="form-group ">
                          <label className="form-label">Add Planty</label>
                          <div className="form_filed_inline_btn">
                            <input
                              type="text"
                              className="form-control "
                              onChange={(e) => setPenaltyAmount(e.target.value)}
                            />

                            <button
                              className="bg_blue"
                              onClick={() =>
                                handleShowPenalty(gameDetail?.Created_by?._id)
                              }
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      className="game_palyer_details_card mt-4 mb-3"
                      style={{ textAlign: "left" }}
                    >
                      <h1 className="w-100">Game Win According Percentage</h1>
                      <div className="user_details">
                        <form>
                          <div className="form-group ">
                            <label className="form-label">
                              Select Percentage
                            </label>
                            <select className="form-select">
                              <option selected>Select Percentage</option>
                              <option value="10%">10%</option>
                              <option value="30%">30%</option>
                              <option value="70%">70%</option>
                            </select>
                          </div>
                        </form>
                      </div>
                    </div>{" "}
                  </>
                ) : (
                  ""
                )}
              </div>
              <div className="col-lg-6 col-md-6 col-sm-12">
                <div className="game_palyer_details_card text-start large_table">
                  <h1 className="w-100">Game Acceptor Details</h1>

                  <div className="user_details">
                    <table>
                      <tr>
                        <td>Player Name</td>
                        <td>
                          {" "}
                          <Link
                            to={`/user-details/${gameDetail?.Accepetd_By?.id}`}
                          >
                            {" "}
                            {gameDetail?.Accepetd_By?.Name}{" "}
                          </Link>{" "}
                        </td>
                      </tr>
                      <tr>
                        <td>Hold Balance</td>
                        <td>
                          <span className="bg_green">
                            ₹ {gameDetail?.Game_Ammount}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>Game Join Time</td>

                        <td>
                          {" "}
                          {dayjs(gameDetail?.Acceptor_by_Creator_at).format(
                            "hh:mm a, MMM DD, YYYY"
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td>Acceptor Result Time</td>

                        <td>
                          {" "}
                          {gameDetail?.Acceptor_status_Updated_at
                            ? dayjs(
                                gameDetail?.Acceptor_status_Updated_at
                              ).format("hh:mm a, MMM DD, YYYY")
                            : "NA"}{" "}
                        </td>
                      </tr>

                      <tr>
                        <td>Participants Status</td>
                        <td>Joining</td>
                      </tr>

                      {gameDetail?.Status === "cancelled" ? (
                        <tr>
                          <td>Cancel Reason</td>
                          <td>{gameDetail?.Acceptor_status_reason}</td>
                        </tr>
                      ) : (
                        ""
                      )}

                      {gameDetail?.Acceptor_last_status == "winn" ||
                      gameDetail?.Acceptor_last_status == "lose" ? (
                        <tr>
                          <td>Acceptor Last Status (Game Proof)</td>
                          <td>
                            {gameDetail?.Acceptor_screenshot ? (
                              <img
                                src={`${gameDetail?.Acceptor_screenshot}`}
                                className="img-fluid thumbnail_img mx-2"
                                onClick={() =>
                                  handleImageClick(
                                    `${gameDetail?.Acceptor_screenshot}`
                                  )
                                }
                              />
                            ) : null}
                            <span
                              className={
                                gameDetail?.Acceptor_last_status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Acceptor_last_status === "winn"
                                  ? "bg_blue"
                                  : gameDetail?.Acceptor_last_status === "lose"
                                  ? "bg_red"
                                  : gameDetail?.Acceptor_last_status ===
                                    "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Acceptor_last_status
                                ? gameDetail?.Acceptor_last_status
                                : "Not Update"}
                            </span>
                          </td>
                        </tr>
                      ) : (
                        <tr>
                          <td> Game Status</td>
                          <td>
                            <span
                              className={
                                gameDetail?.Acceptor_last_status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Acceptor_last_status === "win"
                                  ? "bg_blue"
                                  : gameDetail?.Acceptor_last_status === "lose"
                                  ? "bg_red"
                                  : gameDetail?.Acceptor_last_status ===
                                    "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Acceptor_last_status
                                ? gameDetail?.Acceptor_last_status
                                : "Not Update"}
                            </span>
                          </td>
                        </tr>
                      )}

                      {gameDetail?.Status == "completed" ? (
                        <tr>
                          <td>Updated Status by Agent/Admin</td>
                          <td>
                            <span
                              className={
                                gameDetail?.Acceptor_status === "cancelled"
                                  ? "bg_red"
                                  : gameDetail?.Acceptor_status === "winn"
                                  ? "bg_blue"
                                  : gameDetail?.Acceptor_status === "lose"
                                  ? "bg_red"
                                  : gameDetail?.Acceptor_status === "conflict"
                                  ? "bg_red"
                                  : ""
                              }
                            >
                              {gameDetail?.Acceptor_status}
                            </span>
                          </td>
                        </tr>
                      ) : (
                        ""
                      )}

                      {gameDetail?.Status == "cancelled" && (
                        <tr>
                          <td>Updated Status by Agent/Admin</td>
                          <td>
                            {" "}
                            <span className="bg_red">{"cancelled"}</span>
                          </td>
                        </tr>
                      )}
                    </table>
                  </div>
                  {gameDetail?.Status === "conflict" ||
                  gameDetail?.Status === "pending" ? (
                    <div className="update_game_status_div mt-3">
                      <span>Update Game Status :</span>
                      <span>
                        <button
                          className="bg_green"
                          onClick={() =>
                            handleShow(
                              gameDetail?.Accepetd_By?.id,
                              gameDetail?.id,
                              "winner"
                            )
                          }
                        >
                          Win
                        </button>
                      </span>
                    </div>
                  ) : (
                    ""
                  )}
                </div>
                {gameDetail?.Status === "conflict" ? (
                  <>
                    {" "}
                    <div
                      className="game_palyer_details_card mt-4"
                      style={{ textAlign: "left" }}
                    >
                      <h1 className="w-100">Add Planty to Acceptor</h1>
                      <div className="user_details">
                        <div className="form-group ">
                          <label className="form-label">Add Planty</label>
                          <div className="form_filed_inline_btn">
                            <input
                              type="text"
                              className="form-control "
                              onChange={(e) => setPenaltyAmount(e.target.value)}
                            />
                            <button
                              className="bg_blue"
                              onClick={() =>
                                handleShowPenalty(gameDetail?.Accepetd_By?._id)
                              }
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      className="game_palyer_details_card mt-4 mb-3"
                      style={{ textAlign: "left" }}
                    >
                      <h1 className="w-100">Game Win According Percentage</h1>
                      <div className="user_details">
                        <form>
                          <div className="form-group ">
                            <label className="form-label">
                              Select Percentage
                            </label>
                            <select className="form-select">
                              <option selected>Select Percentage</option>
                              <option value="10%">10%</option>
                              <option value="30%">30%</option>
                              <option value="70%">70%</option>
                            </select>
                          </div>
                        </form>
                      </div>
                    </div>{" "}
                  </>
                ) : (
                  ""
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* large image modal */}
      {isModalOpen && (
        <div className="modal" style={{ display: "block" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <button
                  type="button"
                  className="btn-close"
                  onClick={closeModal}
                ></button>
              </div>
              <div className="modal-body">
                <img
                  src={enlargedImageUrl}
                  alt="Enlarged"
                  className="img-fluid"
                />
              </div>
            </div>
          </div>
        </div>
      )}
      {/* WIN USER MODEL */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            <h5>Are you sure you want to Win this User?</h5>
          </Modal.Title>
        </Modal.Header>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => handleClear(userId, winner)}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Submit"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* PENALTY USER MODEL */}

      <Modal
        show={showPenalty}
        onHide={handleClosePenalty}
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Penalty Reason</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form>
            <div className="form-group">
              <label className="form-label">Enter Penalty Reason</label>
              <textarea
                className="form-control"
                onChange={(e) => setAddReasone(e.target.value)}
                col-6
              ></textarea>
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClosePenalty}>
            Close
          </Button>
          <Button
            variant="primary"
            type="submit"
            onClick={() => addPenaltyUpdate(penaltyId)}
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      {/* CANCEL MATCH MODEL */}

      <Modal
        show={showCancel}
        onHide={handleCloseCancel}
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Do You Want Cancel Match ?</Modal.Title>
        </Modal.Header>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseCancel}>
            Close
          </Button>
          <Button
            variant="primary"
            type="submit"
            onClick={() => handleCancelMatch(penaltyId)}
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default GameDetailsComponent;
