import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';

import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';

const PenaltyComponent = ({ socket, size, permissions }) => {
    const { id } = useParams()
    const adminId = localStorage.getItem("userId")
    const [show, setShow] = useState(false);
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(20)
    const [query, setQuery] = useState('')
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);
    const [penaltyAmount, setPenaltyAmount] = useState()
    const [addReasone, setAddReasone] = useState('')
    const [penaltyDetail, setPenaltyDetail] = useState([])
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const addPenaltyUpdate = (e) => {
        e.preventDefault();
        if (penaltyAmount === 0 || penaltyAmount === "" || addReasone.trim() === "") {
            Swal.fire({
                title: "Please fill in all required fields",
                icon: "error"
            });
        } else {
            socket.emit('addPenaltyByAdmin', { reason: addReasone, penalty: penaltyAmount, id, adminId });
        }
    };

    useEffect(() => {
        const handleAddPenaltyResponse = (res) => {
            if (res?.status === false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            } else {
                Swal.fire({
                    title: res?.msg,
                    icon: "success"
                });
                handleClose();
                socket.emit("userPenaltyHistory", { id, adminId, page, query });

            }
        };

        socket.on('setaddPenaltyByAdmin', handleAddPenaltyResponse);

        return () => {
            socket.off('setaddPenaltyByAdmin', handleAddPenaltyResponse);
        };
    }, [socket, size, handleClose]);


    // ======== PENALTY DETAIL SOCKET =========== 
    useEffect(() => {
        socket.emit("userPenaltyHistory", { id, adminId, page: currentPage + 1, _limit, query })
    }, [id, adminId, currentPage , _limit, query, size])


    useEffect(() => {
        socket.on("setuserPenaltyHistory", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                }
                setPenaltyDetail(res?.data);
                setTotalPages(res?.totalPages || 1);
            } catch (error) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }
        });
        return () => {
            socket.off("setuserPenaltyHistory");
        };
    }, [socket, size]);

    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
    };

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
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
                                        <h2 className="mb-0">  Penalty Details</h2>

                                        <button className='bg_green ' onClick={handleShow}> Add Penalty</button>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>


                        <div class="table-responsive">
                            {!penaltyDetail?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table class="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">User Id</th>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">Closing Balance</th>
                                            <th scope="col">Penalty Amount</th>
                                            <th scope="col">Action By</th>
                                            <th scope="col">Reason</th>

                                            <th scope="col">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {penaltyDetail && penaltyDetail?.length && penaltyDetail.map((item, index) => (
                                            <tr key={index}>
                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>{item?.User_id?._id}</td>
                                                <td>{item?.User_id?.Name}</td>
                                                <td>   {permissions?.userMobile ? (
                                                    <td>{item?.User_id?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
                                                )}</td>
                                                <td>₹ {item.closing_balance}</td>
                                                <td className='text-danger'>₹ {item.amount}</td>
                                                <td>{item.action_by?.Name}</td>
                                                <td>{item?.txn_msg}</td>
                                                <td>  {dayjs(item.updatedAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                {/* <td>{item.date}</td> */}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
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
                    </section>
                </div>
            </div>

            {/* modal */}
            <Modal show={show} onHide={handleClose} aria-labelledby="contained-modal-title-vcenter"
                centered>
                <Modal.Header closeButton>
                    <Modal.Title>Penalty Reason</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form >
                        <div className='form-group mb-3'>
                            <label className='form-label'>Enter Penalty Amount</label>
                            <input type='number' className='form-control' onChange={(e) => setPenaltyAmount(e.target.value)} />
                        </div>

                        <div className='form-group'>
                            <label className='form-label'>Enter Penalty Reason</label>
                            <textarea className='form-control' onChange={(e) => setAddReasone(e.target.value)} col-6></textarea>
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" type='submit' onClick={addPenaltyUpdate} >
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default PenaltyComponent
