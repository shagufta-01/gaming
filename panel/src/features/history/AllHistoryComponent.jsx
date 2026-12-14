import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import dayjs from "dayjs";
import socket from "../../app/socket";
import toast from "react-hot-toast";
import ReactPaginate from "react-paginate";
import { useDispatch } from "react-redux";

const AllHistoryComponent = ({ socket, size }) => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const adminId = localStorage.getItem("userId");
  const [userAllHistory, setUserAllHistory] = useState([]);
  const [limit, setLimit] = useState(10);
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  //  ======= SOCKET CALL =============

  const que = useMemo(
    () => ({
      type: "transaction",
      id,
      page: currentPage,
      _limit: limit,
      adminId,
    }),
    [id, currentPage, limit, adminId]
  );

  useEffect(() => {
    socket.emit("userTxnHistory", id, que);
  }, [id, que]);

  useEffect(() => {
    socket.on("setUserTxnHistory", (res) => {
      setUserAllHistory(res?.data);
      setTotalPages(res?.totalPages || 1);
    });

    // Clean up the effect to avoid memory leaks
    return () => {
      socket.off("setUserTxnHistory");
    };
  }, []);

  const handlePageChange = ({ selected }) => {
    setCurrentPage(selected);
  };

  return (
    <section>
      <div className="table-responsive">
        {!userAllHistory?.length ? (
          <div className="no_data_found">
            <p>No data found</p>
          </div>
        ) : (
          <>
            <table className="common_table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Type</th>
                  <th scope="col">Status</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Closing Balance</th>

                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                {userAllHistory.map((user, index) => {
                  let winner = user?.Winner?._id === id;
                  return (
                    <tr key={index}>
                      <th scope="row">{currentPage * limit + index + 1}</th>
                      <td>{user?.Req_type}</td>
                      <td>
                        <span
                          className={
                            user?.status === "cancelled" ||
                            user?.status == "failed" ||
                            user?.status === "loss"
                              ? "bg_red"
                              : user?.status === "completed"
                              ? "bg_blue"
                              : user?.status === "new"
                              ? "bg_blue"
                              : user?.status === "running" ||
                                user?.status === "paid"
                              ? "bg_dark_green"
                              : "bg_blue"
                          }
                        >
                          {user?.status}
                        </span>
                      </td>
                      <td>
                        {user.status === "cancelled" ? (
                          "-"
                        ) : (
                          <>
                            {user.Req_type === "game"
                              ? user.status === "win"
                                ? `₹ +${user?.battleId?.winnAmount}`
                                : user.status === "loss"
                                ? `₹ -${user?.battleId?.Game_Ammount}`
                                : `₹ ${user?.battleId?.winnAmount}`
                              : user.Req_type === "transfer"
                              ? `₹ ${user?.txn_id?.transferedAmt}`
                              : `₹ ${user?.amount}`}
                          </>
                        )}
                      </td>
                      {user?.txn_id?.Req_type === "withdraw" ? (
                        <td>₹ {user?.txn_id?.closing_balance}</td>
                      ) : (
                        <td>₹ {user?.closing_balance}</td>
                      )}

                      <td style={{ minWidth: "80px" }}>
                        {dayjs(user?.createdAt).format("hh:mm a, MMM DD, YYYY")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <ReactPaginate
              previousLabel={"Prev"}
              nextLabel={"Next"}
              breakLabel={"..."}
              breakClassName={"break-me"}
              pageCount={totalPages}
              marginPagesDisplayed={2}
              pageRangeDisplayed={5}
              onPageChange={handlePageChange}
              containerClassName={"pagination"}
              subContainerClassName={"pages pagination"}
              activeClassName={"active"}
              previousClassName={currentPage === 0 ? "disabled" : ""}
              nextClassName={currentPage === totalPages - 1 ? "disabled" : ""}
            />
          </>
        )}
      </div>
    </section>
  );
};

export default AllHistoryComponent;
