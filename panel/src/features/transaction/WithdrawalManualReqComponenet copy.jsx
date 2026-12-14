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
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
    const [selectedGateway, setSelectedGateway] = useState(null);
    const [gateways, setGateways] = useState([]);
    const [settingList, setSettingList] = useState(null);
    const [gatewayList, setGatewayList] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleClose = () => {
        setShow(false);
        setShowCancel(false);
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
    }, [socket]);

    // ------------------------------------------------------------------------
    // Change: Add "MANNUAL" to both arrays in handlePaymentMethodChange
    // ------------------------------------------------------------------------
    const handlePaymentMethodChange = (method) => {
        setSelectedPaymentMethod(method);

        // Gateways available for each payment method
        const availableGateways = method === 'UPI'
            ? ['MYPAY', 'MANNUAL']
            : ['PAYWIZE', 'MANNUAL'];

        setGateways(availableGateways);
        setSelectedGateway(null); // Reset gateway selection when changing method
    };

    const WithdrawalApprove = () => {
        if (!selectedPaymentMethod || !selectedGateway) {
            Swal.fire({
                title: "Please select a payment method and a gateway",
                icon: "warning"
            });
            return;
        }

        const requestData = {
            ...data,
            paymentMethod: selectedPaymentMethod,
            gateway: selectedGateway
        };

        setIsLoading(true);

        if (gatewayList?.payWizePayoutActive && selectedGateway === 'PAYWIZE') {
            dispatch(withdrawApprovePayWizeApi(requestData)).then((res) => {
                setTimeout(() => {
                    setIsLoading(false);
                }, 1500);
                if (res?.payload?.status) {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "success"
                    });
                    socket.emit('withdrawMannualPaymentPending', { adminId });
                    setShow(false);
                } else {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                    setShow(false);
                }
            }).catch((err) => {
                setTimeout(() => {
                    setIsLoading(false);
                }, 1500);
                console.log(err);
            });

        } else if (gatewayList?.isMypayOutActive && selectedGateway === 'MYPAY') {
            dispatch(payoutStatusCheckMypayApi(requestData.referenceId)).then((res) => {
                setIsLoading(false);
                if (res?.payload?.status) {
                    dispatch(fetchWithdrawalManualAprrove(requestData)).then((res) => {
                        setTimeout(() => {
                            setIsLoading(false);
                        }, 1500);
                        if (res?.payload?.status) {
                            Swal.fire({
                                title: res?.payload?.msg,
                                icon: "success"
                            });
                            socket.emit('withdrawMannualPaymentPending', { adminId });
                            setShow(false);
                        } else {
                            Swal.fire({
                                title: res?.payload?.msg,
                                icon: "error"
                            });
                            setShow(false);
                        }
                    }).catch((err) => {
                        setTimeout(() => {
                            setIsLoading(false);
                        }, 1500);
                        console.log(err);
                    });
                } else {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                    socket.emit('withdrawMannualPaymentPending', { adminId });
                    setShow(false);
                }
            });

        } else if (gatewayList?.isMypayOutActive && selectedGateway === 'MANNUAL') {
            dispatch(fetchWithdrawalManualAprroveMan(requestData)).then((res) => {
                setTimeout(() => {
                    setIsLoading(false);
                }, 1500);
                if (res?.payload?.status) {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "success"
                    });
                    socket.emit('withdrawMannualPaymentPending', { adminId });
                    setShow(false);
                } else {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                    setShow(false);
                }
            }).catch((err) => {
                setTimeout(() => {
                    setIsLoading(false);
                }, 1500);
            });

        } else {
            setTimeout(() => {
                setIsLoading(false);
            }, 1500);
            alert('No Payment Gateway Available');
        }
    };

    const WithdrawalReject = () => {
        dispatch(payoutStatusCheckMypayApi(cancelData.referenceId)).then((res) => {
            setIsLoading(false);
            if (res?.payload?.status) {
                dispatch(fetchWithdrawalManualAprrove(cancelData)).then((res) => {
                    if (res?.payload?.status) {
                        Swal.fire({
                            title: res?.payload?.msg,
                            icon: "success"
                        });
                        socket.emit('withdrawMannualPaymentPending', { adminId });
                        handleClose();
                    } else {
                        socket.emit('withdrawMannualPaymentPending', { adminId });
                        Swal.fire({
                            title: res?.payload?.msg,
                            icon: "error"
                        });
                        handleClose();
                    }
                }).catch((err) => {
                    socket.emit('withdrawMannualPaymentPending', { adminId });
                    console.log(err);
                    handleClose();
                });
            } else {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error"
                });
                socket.emit('withdrawMannualPaymentPending', { adminId });
                setShow(false);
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
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
                setWithdrawalManualReq(res?.data);
            } else {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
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
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
    };

    const MarkAsPassed = (id) => {
        setIsLoading(true);
        dispatch(markAsPassedApi(id)).then((res) => {
            setTimeout(() => {
                setIsLoading(false);
            }, 1000);
            if (res?.payload?.status) {
                socket.emit('withdrawMannualPaymentPending', { adminId });
                Swal.fire({
                    title: "success",
                    icon: "success"
                });
            }
        });
    };

    return (
        <>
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
                                        <th scope="col">Id</th>
                                        <th scope="col">Name</th>
                                        <th scope="col">Mobile</th>
                                        <th scope="col">UPI ID</th>
                                        <th scope="col">Account No</th>
                                        <th scope="col">IFSC CODE</th>
                                        <th scope="col">Amount</th>
                                        <th scope="col">Withdrawal Type</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Time</th>
                                        <th scope="col">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {
                                        withdrawalManualReq && withdrawalManualReq.map((item, index) => {
                                            return (
                                                <tr key={item?._id}>
                                                    <th scope="row">
                                                        {currentPage * _limit + index + 1}
                                                    </th>
                                                    <td>{item?._id}</td>
                                                    <td>
                                                        <Link to={`/user-details/${item?.User_id?._id}`}>
                                                            {item?.User_id?.Name}
                                                        </Link>
                                                    </td>
                                                    <td>
                                                        {
                                                            permissions?.userMobile
                                                                ? item?.User_id?.Phone
                                                                : maskPhoneNumber(item?.User_id?.Phone)
                                                        }
                                                    </td>
                                                    <td>
                                                        {item?.User_id?.upi_id ? item?.User_id?.upi_id : "-"}
                                                    </td>
                                                    <td>
                                                        {item?.User_id?.account_number ? item?.User_id?.account_number : "-"}
                                                    </td>
                                                    <td>
                                                        {item?.User_id?.ifsc_code ? item?.User_id?.ifsc_code : "-"}
                                                    </td>
                                                    <td>₹ {item?.amount}</td>
                                                    <td>{item?.Withdraw_type}</td>
                                                    <td>
                                                        <span className={
                                                            item?.status === "pending" ? 'bg_blue' : "bg_green"
                                                        }>
                                                            {item?.status}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {moment(item?.createdAt).format('DD MMM YYYY, hh:mmA')}
                                                    </td>
                                                    <td className='d-flex'>
                                                        {
                                                            !item?.passToGateway &&
                                                            <button
                                                                className='bg_red'
                                                                style={{ background: "orange" }}
                                                                onClick={() => MarkAsPassed(item?._id)}
                                                            >
                                                                {isLoading ? "Wait" : "Mark"}
                                                            </button>
                                                        }
                                                        <button
                                                            className='bg_green mx-2'
                                                            onClick={() => handleShowApprove(item)}
                                                        >
                                                            {item?.isChecked ? "Check" : "Approve"}
                                                        </button>
                                                        <button
                                                            className='bg_red'
                                                            onClick={() => handleShowCancel(item)}
                                                        >
                                                            Reject
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    }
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
            <Modal show={show} onHide={handleClose} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Are You Sure to Approve This Request?</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div>
                        <label className="me-3">
                            <input
                                type="radio"
                                value="UPI"
                                checked={selectedPaymentMethod === "UPI"}
                                onChange={() => handlePaymentMethodChange("UPI")}
                            />
                            &nbsp;UPI
                        </label>
                        <label className="me-3">
                            <input
                                type="radio"
                                value="IMPS"
                                checked={selectedPaymentMethod === "IMPS"}
                                onChange={() => handlePaymentMethodChange("IMPS")}
                                disabled={!settingList?.isBankWithdrawal}
                            />
                            &nbsp;IMPS
                        </label>
                    </div>

                    {selectedPaymentMethod && (
                        <div className="mt-3">
                            <h6>Select Gateway:</h6>
                            {gateways.map((gateway, index) => (
                                <label key={index} className="d-inline-block me-3">
                                    <input
                                        type="radio"
                                        value={gateway}
                                        checked={selectedGateway === gateway}
                                        onChange={() => setSelectedGateway(gateway)}
                                    />
                                    &nbsp;{gateway}
                                </label>
                            ))}
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={WithdrawalApprove} disabled={isLoading}>
                        {isLoading ? "Processing" : "Submit"}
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
                    <Button variant="primary" onClick={WithdrawalReject}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default WithdrawalManualComponent
