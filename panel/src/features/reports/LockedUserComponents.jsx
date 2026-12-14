import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useDispatch } from 'react-redux';
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import dayjs from 'dayjs';
import Swal from 'sweetalert2';

const LockedUserComponents = ({ socket, size, permissions }) => {
    const adminId = localStorage.getItem("userId")
    const dispatch = useDispatch()

    const [show, setShow] = useState(false);
    const [userToBlockId, setUserToBlockId] = useState(null);
    const [blockReason, setBlockReason] = useState('')
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(10)
    const [query, setQuery] = useState('')
    const [blockedReport, setBlockedReport] = useState([])
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("allUserOtpBlockedReport", { adminId, page, _limit, _q: query })
    }, [adminId, page, _limit, query, size])

    useEffect(() => {
        socket.on("setAllUserOtpBlockedReport", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });

                }
                setBlockedReport(res?.data);
            } catch (error) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }
        });

        return () => {
            socket.off("setAllUserOtpBlockedReport");
        };
    }, [socket, size]);


    const handleClose = () => setShow(false);

    const handleShow = (id) => {
        setShow(true)
        setUserToBlockId(id);
    };


    //============= Filtered by date ==============


    const filteredData = blockedReport?.filter(item => {
        const createdAt = dayjs(item.createdAt);
        if (startDate && endDate) {
            return createdAt?.isAfter(startDate) && createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
        } else if (startDate) {
            return createdAt?.isAfter(startDate);
        } else if (endDate) {
            return createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
        }
        return true;
    });

    // =======User Unblock API==========
    const userUnLock = (id) => {
        let data = {
            userId: id, adminId, reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") {
            Swal.fire({
                title: "Please Write Reason... !!",
                icon: "error"
            });
        } else {
            socket.emit('unlockOtp', data);
            socket.on("setUnlockOtp", (res) => {
                if (res?.status) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });
                    socket.emit("allUserOtpBlockedReport", { adminId, page, _limit, _q: query })

                } else if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });

                }
            });

            handleClose();
            setBlockReason("");
            return () => {
                socket.off("setblockAndUnblockUserByAdmin");
            };
        }
    }


    const exportDataAsPDF = () => {
        const doc = new jsPDF();

        // Add table header
        doc.text('Blocked Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Mobile', 'Blocked by', 'Reason', 'Date']],
            body: filteredData.map((data, index) => [
                index + 1,
                data.Name,
                data.Phone,
                `${data.action_by.Name} (${data.action_by.user_type})`,
                data.lastmsg ? data.lastmsg : "-",
                dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')
            ]),
        });

        // Save the PDF
        doc.save('blocked_report.pdf');
    };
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
                                        <h2 className="mb-0">OTP Locked User Report</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' placeholder='search here' />
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='page_filter_box_main'>
                            <div className='row'>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <label className="form-label">Start Date</label>
                                    <div className='form-group'>
                                        <input type="date" className='form-control' onChange={handleStartDateChange} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <label className="form-label">End Date</label>
                                    <div className='form-group'>
                                        <input type="date" className='form-control' onChange={handleEndDateChange} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!filteredData?.length ? (
                                <div className='no_data_found'>
                                    <p>No report found.</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">Date</th>
                                            <th scope="col"> Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredData && filteredData.map((data, index) => (
                                            <tr>
                                                <th scope="row">{index + 1}</th>
                                                <td><Link to={`/user-details/${data?._id}`}>{data?.Name}</Link> </td>

                                                {permissions?.userMobile ? (
                                                    <td>{data?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(data?.Phone)}</td>
                                                )}
                                                <td>  {dayjs(data?.updatedAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                <td>
                                                    <button className='bg_blue' onClick={() => handleShow(data?._id)}> Unlock </button>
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
            {/* block modal */}
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to OTP Unlock of this user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3" required
                            className="form-control"
                            value={blockReason}
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary"
                        onClick={() => userUnLock(userToBlockId)}
                    >
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}
export default LockedUserComponents
