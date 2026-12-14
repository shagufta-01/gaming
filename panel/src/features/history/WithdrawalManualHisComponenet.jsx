import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link, useParams } from 'react-router-dom';
import { img_base_url } from '../../utils/commonApiService';
import dayjs from 'dayjs';
import { fetchManualWithdrawHistory } from './gameHistoryAPI';
import { useDispatch } from 'react-redux';
import ReactPaginate from 'react-paginate';

const WithdrawalManualHisComponenet = ({ socket, size, permissions }) => {
    const [show, setShow] = useState(false);
    const dispatch = useDispatch()
    const [limit, setLimit] = useState(100)
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);


    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);
    const [userWithdrawalManualHistory, setUserWithdrawalManualHistory] = useState([])

    const { id } = useParams()
    const adminId = localStorage.getItem("userId")

    // ==========Image modal==========
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };


    //  ======= SOCKET CALL =============

    // useEffect(() => {
    //     socket.emit("withdrawMannualHistoryUser", { adminId, userId: id })
    // }, [id, adminId])


    // useEffect(() => {
    //     socket.on("setWithdrawMannualHistoryUser", (res) => {
    //         try {
    //             if (res?.status === false) {
    //                 toast.error(error.msg);
    //             }
    //             setUserWithdrawalManualHistory(res?.data);
    //         } catch (error) {
    //             toast.error(error.msg);
    //         }
    //     });
    //     return () => {
    //         socket.off("setWithdrawMannualHistoryUser");
    //     };
    // }, [socket]);

    useEffect(() => {
        dispatch(fetchManualWithdrawHistory({ id, limit, page: currentPage + 1 })).then((res) => {
            setUserWithdrawalManualHistory(res?.payload?.data);
            setTotalPages(res?.payload?.totalPages || 1);
        })
            .catch((error) => {
                console.error("Error fetching user game history:", error);
                setUserWithdrawalManualHistory([]);
                setTotalPages(1);
            });
    }, [dispatch, id, limit, currentPage])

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

            <section>
                <div class="table-responsive">
                    {!userWithdrawalManualHistory?.length ? (
                        <div className='no_data_found'>
                            <p>No data found</p>
                        </div>
                    ) : (
                        <>
                        <table className="common_table">
                            <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">Id</th>
                                    <th scope="col">Mobile</th>
                                    <th scope="col">User Name</th>

                                    <th scope="col">Amount</th>
                                    <th scope="col">closing Balance</th>
                                    <th scope="col">UPI ID</th>
                                    <th scope="col">Type</th>

                                    <th scope="col">Status</th>
                                    <th scope="col">Action By</th>
                                    <th scope="col">Request Time</th>
                                    <th scope="col">Approved Time</th>
                                    {/* <th scope="col">Action</th> */}
                                </tr>
                            </thead>
                            <tbody>
                                {userWithdrawalManualHistory && userWithdrawalManualHistory?.map((data, index) => (
                                    <tr>
                                        <td>{currentPage * limit + index + 1}</td>
                                        <td>{data?.id}</td>
{console.log(data)}
                                        <td>   {permissions?.userMobile ? (
                                            <td>{data?.User_id?.Phone}</td>
                                        ) : (
                                            <td>{maskPhoneNumber(data?.User_id?.Phone)}</td>
                                        )}
                                        </td>

                                        <td> <Link to={`/user-details/${data?.User_id?._id}`}> {data?.User_id?.Name}</Link></td>

                                        <td>₹ {data?.amount}</td>
                                        <td>₹ {data?.closing_balance}</td>
                                        <td>{data?.User_id?.upi_id ? data?.User_id?.upi_id : "-"}</td>
                                        <td>{data?.payment_gatway ? data?.payment_gatway : "-"}</td>

                                        <td> <span className={data?.status === "success" ? "bg_blue" : "bg_red"}>{data?.status}</span></td>
                                        <td>{data?.action_by?.Name} ({data?.action_by?.user_type}) </td>
                                        <td> {dayjs(data?.createdAt).format(
                                            'hh:mm a, MMM DD, YYYY'
                                        )}</td>
                                        <td> {dayjs(data?.updatedAt).format(
                                            'hh:mm a, MMM DD, YYYY'
                                        )}</td>
                                        {/* <td> <Link to={`/deposit-invoice/${data?.User_id?._id}`} className='bg_green'>View</Link> </td> */}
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
                        </>
                    )}


                </div>
            </section>



            {/* large image modal */}
            {isModalOpen && (
                <div className="modal" style={{ display: "block" }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button type="button" className="btn-close" onClick={closeModal}></button>
                            </div>
                            <div className="modal-body">
                                <img src={enlargedImageUrl} alt="Payment Image" className='img-fluid' />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default WithdrawalManualHisComponenet