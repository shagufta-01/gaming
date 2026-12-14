import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAllWithdrawReqApprove, fetchWithdrawalReject,markAsPassedApi } from './transactionAPI';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import Swal from 'sweetalert2';
import { fetchGatewatSettingData } from '../websiteSetting/websiteSettingAPI';

const WithdrawalRequestComponent = ({ socket, size }) => {
    const id = localStorage.getItem("userId")
    const dispatch = useDispatch()

    const [data, setWithdrawalData] = useState({});
    const [paymentMode, setPaymentMode] = useState("imps")
    const [show, setShow] = useState(false);
    const [cancelData, setWithdrawalCancelData] = useState({})
    const [showCancel, setShowCancel] = useState(false);
    const [withdrawalReq, setWithdrawalReq] = useState([]);
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [RazorPayout, setRazorPayout] = useState(false)
    const [KmvPayOut, setKmvPayOut] = useState(false)
    const [loading, setLoading] = useState(false)


    const handleClose = () => { setShow(false), setShowCancel(false) };

    const handleShowApprove = (data) => {
        setShow(true);
        setWithdrawalData({  trans_status: "success", txnID: data?._id })
    }

    const handleShowCancel = (data) => {
        setShowCancel(true);
        setWithdrawalCancelData({ trans_status: "reject", txnID: data?._id })
    }

    useEffect(() => {
        socket.emit("allWithdrawRequestList", { id, page, _limit, _q: query })
    }, [id, page, _limit, query, size])

    useEffect(() => {
        socket.on("setallWithdrawRequestList", (res) => {
            if (res?.status == false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }
            setWithdrawalReq(res.data)
        })
    }, [socket, size])

    const WithdrawalApprove = () => {
        setLoading(true)
        dispatch(fetchAllWithdrawReqApprove(data)).then((res) => {
            setLoading(false)
            if (res?.payload?.status) {
                socket.emit("allWithdrawRequestList", { id, page, _limit, _q: query });
                handleClose();
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });
            } else {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error"
                });
            }
        }).catch((err) => {
            setLoading(false)
            console.log(err);
        });
    };

    const WithdrawalReject = () => {
        setLoading(true)
        dispatch(fetchAllWithdrawReqApprove(cancelData)).then((res) => {
            setLoading(false)
            if (res?.payload?.status) {
                socket.emit("allWithdrawRequestList", { id, page, _limit, _q: query })
                handleClose();
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });
            } else {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error"
                });
            }
        }).catch((err) => {
            setLoading(false)
            console.log(err)
        })
    }

    useEffect(() => {
        dispatch(fetchGatewatSettingData()).then((res) => {
            setRazorPayout(res?.payload?.data?.RazorPayout)
            setKmvPayOut(res?.payload?.data?.KmvPayOut)
        })
    }, [])

    


    return (
        <>
             <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Withdrawal Request</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                                <input type="search" placeholder='Search here' className='form-control' />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            {!withdrawalReq?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Id</th>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">Amount</th>
                                            <th scope="col">Withdrawal Type</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Time</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {withdrawalReq && withdrawalReq.map((history, index) => (
                                            <tr key={index}>
                                                <th scope="row">{index + 1}</th>
                                                <td>{history?._id}</td>
                                                <td style={{ textTransform: "capitalize" }}> <Link to={`/user-details/${history?.User_id?._id}`}> {history?.User_id?.Name}</Link></td>
                                                <td>{history?.User_id?.Phone}</td>
                                                <td>{history?.amount}</td>
                                                <td> {history?.Withdraw_type}</td>
                                                <td>  <span className={`${history?.status === "paid" ? 'text-success' :
                                                    history?.status === "Pending" ? 'color_blue' :
                                                        history?.status === "conflict" || history?.status === "failed" ? 'color_red' :
                                                            'color_blue'
                                                    }`}>
                                                    {history?.status}
                                                </span>
                                                </td>
                                                <td style={{ minWidth: "110px" }}>  {dayjs(history?.createdAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                <td className='d-flex'>
                                                 <button className='bg_green mx-2'
                                                    onClick={() => handleShowApprove(history)}
                                                >Approve
                                                </button>
                                                <button className='bg_red' onClick={() => handleShowCancel(history)} >Mark Completed</button>

                                                    <button className='bg_red' onClick={() => handleShowCancel(history)} >Reject</button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </section>
                </div>
            </div>

            {/* modal */}
            <Modal show={show} onHide={handleClose} aria-labelledby="contained-modal-title-vcenter" centered>
                <Modal.Header closeButton>
                    <Modal.Title>Choose Payment Method</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form>
                        <div className='payment_approve_box'>
                            <div class="form-check">
                                <input
                                    class="form-check-input"
                                    type="radio"
                                    name="flexRadioDefault"
                                    id="KVMPAY"
                                    value="imps"
                                    onChange={(e) => setPaymentMode(e.target.value)}
                                />
                                <label class="form-check-label" htmlFor="KVMPAY">
                                    IMPS
                                </label>
                            </div>
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button disabled={loading} variant="primary" onClick={WithdrawalApprove}>
                        {loading ? "Please Wait...": "Submit"}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Reject api model */}

            <Modal show={showCancel} onHide={handleClose} aria-labelledby="contained-modal-title-vcenter"
                centered>
                <Modal.Header closeButton>
                    <Modal.Title>Are You Sure Reject This Request ?</Modal.Title>
                </Modal.Header>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button disabled={loading} variant="primary" onClick={WithdrawalApprove}>
                    {loading ? "Please Wait...": "Submit"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default WithdrawalRequestComponent
