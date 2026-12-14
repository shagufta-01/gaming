import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link } from 'react-router-dom';
import { img_base_url } from '../../utils/commonApiService';
import { fetchDepositAprrove, fetchDepositManRequest, fetchWithdrawalManualAprrove, fetchWithdrawalManualAprroveMan, markAsPassedApi, payoutStatusCheckMypayApi, withdrawApprovePayWizeApi } from './transactionAPI';
import { useDispatch } from 'react-redux';
import moment from 'moment';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';
import { isAlert } from './transactionSlice';

const WithdrawalManualComponent = ({ socket, size, permissions }) => {
  const adminId = localStorage.getItem('userId');
  const dispatch = useDispatch();

  const [page, setPage] = useState(1);
  const [data, setWithdrawalData] = useState({});
  const [cancelData, setWithdrawalCancelData] = useState({});
  const [_limit, setLimit] = useState(30);
  const [query, setQuery] = useState('');
  const [show, setShow] = useState(false);
  const [withdrawalManualReq, setWithdrawalManualReq] = useState([]);
  const [amount, setAmount] = useState();
  const [utr, setUTR] = useState();
  const [showCancel, setShowCancel] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("MANNUAL");
  const [selectedGateway, setSelectedGateway] = useState("MANNUAL");
  const [gateways, setGateways] = useState([]);
  const [settingList, setSettingList] = useState(null);
  const [gatewayList, setGatewayList] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmApprove, setShowConfirmApprove] = useState(false);
  // Details modal
  const [showDetails, setShowDetails] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const handleApproveRequest = () => {
    setShowConfirmApprove(true);
  };

  const handleClose = () => {
    setShow(false);
    setShowCancel(false);
    setShowDetails(false);
    setSelectedPaymentMethod(null);
    setSelectedGateway(null);
    setGateways([]);
  };

  const handleShowCancel = (data) => {
    setShowCancel(true);
    setWithdrawalCancelData({
      amount: data?.amount,
      userID: data?.User_id?._id,
      type: data?.Withdraw_type,
      trans_status: "reject",
      txnID: data?._id,
      referenceId: data?.referenceId
    });
  };

  const handleShowApprove = (data) => {
    setShow(true);
    setSelectedPaymentMethod(null);
    setSelectedGateway(null);
    setGateways([]);
    setWithdrawalData({
      amount: data?.amount,
      userID: data?.User_id?._id,
      type: data?.Withdraw_type,
      trans_status: "success",
      txnID: data?._id,
      referenceId: data?.referenceId
    });
  };

  // View details – also prep approve/reject payloads
  const handleViewDetails = (item) => {
    setSelectedRequest(item);
    setShowDetails(true);

    setWithdrawalData({
      amount: item?.amount,
      userID: item?.User_id?._id,
      type: item?.Withdraw_type,
      trans_status: "success",
      txnID: item?._id,
      referenceId: item?.referenceId
    });
    setWithdrawalCancelData({
      amount: item?.amount,
      userID: item?.User_id?._id,
      type: item?.Withdraw_type,
      trans_status: "reject",
      txnID: item?._id,
      referenceId: item?.referenceId
    });
    setSelectedPaymentMethod("");
    setSelectedGateway("MANNUAL");
    setGateways(["MANNUAL"]);
  };

  useEffect(() => {
    socket.emit('gateWaySettingList');
    socket.emit('settingList');
  }, [socket]);

  useEffect(() => {
    socket.on('setGateWaySettingList', (res) => {
      if (res?.status) {
        setGatewayList(res?.data);
      }
    });
    socket.on('setSettingList', (res) => {
      if (res?.status) {
        setSettingList(res?.data[0]);
      }
    });
  }, [socket]);

  useEffect(() => {
    socket.emit('withdrawMannualPaymentPending', {
      adminId,
      page: currentPage + 1,
      _limit,
      _q: searchInput
    });
  }, [socket, size, adminId, currentPage, _limit, searchInput]);

  useEffect(() => {
    socket.on('setWithdrawMannualPaymentPending', (res) => {
      if (res?.status) {
        setWithdrawalManualReq(res?.data);
        setTotalPages(res?.totalPages || 1);
      }
    });
    dispatch(isAlert(true))
  }, [socket]);

  const handlePaymentMethodChange = (method) => {
    setSelectedPaymentMethod(method);
    const availableGateways = method === 'UPI'
      ? ['MYPAY', 'MANNUAL']
      : ['PAYWIZE', 'MANNUAL'];
    setGateways(availableGateways);
    setSelectedGateway(null);
  };

  const WithdrawalApprove = () => {
    const requestData = {
      ...data,
      paymentMethod: selectedPaymentMethod,
      gateway: selectedGateway
    };

    setIsLoading(true);

    if (gatewayList?.payWizePayoutActive && selectedGateway === 'PAYWIZE') {
      dispatch(withdrawApprovePayWizeApi(requestData)).then((res) => {
        setTimeout(() => setIsLoading(false), 1500);
        if (res?.payload?.status) {
          Swal.fire({ title: res?.payload?.msg, icon: "success" });
          socket.emit('withdrawMannualPaymentPending', { adminId });
          setShow(false);
          setShowDetails(false);
        } else {
          Swal.fire({ title: res?.payload?.msg, icon: "error" });
          setShow(false);
        }
      }).catch((err) => {
        setTimeout(() => setIsLoading(false), 1500);
        console.log(err);
      });

    } else if (gatewayList?.isMypayOutActive && selectedGateway === 'MYPAY') {
      dispatch(payoutStatusCheckMypayApi(requestData.referenceId)).then((res) => {
        setIsLoading(false);
        if (res?.payload?.status) {
          dispatch(fetchWithdrawalManualAprrove(requestData)).then((res2) => {
            setTimeout(() => setIsLoading(false), 1500);
            if (res2?.payload?.status) {
              Swal.fire({ title: res2?.payload?.msg, icon: "success" });
              socket.emit('withdrawMannualPaymentPending', { adminId });
              setShow(false);
              setShowDetails(false);
            } else {
              Swal.fire({ title: res2?.payload?.msg, icon: "error" });
              setShow(false);
            }
          }).catch((err) => {
            setTimeout(() => setIsLoading(false), 1500);
            console.log(err);
          });
        } else {
          Swal.fire({ title: res?.payload?.msg, icon: "error" });
          socket.emit('withdrawMannualPaymentPending', { adminId });
          setShow(false);
        }
      });

    } else if (gatewayList?.isMypayOutActive && selectedGateway === 'MANNUAL') {
      dispatch(fetchWithdrawalManualAprroveMan(requestData)).then((res) => {
        setTimeout(() => setIsLoading(false), 1500);
        if (res?.payload?.status) {
          Swal.fire({ title: res?.payload?.msg, icon: "success" });
          socket.emit('withdrawMannualPaymentPending', { adminId });
          setShow(false);
          setShowDetails(false);
        } else {
          Swal.fire({ title: res?.payload?.msg, icon: "error" });
          setShow(false);
        }
      }).catch(() => {
        setTimeout(() => setIsLoading(false), 1500);
      });

    } else {
      setTimeout(() => setIsLoading(false), 1500);
      alert('No Payment Gateway Available');
    }
  };

  const WithdrawalReject = () => {
    setIsLoading(true);
    dispatch(payoutStatusCheckMypayApi(cancelData.referenceId)).then((res) => {
      setIsLoading(false);
      if (res?.payload?.status) {
        dispatch(fetchWithdrawalManualAprrove(cancelData)).then((res2) => {
          if (res2?.payload?.status) {
            Swal.fire({ title: res2?.payload?.msg, icon: "success" });
            socket.emit('withdrawMannualPaymentPending', { adminId });
            handleClose();
          } else {
            socket.emit('withdrawMannualPaymentPending', { adminId });
            Swal.fire({ title: res2?.payload?.msg, icon: "error" });
            handleClose();
          }
        }).catch((err) => {
          socket.emit('withdrawMannualPaymentPending', { adminId });
          console.log(err);
          handleClose();
        });
      } else {
        Swal.fire({ title: res?.payload?.msg, icon: "error" });
        socket.emit('withdrawMannualPaymentPending', { adminId });
        handleClose();
      }
    });
  };

  const handleDelete = (id) => {
    socket.emit('depositMannualDelete', { txn_id: id, adminId });
  };

  useEffect(() => {
    socket.on('setDepositMannualDelete', (res) => {
      if (res?.status) {
        Swal.fire({ title: res?.msg, icon: "success" });
        setWithdrawalManualReq(res?.data);
      } else {
        Swal.fire({ title: res?.msg, icon: "error" });
      }
    });
  }, [socket]);

  const handlePageChange = ({ selected }) => {
    setCurrentPage(selected);
  };

  let timed;
  const handleSearchChange = (e) => {
    clearTimeout(timed);
    const val = e.target.value;
    timed = setTimeout(() => {
      setSearchInput(val);
    }, 300);
  };

  const maskPhoneNumber = (phone) => {
    phone = String(phone);
    if (!phone || phone.length < 2) return phone;
    const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
    return replaced;
  };

  const MarkAsPassed = (id) => {
    setIsLoading(true);
    dispatch(markAsPassedApi(id)).then((res) => {
      setTimeout(() => { setIsLoading(false); }, 1000);
      if (res?.payload?.status) {
        socket.emit('withdrawMannualPaymentPending', { adminId });
        Swal.fire({ title: "success", icon: "success" });
      }
    });
  };

  const copyToClipboard = (text, label) => {
    if (text === undefined || text === null) return;
    navigator.clipboard.writeText(String(text)).then(() => {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `${label} copied to clipboard!`,
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    }).catch(() => {
      Swal.fire({
        icon: 'error',
        title: 'Failed to copy',
        text: `Could not copy ${label}.`,
      });
    });
  };

  // Helpers to pick QR fields from txn or user
  const getQrName = (req) => req?.qr_name || req?.User_id?.qr_name || '-';
  const getQrImage = (req) => req?.qr_image || req?.User_id?.qr_image || '';

  // New helpers to detect withdraw type
  const isBankType = (type) => typeof type === 'string' && /bank/i.test(type);
  const isUpiType = (type) => typeof type === 'string' && /upi/i.test(type);
  const isQrType = (type) => typeof type === 'string' && /qr/i.test(type);

  return (
    <>
      <style>{`
        .details-modal-body {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          grid-gap: 16px;
          margin-top: 10px;
        }
        .detail-card {
          background: #f9f9fb;
          border-radius: 10px;
          padding: 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.1);
          display: flex;
          flex-direction: column;
          justify-content: center;
          position: relative;
          word-break: break-word;
        }
        .detail-title {
          font-weight: 600;
          font-size: 13px;
          color: #444;
          margin-bottom: 2px;
        }
        .detail-value {
          font-size: 16px;
          color: #222;
        }
        .copy-btn {
          position: absolute;
          top: 14px;
          right: 14px;
          background-color: transparent;
          border: none;
          cursor: pointer;
          color: #007bff;
          font-size: 0.85rem;
          padding: 4px 8px;
          border-radius: 6px;
          transition: background-color 0.3s ease;
        }
        .copy-btn:hover {
          background-color: rgba(0,123,255,0.15);
        }
        .qr-img {
          max-width: 220px;
          border-radius: 10px;
          border: 1px solid #eee;
        }
        @media (max-width: 576px) {
          .details-modal-body {
            grid-template-columns: 1fr;
          }
          .detail-card {
            padding: 10px 16px;
          }
          .copy-btn {
            top: 10px;
            right: 10px;
            font-size: 0.75rem;
            padding: 3px 6px;
          }
        }
      `}</style>

      <div className="main_content">
        <div className="container-fluid">
          <div className="page-header">
            <div className="page-block">
              <div className="row align-items-center">
                <div className="col-md-12">
                  <div className="page-header-title">
                    <h2 className="mb-0">Withdrawal Manual Request</h2>
                    <div className='d-flex'>
                      <div className='search_main_div'>
                        <div className='form-group'>
                          <input
                            type="search"
                            placeholder='Search here'
                            className='form-control'
                            onChange={(e) => handleSearchChange(e)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <section>
            <div className="table-responsive">
              <table className="common_table">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Name</th>
                    <th scope="col">Mobile</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawalManualReq && withdrawalManualReq.map((item, index) => (
                    <tr key={item?._id}>
                      <th scope="row">{currentPage * _limit + index + 1}</th>
                      <td>
                        <Link to={`/user-details/${item?.User_id?._id}`}>
                          {item?.User_id?.Name}
                        </Link>
                      </td>
                      <td>
                        {permissions?.userMobile
                          ? item?.User_id?.Phone
                          : maskPhoneNumber(item?.User_id?.Phone)}
                      </td>
                      <td>₹ {item?.amount}</td>
                      <td className='d-flex'>
                        <button className='bg_green' onClick={() => handleViewDetails(item)}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ReactPaginate
                previousLabel={'Prev'}
                nextLabel={'Next'}
                breakLabel={'...'}
                breakClassName={'break-me'}
                pageCount={totalPages}
                marginPagesDisplayed={2}
                pageRangeDisplayed={5}
                onPageChange={handlePageChange}
                containerClassName={'pagination'}
                subContainerClassName={'pages pagination'}
                activeClassName={'active'}
                previousClassName={currentPage === 0 ? 'disabled' : ''}
                nextClassName={currentPage === totalPages - 1 ? 'disabled' : ''}
              />
            </div>
          </section>
        </div>
      </div>

      {/* APPROVE MODAL */}
      <Modal show={showConfirmApprove} onHide={() => setShowConfirmApprove(false)} centered style={{ background: "#88ff88ed" }}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Approval</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to approve this withdrawal request?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmApprove(false)}>
            No
          </Button>
          <Button variant="primary" onClick={() => { WithdrawalApprove(); setShowConfirmApprove(false); }}>
            Yes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* REJECT MODAL */}
      <Modal show={showCancel} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Are You Sure to Reject This Request?</Modal.Title>
        </Modal.Header>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={WithdrawalReject} disabled={isLoading}>
            {isLoading ? "Processing" : "Submit"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* DETAILS MODAL */}
<Modal show={showDetails} onHide={handleClose} centered size="lg">
  <Modal.Header closeButton>
    <Modal.Title>Details</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {selectedRequest && (
      <div className="details-modal-body">
        {/* Basic info (always shown) */}
        <div className="detail-card">
          <div className="detail-title">Method</div>
          <div className="detail-value" style={{fontWeight:"bold",textTransform:"capitalize",color:"red"}}>
            {selectedRequest.Withdraw_type}
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-title">Name</div>
          <div className="detail-value">
            <Link to={`/user-details/${selectedRequest.User_id?._id}`}>
              {selectedRequest.User_id?.holder_name || selectedRequest.User_id?.Name}
            </Link>
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-title">Mobile</div>
          <div className="detail-value">
          {permissions?.userMobile
                          ? selectedRequest?.User_id?.Phone
                          : maskPhoneNumber(selectedRequest?.User_id?.Phone)}
          </div>
        </div>

        <div className="detail-card">
          <div className="detail-title">Time</div>
          <div className="detail-value">
            {moment(selectedRequest.createdAt).format('DD MMM YYYY, hh:mmA')}
          </div>
        </div>

        {/* Amount */}
        <div className="detail-card">
          <div className="detail-title">Amount</div>
          <div className="detail-value">
            ₹ {selectedRequest.amount}
            <button
              className="copy-btn"
              onClick={() => copyToClipboard(selectedRequest.amount, 'Amount')}
              aria-label="Copy Amount"
            >
              Copy
            </button>
          </div>
        </div>

        {/* Conditional rendering based on Withdraw_type */}
        {/* BANK type: only show bank details */}
        {isBankType(selectedRequest.Withdraw_type) && (
          <>
            {(selectedRequest.User_id?.account_number) && (
              <div className="detail-card">
                <div className="detail-title">Account No</div>
                <div className="detail-value">
                  {selectedRequest.User_id?.account_number}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(
                        selectedRequest.User_id?.account_number,
                        'Account Number'
                      )
                    }
                    aria-label="Copy Account Number"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}

            {(selectedRequest.User_id?.ifsc_code) && (
              <div className="detail-card">
                <div className="detail-title">IFSC CODE</div>
                <div className="detail-value">
                  {selectedRequest.User_id?.ifsc_code}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(
                        selectedRequest.User_id?.ifsc_code,
                        'IFSC Code'
                      )
                    }
                    aria-label="Copy IFSC Code"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* UPI or QR type: show UPI and QR details */}
        {(isUpiType(selectedRequest.Withdraw_type) || isQrType(selectedRequest.Withdraw_type)) && (
          <>
            {(selectedRequest.User_id?.upi_id) && (
              <div className="detail-card">
                <div className="detail-title">UPI ID</div>
                <div className="detail-value">
                  {selectedRequest.User_id?.upi_id}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(selectedRequest.User_id?.upi_id, 'UPI ID')
                    }
                    aria-label="Copy UPI ID"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}

            {(getQrName(selectedRequest) && getQrName(selectedRequest) !== '-') && (
              <div className="detail-card">
                <div className="detail-title">QR Name</div>
                <div className="detail-value">
                  {getQrName(selectedRequest)}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(getQrName(selectedRequest), 'QR Name')
                    }
                    aria-label="Copy QR Name"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}

            {(getQrImage(selectedRequest)) && (
              <div className="detail-card">
                <div className="detail-title">QR Image</div>
                <div className="detail-value">
                  <img
                    src={getQrImage(selectedRequest)}
                    alt="QR"
                    className="qr-img"
                  />
                  <div className="mt-2">
                    <a
                      href={getQrImage(selectedRequest)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in new tab
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Fallback: if type is unknown, show available fields (keeps previous behavior) */}
        {!isBankType(selectedRequest.Withdraw_type) && !isUpiType(selectedRequest.Withdraw_type) && !isQrType(selectedRequest.Withdraw_type) && (
          <>
            {/* show UPI if present */}
            {(selectedRequest.User_id?.upi_id) && (
              <div className="detail-card">
                <div className="detail-title">UPI ID</div>
                <div className="detail-value">
                  {selectedRequest.User_id?.upi_id}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(selectedRequest.User_id?.upi_id, 'UPI ID')
                    }
                    aria-label="Copy UPI ID"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
            {/* show bank if present */}
            {(selectedRequest.User_id?.account_number) && (
              <div className="detail-card">
                <div className="detail-title">Account No</div>
                <div className="detail-value">
                  {selectedRequest.User_id?.account_number}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(
                        selectedRequest.User_id?.account_number,
                        'Account Number'
                      )
                    }
                    aria-label="Copy Account Number"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
            {(selectedRequest.User_id?.ifsc_code) && (
              <div className="detail-card">
                <div className="detail-title">IFSC CODE</div>
                <div className="detail-value">
                  {selectedRequest.User_id?.ifsc_code}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(
                        selectedRequest.User_id?.ifsc_code,
                        'IFSC Code'
                      )
                    }
                    aria-label="Copy IFSC Code"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
            {(getQrName(selectedRequest) && getQrName(selectedRequest) !== '-') && (
              <div className="detail-card">
                <div className="detail-title">QR Name</div>
                <div className="detail-value">
                  {getQrName(selectedRequest)}
                  <button
                    className="copy-btn"
                    onClick={() =>
                      copyToClipboard(getQrName(selectedRequest), 'QR Name')
                    }
                    aria-label="Copy QR Name"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
            {(getQrImage(selectedRequest)) && (
              <div className="detail-card">
                <div className="detail-title">QR Image</div>
                <div className="detail-value">
                  <img
                    src={getQrImage(selectedRequest)}
                    alt="QR"
                    className="qr-img"
                  />
                  <div className="mt-2">
                    <a
                      href={getQrImage(selectedRequest)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open in new tab
                    </a>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    )}
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowDetails(false)} disabled={isLoading}>
      Close
    </Button>
    <Button variant="success" onClick={handleApproveRequest} disabled={isLoading}>
      {isLoading ? "Processing..." : "Approve"}
    </Button>
    <Button variant="danger" onClick={WithdrawalReject} disabled={isLoading}>
      {isLoading ? "Processing..." : "Reject"}
    </Button>
  </Modal.Footer>
</Modal>

    </>
  )
}

export default WithdrawalManualComponent
