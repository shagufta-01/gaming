import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Swal from 'sweetalert2';

const LockedUserComponent = ({ socket, size, permissions }) => {
    const adminid = localStorage.getItem("userId")
    const [lockedUser, setLockedUser] = useState([])
    const [show, setShow] = useState(false);
    const [userId, setUserId] = useState(null);
    const [blockReason, setBlockReason] = useState('')


    useEffect(() => {
        socket.emit("allUserBlockHistory", { adminId: adminid });
    }, [adminid, size]);

    useEffect(() => {
        socket.on("setAllUserBlockHistory", (res) => {
            setLockedUser(res.data);
        });
        return () => {
            socket.off("setAllUserBlockHistory");
        };
    }, [socket, adminid]);


    const handleShow = (id) => {
        setShow(true)
        setUserId(id)
    };
    const handleClose = () => {
        setShow(false)
        setBlockReason("")
    };

    const userUnLocked = (userId) => {
        socket.emit("unlockOtp", { adminId: adminid, userId, reason: blockReason });

        socket.on("setUnlockOtp", (res) => {
            if (!blockReason || blockReason.trim() === "") {
                Swal.fire({
                    title: "Please Write Reason.... !!",
                    icon: "error"
                })
            }
            else if (res?.status) {
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
                setShow(false)
                handleClose()

                socket.emit("allUserBlockHistory", { adminId: adminid });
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

    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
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
                                        <h2 className="mb-0"> Locked User Details</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>

                        <div className="table-responsive">
                            {!lockedUser || lockedUser?.length === 0 ? (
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
                                            <th scope="col">Mobile No</th>
                                            <th scope="col">OTP Request</th>
                                            <th scope="col">OTP Consumed</th>
                                            <th scope="col">Created at</th>
                                            <th scope="col">Action</th>

                                        </tr>
                                    </thead>

                                    <tbody>
                                        {lockedUser && lockedUser.map((user, index) => (
                                            <tr >
                                                <th scope="row">{index + 1}</th>
                                                <td>{user?._id}</td>
                                                <td> <Link to={`/user-details/${user?._id}`}> {user?.Name}</Link></td>

                                                <td>   {permissions?.userMobile ? (
                                                    <td>{user?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(user?.Phone)}</td>
                                                )}</td>
                                                <td>{user?.otpRequests?.length}</td>
                                                <td>{user?.otpConsumed}</td>
                                                <td style={{ minWidth: "120px" }}>  {dayjs(user?.createdAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                <td>  <button className='bg_green' onClick={() => handleShow(user?._id)}>Unlock</button>
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                    </section>
                </div>
            </div>



            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to Unlocked this user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3"
                            className="form-control"
                            value={blockReason}
                            required
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => userUnLocked(userId)}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default LockedUserComponent
