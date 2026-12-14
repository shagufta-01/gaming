import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { img_base_url } from '../../utils/commonApiService'
import dayjs from 'dayjs'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Swal from 'sweetalert2';

const PANKycComponent = ({ socket, size }) => {
    const adminid = localStorage.getItem("userId")
    const [PendingKycData, setPendingKycData] = useState([])
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(10)
    const [query, setQuery] = useState('')
    const [show, setShow] = useState(false);
    const [showReject, setShowReject] = useState(false);

    const [userId, setUserId] = useState(null);
    const [status, setStatus] = useState('pending'); // State variable to hold the selected status



    // =============PAN KYC List============= 
    useEffect(() => {
        socket.emit("panKycList", { adminId: adminid, status: status });
    }, [adminid, size, status]);

    useEffect(() => {
        socket.on("setPanKycList", (res) => {
            setPendingKycData(res.data);
        });
        return () => {
            socket.off("setPanKycList");
        };
    }, [socket, adminid, page, _limit, query, size, status]);

    const handleStatusChange = (e) => {
        setStatus(e.target.value); // Update the selected status when dropdown value changes
    };

    const handleShow = (id) => {
        setShow(true)
        setUserId(id)
    };
    const handleShowReject = (id) => {
        setShowReject(true)
        setUserId(id)
    };
    const handleClose = () => {
        setShow(false)
        setShowReject(false)
    };




    const userApproveKYC = (id) => {

        socket.emit("approvePanKyc", { adminId: adminid, id });

        socket.on("setApprovePanKyc", (res) => {
            if (res?.status) {
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
                setShow(false)
                handleClose()

                socket.emit("panKycList", { adminId: adminid, status: status });
            }
            else {
                socket.emit("panKycList", { adminId: adminid, status: status });

                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }

        });

    }

    const userRejectKYC = (id) => {

        socket.emit("rejectPanKyc", { adminId: adminid, id });

        socket.on("setRejectPanKyc", (res) => {
            if (res?.status) {
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
                setShowReject(false)
                handleClose()

                socket.emit("panKycList", { adminId: adminid, status: status });
            }
            else if (res?.status == false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            } else {



                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
            }
        });

    }


    // ==========Kyc Image modal==========
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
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
                                        <h2 className="mb-0"> {status} PAN KYC</h2>
                                        <div>
                                            <select className="form-select" aria-label="Default select example" onChange={handleStatusChange}>
                                                <option value="pending">Pending</option>
                                                <option value="verified">Verified</option>
                                                <option value="reject">Reject</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>

                        <div className="table-responsive">
                            {!PendingKycData || PendingKycData?.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">User Id</th>
                                            <th scope="col">Profile Name</th>
                                            <th scope="col">Doc Name</th>
                                            <th scope="col">Father Name</th>
                                            <th scope="col">Mobile No</th>
                                            <th scope="col">PAN No</th>
                                            <th scope="col">DOB</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Doc  Image</th>
                                            <th scope="col">Date</th>
                                            {status === "pending" ? <th scope="col">Action</th> : ""}

                                        </tr>
                                    </thead>

                                    <tbody>
                                        {PendingKycData && PendingKycData.map((user, index) => (
                                            <tr >
                                                <th scope="row">{index + 1}</th>
                                                <td>{user?.User?.id}</td>
                                                <td> <Link to={`/user-details/${user?.User?.id}`}> {user?.User?.Name}</Link></td>
                                                <td>{user?.Name}</td>
                                                <td>{user?.FatherName}</td>

                                                <td>{user?.User?.Phone}</td>
                                                <td>{user?.Number}</td>
                                                <td style={{ whiteSpace: "nowrap" }}>{user?.DOB}</td>
                                                <td style={{ textTransform: "capitalize" }}>{user?.verified}</td>
                                                <td>
                                                    <img
                                                        src={`${img_base_url}${user?.docs}`}
                                                        className='img-fluid thumbnail_img'
                                                        onClick={() => handleImageClick(`${img_base_url}${user?.docs}`)}
                                                    />
                                                </td>

                                                <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>

                                                {status === "pending" ? <td className='table_action_btns'>
                                                    <button className='bg_green' onClick={() => handleShow(user?._id)}>Approve</button>
                                                    <button className='bg_red' onClick={() => handleShowReject(user?._id)}>Reject</button>
                                                </td> : ""}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                    </section>
                </div>
            </div>



            {/* KYC Approved modal */}
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to Approve the KYC of this user?</h5></Modal.Title>
                </Modal.Header>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userApproveKYC(userId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>


            {/* KYC Approved modal */}
            <Modal show={showReject} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to Reject the KYC of this user?</h5></Modal.Title>
                </Modal.Header>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userRejectKYC(userId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>



            {/* large image modal */}
            {isModalOpen && (
                <div className="modal" style={{ display: "block" }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button type="button" className="btn-close" onClick={closeModal}></button>
                            </div>
                            <div className="modal-body">
                                <img src={enlargedImageUrl} alt="img" className='img-fluid' />
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </>
    )
}

export default PANKycComponent
