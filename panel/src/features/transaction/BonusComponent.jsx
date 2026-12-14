import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import socket from '../../app/socket';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';
const BonusComponent = ({ socket, size, permissions }) => {
    const { id } = useParams()
    const adminId = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(20)
    const [query, setQuery] = useState('')
    const [userBonusDetail, setBonusDetail] = useState([])

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    // ====== ADD BONUS socket ===========
    const [show, setShow] = useState(false);
    const [bonusAmount, setBonusAmount] = useState()
    const [addReasone, setAddReasone] = useState('')

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);


    const addBonusUpdate = (e) => {
        e.preventDefault();
        if (bonusAmount === 0 || bonusAmount === "" || addReasone.trim() === "") {
            Swal.fire({
                title: "Please fill in all required fields",
                icon: "error"
            });
        } else {
            socket.emit('addBonusByAdmin', { reason: addReasone, bonus: bonusAmount, id, adminId });

            const handleAddBonusResponse = (res) => {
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
                    socket.emit("userBonusHistory", { id, adminId, page, query });
                }
            };
            socket.on('setaddBonusByAdmin', handleAddBonusResponse);

            return () => {
                socket.off("setaddBonusByAdmin", handleAddBonusResponse);
            };
        }
    };



    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("userBonusHistory", { id, adminId, page: currentPage + 1, _limit, query })
    }, [id, adminId, currentPage, _limit, query])


    useEffect(() => {
        socket.on("setuserBonusHistory", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                }
                setBonusDetail(res?.data);
                setTotalPages(res?.totalPages || 1);
            } catch (error) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }
        });
        return () => {
            socket.off("setuserBonusHistory");
        };
    }, [socket]);
    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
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
                                        <h2 className="mb-0"> Bonus Details</h2>

                                        <button className='bg_green ' onClick={handleShow}> Add Bonus</button>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>


                        <div class="table-responsive">
                            {!userBonusDetail?.length ? (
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
                                            <th scope="col">Bonus Amount</th>
                                            <th scope="col">Action By</th>
                                            <th scope="col">Reason</th>
                                            <th scope="col">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {userBonusDetail && userBonusDetail?.length && userBonusDetail?.map((item, index) => (
                                            <tr key={index}>
                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>{item?.User_id?._id}</td>
                                                <td>{item.User_id?.Name}</td>
                                                <td>   {permissions?.userMobile ? (
                                                    <td>{item?.User_id?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
                                                )}</td>
                                                <td>₹ {item.closing_balance}</td>
                                                <td className='text-success'>₹ {item.amount}</td>
                                                <td>{item.action_by?.Name}</td>
                                                <td>{item?.txn_msg}</td>
                                                <td>{dayjs(item.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>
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
                    <Modal.Title>Add Bonus</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form >
                        <div className='form-group mb-3'>
                            <label className='form-label'>Enter Bonus Amount</label>
                            <input type='number' className='form-control' onChange={(e) => setBonusAmount(e.target.value)} />
                        </div>

                        <div className='form-group'>
                            <label className='form-label'>Enter Bonus Reason</label>
                            <textarea className='form-control' required onChange={(e) => setAddReasone(e.target.value)} col-6></textarea>
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" type='submit' onClick={addBonusUpdate} >
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}

export default BonusComponent
