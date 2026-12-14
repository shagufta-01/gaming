import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchUserDepositHistory } from './gameHistoryAPI';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import toast from "react-hot-toast"
import socket from '../../app/socket';
import ReactPaginate from 'react-paginate';


const DepositHistoryComponent = () => {
    const dispatch = useDispatch()

    const { id } = useParams()
    const adminId = localStorage.getItem("userId")
    const [limit, setLimit] = useState(10)
    const [userDepositeHistory, setUserDepositHistory] = useState([])

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    //  ======= SOCKET CALL =============

    // useEffect(() => {
    //     socket.emit("userDepositeHistory", { id, adminId, page: currentPage + 1, limit })
    // }, [id, adminId, currentPage, limit])


    // useEffect(() => {
    //     socket.on("setuserDepositeHistory", (res) => {
    //         try {
    //             if (res?.status === false) {
    //                 toast.error(error.msg);
    //             }
    //             setUserDepositHistory(res?.data);
    //             setTotalPages(res?.totalPages || 1);

    //         } catch (error) {
    //             toast.error(error.msg);
    //         }
    //     });
    //     return () => {
    //         socket.off("setuserDepositeHistory");
    //     };
    // }, [socket]);


    useEffect(() => {
        dispatch(fetchUserDepositHistory({ id, limit, page: currentPage + 1 })).then((res) => {
            setUserDepositHistory(res?.payload?.data);
            setTotalPages(res?.payload?.totalPages || 1);
        })
            .catch((error) => {
                console.error("Error fetching user game history:", error);
                setUserDepositHistory([]);
                setTotalPages(1);
            });
    }, [dispatch, id, limit, currentPage])


    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };


    return (
        <>
            <section>
                <div className="table-responsive">
                    {!userDepositeHistory?.length ? (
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
                                        <th scope="col">Amount</th>
                                        <th scope="col">GST TAX</th>
                                        <th scope="col">Closing Balance</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Payment Gateway</th>
                                        <th scope="col">Created at</th>
                                        <th scope="col">Updated at</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {userDepositeHistory && userDepositeHistory?.map((data, index) => (
                                        <tr>
                                            <th scope="row">{currentPage * limit + index + 1}</th>
                                            <td>{data?._id}</td>
                                            <td>₹ {data?.amount}</td>
                                            <td> {data?.gstAmount ? `₹ ${data?.gstAmount}` : "-"}</td>
                                            <td>₹ {data?.closing_balance}</td>
                                            <td>
                                                <span className={`${data?.status === "pending" ? 'bg_blue' :
                                                    data?.status === "paid" ? 'bg_green' :
                                                        data?.status === "failed" || data?.status === "cancelled" ? 'bg_red' :
                                                            'bg_green'
                                                    }`}>
                                                    {data?.status}
                                                </span>
                                            </td>
                                            <td>{data?.payment_gatway}</td>
                                            <td style={{ minWidth: "80px" }}>  {dayjs(data?.createdAt).format(
                                                'hh:mm a, MMM DD, YYYY'
                                            )}</td>
                                            <td style={{ minWidth: "80px" }}>  {dayjs(data?.updatedAt).format(
                                                'hh:mm a, MMM DD, YYYY'
                                            )}</td>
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
        </>
    )
}

export default DepositHistoryComponent
