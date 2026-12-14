import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchkvmpayTxnStatus } from "../addCase/addCaseApi";
import { FaEye } from "react-icons/fa";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { PaginationControl } from "react-bootstrap-pagination-control";

const TransactionComponent = ({
  apiData,
  formatDate,
  historyType,
  page,
  setPage,
  totalGameData,
  transHistorAllResponse,
  setCheckApiStatus,
  socket,
  totalEntries,
  PAGE_SIZE,
}) => {
  const selector = useSelector((state) => state.addCaseContentSlice);
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [checkStatusData, setCheckStatusData] = useState(null);
  const [referId, setReferId] = useState(null);

  const userTransactionContent = transHistorAllResponse?.data;
  const dispatch = useDispatch();
  const loadMore = () => {
    if (page < transHistorAllResponse?.totalPages) {
      setPage(page + 1);
    }
  };
  const checkStatus = (payload) => {
    setReferId(payload);
    dispatch(fetchkvmpayTxnStatus(payload)).then((res) => {
      if (res?.payload?.status) {
        setCheckStatusData(res.payload?.data);
        setCheckApiStatus(Math.random());
        handleShow();
      }
    });
  };
  useEffect(() => {
    socket.on("setUserProfile", (data) => {
      setCheckApiStatus(Math.random());
    });
  }, [socket]);
  return (
    <>
      <div>
        <div className="history_main_box">
          {(historyType === "transaction" ||
            historyType === "bonus" ||
            historyType === "deposit" ||
            historyType !== "ludo") &&
            userTransactionContent &&
            userTransactionContent.length > 0 &&
            [...new Set(userTransactionContent.map((trans) => trans?._id))].map(
              (transId, index) => {
                const trans = userTransactionContent.find(
                  (transaction) => transaction._id === transId
                );
                return (
                  <div className="new_history_single" key={index}>
                    <div className="new_history_date_col">
                      <h4
                        className={
                          trans?.status === "cancelled"
                            ? "bg_red"
                            : trans?.status === "win"
                            ? "bg_green"
                            : trans?.status === "loss"
                            ? " bg_red"
                            : trans?.status === "success"
                            ? " bg_green"
                            : trans?.status === "pending"
                            ? " bg_red"
                            : trans?.status === "Penalty by Admin"
                            ? " bg_red bg_Penalty"
                            : trans?.status === "Bonus by Admin"
                            ? "bg_green"
                            : trans?.status === "paid"
                            ? "bg_green bg_deposit"
                            : trans?.status === "tranfer"
                            ? "bg_green"
                            : ""
                        }
                      >
                        {trans?.status}
                      </h4>
                    </div>
                    <div className="new_history_details_col_main">
                      <div className="new_history_details_col">
                        <h3
                          className={`
  ${trans?.Req_type === "deposit" ? "" : ""}
  ${trans?.Req_type === "penalty" ? "bg_red bg_Penalty" : ""}
  ${trans?.Req_type === "bonus" ? "bg_green" : ""}
  ${trans?.Req_type === "Penalty by Admin" ? "bg_red bg_Penalty" : ""}
  ${trans?.txn_id?.Withdraw_type === "transfer" ? "bg_green" : ""}
  ${trans?.Req_type === "Bonus by Admin" ? "bg_green" : ""}
  ${trans?.Req_type === "paid" ? "bg_green bg_deposit" : ""}
`}
                        >
                          {trans?.Req_type === "game"
                            ? `Game is ${trans?.status} of ₹ ${trans?.amount}`
                            : trans?.Req_type === "withdraw"
                            ? `Withdraw is ${trans?.status} of ₹ ${trans?.amount}`
                            : trans?.Req_type === "deposit"
                            ? `Deposit amount is ₹ ${trans?.amount}`
                            : trans?.Req_type === "penalty"
                            ? `₹ ${trans?.amount} Penalty by Admin`
                            : trans?.Req_type === "bonus"
                            ? `₹ ${trans?.amount} Bonus by Admin`
                            : trans?.Req_type === "Penalty by Admin"
                            ? `₹ ${trans?.amount} Penalty by Admin`
                            : trans?.txn_id?.Withdraw_type === "transfer"
                            ? `Transfer amount is ₹ ${trans?.txn_id?.amount}`
                            : ""}
                        </h3>

                        <h4 style={{color:"teal"}}>
                          {formatDate(trans?.createdAt).formattedDate},{" "}
                          {formatDate(trans?.createdAt).formattedTime}
                        </h4>
                      </div>
                      <div className="new_history_amount_col">
                        <h3 className="cl_bal_bg">
                          Cl Bal : ₹ {trans?.closing_balance}
                        </h3>
                        <h3 style={{ color: "green" }}>
                          Amount : ₹ {trans?.amount}
                        </h3>
                      </div>
                    </div>
                  </div>
                );
              }
            )}

          {historyType === "ludo" &&
            userTransactionContent &&
            userTransactionContent.length > 0 &&
            [...new Set(userTransactionContent.map((trans) => trans?._id))].map(
              (transId, index) => {
                const trans = userTransactionContent.find(
                  (history) => history._id === transId
                );
                let type =
                  localStorage.getItem("udata") === trans?.Accepetd_By?._id
                    ? "accepator"
                    : "creator";

                return (
                  <div className="new_history_single" key={index}>
                    <div className="new_history_date_col">
                      <h4
                        className={
                          trans?.status === "cancelled"
                            ? "bg_red bg_Penalty"
                            : trans?.status === "win"
                            ? "bg_green"
                            : trans?.status === "loss"
                            ? " bg_red"
                            : trans?.status === "success"
                            ? " bg_green"
                            : trans?.status === "pending"
                            ? " bg_red"
                            : trans?.status === "Penalty by Admin"
                            ? " bg_red bg_Penalty"
                            : trans?.status === "Bonus by Admin"
                            ? "bg_green"
                            : trans?.status === "paid"
                            ? "bg_green bg_deposit"
                            : ""
                        }
                      >
                        {trans?.status}
                      </h4>
                    </div>
                    <div className="new_history_details_col_main">
                      <div className="new_history_details_col">
                        <h3>
                          {trans?.Req_type === "game"
                            ? `Game is ${trans?.status} of ₹ ${trans?.amount}`
                            : trans?.Req_type === "withdraw"
                            ? `Withdraw is ${trans?.status} of ₹ ${trans?.amount}`
                            : trans?.Req_type === "deposit"
                            ? `Deposit amount is ₹ ${trans?.amount}`
                            : trans?.Req_type === "penalty"
                            ? `₹ ${trans?.amount} Penalty by Admin`
                            : trans?.Req_type === "bonus"
                            ? ` ₹ ${trans?.amount} Bonus by Admin`
                            : trans?.Req_type === "Penalty by Admin"
                            ? " bg_red bg_Penalty"
                            : trans?.Req_type === "Bonus by Admin"
                            ? "bg_green"
                            : trans?.Req_type === "paid"
                            ? "bg_green bg_deposit"
                            : ""}
                        </h3>

                        <h4>
                          {formatDate(trans?.createdAt).formattedDate},{" "}
                          {formatDate(trans?.createdAt).formattedTime}
                        </h4>
                      </div>
                      <div className="new_history_amount_col">
                        <h3>
                          ₹{" "}
                          {trans?.status === "win"
                            ? `+${trans?.battleId?.winnAmount}`
                            : trans?.status === "loss"
                            ? `-${trans?.amount}`
                            : trans?.status === "penalty"
                            ? `-${trans?.amount}`
                            : `${trans?.amount}`}
                        </h3>
                        <h3 className="cl_bal_bg">
                          Cl Bal : {trans?.closing_balance}
                        </h3>
                        <h3 style={{ color: "#000" }}>
                          Battle Amt : ₹ {trans?.amount}
                        </h3>
                      </div>
                    </div>
                  </div>
                );
              }
            )}

          {(userTransactionContent?.length === 0 ||
            !userTransactionContent) && (
            <div className="text-center text-white">No History</div>
          )}
          {userTransactionContent?.length && (
            <PaginationControl
              page={page}
              between={4}
              total={totalEntries?.totalEntries}
              limit={PAGE_SIZE}
              changePage={(page) => {
                setPage(page);
              }}
              ellipsis={1}
            />
          )}
        </div>
      </div>

      {/* modal */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Body>
          <p>
            Amount:{" "}
            {<span style={{ color: "teal" }}>{checkStatusData?.amount} ₹</span>}
          </p>
          <p>
            Status:{" "}
            {
              <span
                style={{
                  color:
                    checkStatusData?.status.toLowerCase === "pending"
                      ? "red"
                      : "green",
                }}
              >
                {checkStatusData?.status.toLowerCase()}
              </span>
            }
          </p>
          <p>
            RefrenceId:{" "}
            {
              <span style={{ fontWeight: "bold" }}>
                {checkStatusData?.clientReferenceId}
              </span>
            }
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default TransactionComponent;
