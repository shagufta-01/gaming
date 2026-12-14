import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { fetchUserWithdrawHistory } from './gameHistoryAPI';
import socket from '../../app/socket';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';

const WithdrawalHistoryComponent = () => {
    const dispatch = useDispatch()

    const { id } = useParams()

    const adminId = localStorage.getItem("userId")
    const [limit, setLimit] = useState(100)
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [userWithdrawalHistory, setUserWithdrawHistory] = useState([])

    //  ======= SOCKET CALL =============

    // useEffect(() => {
    //     socket.emit("userWithdrawlHistory", { id, adminId })
    // }, [id, adminId])


    // useEffect(() => {
    //     socket.on("setuserWithdrawlHistory", (res) => {
    //         try {
    //             if (res?.status === false) {
    //                 toast.error(error.msg);
    //             }
    //             setUserWithdrawHistory(res?.data);
    //         } catch (error) {
    //             toast.error(error.msg);
    //         }
    //     });
    //     return () => {
    //         socket.off("setuserWithdrawlHistory");
    //     };
    // }, [socket]);

    useEffect(()=>{
        dispatch(fetchUserWithdrawHistory({id, limit,  page: currentPage + 1})) .then((res) => {
            setUserWithdrawHistory(res?.payload?.data);
            setTotalPages(res?.payload?.totalPages || 1);
        })
        .catch((error) => {
            console.error("Error fetching user game history:", error);
            setUserDepositHistory([]);
            setTotalPages(1);
        });
    },[])

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };

    return (
        <>
            <section>
                <div className="table-responsive">
                    {!userWithdrawalHistory?.length ? (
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
                                    <th scope="col">Type</th>
                                    <th scope="col">Amount</th>
                                    <th scope="col">Closing Balance</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Action by</th>
                                    <th scope="col">Created at</th>
                                    <th scope="col">Updated at</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userWithdrawalHistory && userWithdrawalHistory.map((data, index) => (
                                    <tr>
                                        <th scope="row">{currentPage * limit + index + 1}</th>
                                        <td>{data?._id}</td>
                                        <td>{data?.Withdraw_type}</td>
                                        <td>₹ {data?.amount}</td>
                                        <td>₹ {data?.closing_balance}</td>
                                        <td>
                                            <span className={`${data?.status === "success" ? 'bg_green' :
                                                data?.status === "pending" ? 'bg_blue' :
                                                    data?.status === "conflict" || data?.status === "cancelled" || data?.status === "failed" ? 'bg_red' :
                                                        'color_blue'
                                                }`}>
                                                {data?.status}
                                            </span>
                                        </td>
                                        <td>{data?.action_by?.Name} - ({data?.action_by?.user_type}) </td>
                                        <td style={{ minWidth: "110px" }}>  {dayjs(data?.createdAt).format(
                                            'hh:mm a, MMM DD, YYYY'
                                        )}</td>
                                        <td style={{ minWidth: "110px" }}>  {dayjs(data?.updatedAt).format(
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

export default WithdrawalHistoryComponent
