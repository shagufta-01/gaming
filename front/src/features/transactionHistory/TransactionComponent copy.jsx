import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchkvmpayTxnStatus } from '../addCase/addCaseApi'
import { FaEye } from "react-icons/fa";
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';


const TransactionComponent = ({ apiData, formatDate, historyType, page, setPage, totalGameData, transHistorAllResponse, setCheckApiStatus, socket }) => {
  const selector = useSelector(state => state.addCaseContentSlice);
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [checkStatusData, setCheckStatusData] = useState(null);
  const [referId, setReferId] = useState(null);




  const userTransactionContent = transHistorAllResponse?.data;
  const dispatch = useDispatch()
  const loadMore = () => {
    if (page < transHistorAllResponse?.totalPages) {
      setPage(page + 1);
    }
  }
  const checkStatus = (payload) => {
    setReferId(payload)
    dispatch(fetchkvmpayTxnStatus(payload)).then((res) => {
      if (res?.payload?.status) {
        setCheckStatusData(res.payload?.data)
        setCheckApiStatus(Math.random());
        handleShow()
      }
    })
  }
  useEffect(() => {
    socket.on('setUserProfile', (data) => {
      setCheckApiStatus(Math.random());
    })
  }, [socket])
  return (
    <>
      <div>
        <div className='history_main_box'>
          {
            (historyType === 'transaction' || historyType === 'bonus' || historyType === 'deposit' || historyType !== 'ludo') && userTransactionContent && userTransactionContent.length > 0 &&
            [...new Set(userTransactionContent.map(trans => trans?._id))].map((transId, index) => {
              const trans = userTransactionContent.find(transaction => transaction._id === transId);
              return (
                <div className='new_history_single' key={index}>
                  <div className='new_history_date_col'>
                    {
                      trans?.status === "cancelled" ?
                        <img src='./images/game-cancelled.png' alt='' className='history_img' />
                        : trans?.status === "win" ?
                          <img src='./images/game-success.png' alt='' className='history_img' />
                          : <img src='./images/bonus.png' alt='' className='history_img' />
                    }

                    <h3>{formatDate(trans?.createdAt).formattedDate}</h3>
                    <h3>{formatDate(trans?.createdAt).formattedTime}</h3>
                  </div>
                  <div className='new_history_details_col_main'>
                    <div className='new_history_details_col'>
                      <h3>{trans?.Req_type}</h3>
                      <h4 className={
                        trans?.status === "cancelled" ?
                          "text-danger"
                          : trans?.status === "win" ?
                            "text-success"
                            : trans?.status === "loss" ?
                              "text-info" : ''
                      }>{trans?.status}</h4>
                    </div>
                    <div className='new_history_amount_col'>
                      <h3>Closing Balance : ₹ {trans?.closing_balance}</h3>
                      <h3 style={{ color: "#000" }}>Amount : ₹ {trans?.amount}</h3>

                    </div>
                  </div>
                </div>
              );
            })
          }

          {
            historyType === 'ludo' && userTransactionContent && userTransactionContent.length > 0 &&
            [...new Set(userTransactionContent.map(trans => trans?._id))].map((transId, index) => {
              const trans = userTransactionContent.find(history => history._id === transId);
              let type = localStorage.getItem('udata') === trans?.Accepetd_By?._id ? "accepator" : "creator";

              return (
                <div className='new_history_single' key={index}>
                  <div className='new_history_date_col'>

                    {
                      trans?.status === "cancelled" ?
                        <img src='./images/game-cancelled.png' alt='' className='history_img' />
                        : trans?.status === "win" ?
                          <img src='./images/game-success.png' alt='' className='history_img' />
                          : <img src='./images/gift-box.png' alt='' className='history_img' />
                    }

                    <h3>{formatDate(trans?.createdAt).formattedDate}</h3>
                    <h3>{formatDate(trans?.createdAt).formattedTime}</h3>
                  </div>
                  <div className='new_history_details_col_main'>
                    <div className='new_history_details_col'>
                      <h3>{`${trans?.Req_type}`}</h3>
                      <h4 className='pb-1'>{trans?.user?.id === trans?.battleId?.Created_by?.id ? trans?.battleId?.Accepetd_By?.Name : trans?.battleId?.Created_by?.Name}</h4>
                      <h4><b>{trans?._id}</b></h4>
                      <h4 className={
                        trans?.status === "cancelled" ?
                          "text-danger"
                          : trans?.status === "win" ?
                            "text-success"
                            : trans?.status === "loss" ?
                              "text-info" : ''
                      }>{`${trans?.status}`}</h4>
                    </div>
                    <div className='new_history_amount_col'>
                      <h3>₹ {trans?.status === 'win' ? `+${trans?.battleId?.winnAmount}` : trans?.status === 'loss' ? `-${trans?.amount}` : trans?.status === 'penalty' ? `-${trans?.amount}` : `${trans?.amount}`}</h3>
                      <h3>Closing Balance : {trans?.closing_balance}</h3>
                      <h3 style={{ color: "#000" }}>Battle Amount : ₹ {trans?.amount}</h3>
                    </div>
                  </div>
                </div>
              );
            })
          }
          {
            (userTransactionContent?.length === 0 || !userTransactionContent) && <div className='text-center text-white'>No History</div>
          }

        </div>
      </div>



      {/* modal */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Body>
          <p>Amount: {<span style={{ color: 'teal' }}>{checkStatusData?.amount} ₹</span>}</p>
          <p>Status: {<span style={{ color: checkStatusData?.status.toLowerCase === 'pending' ? 'red' : "green" }}>{checkStatusData?.status.toLowerCase()}</span>}</p>
          <p>RefrenceId: {<span style={{ fontWeight: 'bold' }}>{checkStatusData?.clientReferenceId}</span>}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default TransactionComponent
