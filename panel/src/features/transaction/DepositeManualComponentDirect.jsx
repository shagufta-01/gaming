import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link } from 'react-router-dom';
import { img_base_url } from '../../utils/commonApiService';
import { editAmountDepositApi, fetchDepositAprrove, fetchDepositManRequest } from './transactionAPI';
import { useDispatch } from 'react-redux';
import moment from 'moment';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';

const DepositeManualComponentDirect = ({ socket, size, permissions }) => {
    const adminId = localStorage.getItem('userId');
    const dispatch = useDispatch()
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [show, setShow] = useState(false);
    const [showUTR, setShowUTR] = useState(false);
    const [depositManList, setDepositManList] = useState([]);
    const [amount, setAmount] = useState();
    const [userId, setUserId] = useState('')
    const [manualStatus, setManualStatus] = useState('success');
    const [orderId, setOrderId] = useState()
    const [newAmt, setNewAmt] = useState()
    const [utr, setUTR] = useState()

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [searchInput, setSearchInput] = useState('');
const [showApprove, setShowApprove] = useState(false);
const [approveItem, setApproveItem] = useState(null);
const [approveLoading, setApproveLoading] = useState(false);
const [editableAmount, setEditableAmount] = useState({});
const [editLoading, setEditLoading] = useState(null);

    const handleClose = () => {
        setShow(false)
        setShowUTR(false)
        setShowReject(false)

    };
    const handleShow = (id, referId, index, inputs) => {
        setShow(true)
        setUserId(id)
        setOrderId(referId)
        let amt = inputs ? inputs : Object.values(amount)[index]
        setNewAmt(amt)
    };

    const handleShowUTR = () => setShowUTR(true);


    const editDepositAmountOptFunction = (item) => {

    const amount = editableAmount[item._id];

    if (!amount) {
        Swal.fire({
            icon: "warning",
            title: "Enter amount first"
        });
        return;
    }

    setEditLoading(item._id);

    const payload = {
        txnId: item?._id,
        amount: amount
    };

    dispatch(editAmountDepositApi(payload))
        .then((res) => {

            if (res?.payload?.status) {

                Swal.fire({
                    icon: "success",
                    title: res?.payload?.msg
                });

                socket.emit('depositMannualPaymentPending', { adminId });

            } else {

                Swal.fire({
                    icon: "error",
                    title: res?.payload?.msg
                });

            }

        })
        .catch((err) => {
            console.log(err);
        })
        .finally(() => {
            setEditLoading(null);
        });
};



    const approceReq = () => {
        dispatch(fetchDepositManRequest())
    }

    useEffect(() => {
        socket.emit('depositMannualPaymentPending', { adminId, page: currentPage + 1, _limit, _q: searchInput });
    }, [socket, size, adminId, currentPage, _limit, searchInput])

    useEffect(() => {
        socket.on('setDepositMannualPaymentPending', (res) => {
            if (res?.status) {
                setDepositManList(res?.data)
                setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response
            }
        });
    }, [socket])



    const DepositApprove = () => {
        dispatch(fetchDepositAprrove({ utr_number: utr, amount: amount, })).then((res) => {
            if (res?.payload?.status) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });
                socket.emit('depositMannualPaymentPending', { adminId });
                setShowUTR(false)
                setAmount("")
                setUTR("")
            } else {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error"
                });
                handleClose()
            }
        }).catch((err) => {
            console.log(err)
        })
    }






    const handleStatusChange = (e) => {
        setManualStatus(e.target.value);
    };

    const [showReject, setShowReject] = useState(false);


    const handleShowReject = (id) => {
        setShowReject(true)
        setUserId(id)
    };

    const DepositMannualDelete = (id) => {
        socket.emit('depositMannualDelete', { txn_id: id, adminId });
    }

    useEffect(() => {
        socket.on('setDepositMannualDelete', (res) => {
            if (res?.status) {
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
                setDepositManList((prevList) => prevList.filter(item => item._id !== res.data._id));
                setShowReject(false)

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

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
            // setPage(1);
        }, 300);
    }


    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
    };

    function handleShowApprove() {

    if (!approveItem) return;

    setApproveLoading(true);

    const payload = {
        utr_number: approveItem?.order_id,
        amount: approveItem?.amount
    };

    dispatch(fetchDepositAprrove(payload))
        .then((res) => {

            if (res?.payload?.status) {

                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });

                socket.emit('depositMannualPaymentPending', { adminId });

            } else {

                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error"
                });

            }

            setShowApprove(false);
        })
        .catch((err) => {
            console.log(err);
        })
        .finally(() => {
            setApproveLoading(false);
        });
}



    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    {/* <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Deposit Manual Request</h2>

                                        <div className='d-flex'>
                                            <div style={{ marginRight: "10px" }}>
                                                <button className='bg_green ' style={{ whiteSpace: "nowrap" }} onClick={handleShowUTR}> Add UTR</button>
                                            </div>
                                            <div className='search_main_div'>
                                                <div className='form-group'>
                                                    <input type="search" placeholder='Search here' className='form-control' onChange={(e) => handleSearchChange(e)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div> */}
                    <section>
                        <div class="table-responsive">
                            {!depositManList?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <>
                                    <table class="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Id</th>
                                                <th scope="col">Name</th>
                                                <th scope="col">Mobile</th>
                                                <th scope="col">UTR</th>
                                                <th scope="col">Amount</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Action</th>

                                                <th scope="col">Action By</th>
                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                                depositManList && depositManList?.map((item, index) => {
                                                    // console.log(item)
                                                    return <tr>
                                                        <th scope="row">{currentPage * _limit + index + 1}</th>
                                                        <td>{item?._id}</td>
                                                        <td> {item?.User_id?.Name ? <Link to={`/user-details/${item?.User_id?._id}`}> {item?.User_id?.Name}</Link> : "-"}</td>

                                                        <td>
                                                            {permissions?.userMobile ? <td>{item?.User_id?.Phone}</td> : <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>}
                                                        </td>
                                                        {/* <td>{item?.User_id?.Phone ? item?.User_id?.Phone : "-"}</td> */}
                                                        <td> <span className='color_blue'>{item?.order_id?.trim()}</span></td>
                                                        <td style={{ display: "flex", gap: "5px" }}>

                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                style={{ width: "100px" }}
                                                                defaultValue={item?.amount}
                                                                onChange={(e) => setEditableAmount(prev => ({
                                                                    ...prev,
                                                                    [item._id]: e.target.value
                                                                }))}
                                                            />

                                                            <button
                                                                className="bg_green"
                                                                disabled={editLoading === item._id}
                                                                onClick={() => editDepositAmountOptFunction(item)}
                                                            >

                                                                {editLoading === item._id ? "Saving..." : "Save"}

                                                            </button>

                                                        </td>
                                                        <td> <span className={item?.status === "pending" ? 'bg_blue' : "bg_green"}> {item?.status} </span> </td>
                                                        <td>
                                                            <button
                                                                className='bg_red'
                                                                style={{ backgroundColor: "green" }}
                                                                onClick={() => {
                                                                    setApproveItem(item);
                                                                    setShowApprove(true);
                                                                }}
                                                            >
                                                                Approve
                                                            </button>
                                                            <button className='bg_red' onClick={() => handleShowReject(item?._id)}>Reject</button>
                                                        </td>
                                                        <td>
                                                            {item?.action_by?.user_type === "Agent" || item?.action_by?.user_type === "Admin" ? `${item?.action_by?.Name} ( ${item?.action_by?.user_type})` : "-"}
                                                        </td>

                                                        <td>{moment(item?.createdAt).format('DD MMM YYYY, hh:mmA')}</td>
                                                    </tr>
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
                                </>
                            )}
                        </div>
                    </section>
                </div>
            </div>


            {/* UTR modal */}
            <Modal show={showUTR} onHide={handleClose} aria-labelledby="contained-modal-title-vcenter"
                centered>
                <Modal.Header closeButton>
                    <Modal.Title>Enter UTR Details </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form >
                        <div className='form-group mb-3'>
                            <label className='form-label'>Enter Amount</label>
                            <input type='number' className='form-control' onChange={(e) => setAmount(e.target.value)} />
                        </div>

                        <div className='form-group'>
                            <label className='form-label'>Enter UTR</label>
                            <input type='text' className='form-control' onChange={(e) => setUTR(e.target.value)} />
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={DepositApprove}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>

{/* Approve Modal */}

<Modal
  show={showApprove}
  onHide={handleClose}
  centered
>
  <Modal.Header closeButton>
    <Modal.Title>Confirm Approval</Modal.Title>
  </Modal.Header>

  <Modal.Body>
    Are you sure you want to approve this deposit?
  </Modal.Body>

  <Modal.Footer>

    <Button
      variant="secondary"
      onClick={() => setShowApprove(false)}
      disabled={approveLoading}
    >
      Cancel
    </Button>

    <Button
      variant="success"
      onClick={handleShowApprove}
      disabled={approveLoading}
    >
      {approveLoading ? "Processing..." : "Approve"}
    </Button>

  </Modal.Footer>
</Modal>

            {/* UTR modal */}
            <Modal show={showReject} onHide={handleClose} aria-labelledby="contained-modal-title-vcenter"
                centered>
                <Modal.Header closeButton>
                    <Modal.Title>Are you sure you want to Delete Request? </Modal.Title>
                </Modal.Header>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => DepositMannualDelete(userId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>





        </>
    )
}

export default DepositeManualComponentDirect
