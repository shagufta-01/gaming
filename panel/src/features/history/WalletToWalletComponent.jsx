import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import socket from '../../app/socket';
import toast from 'react-hot-toast';
import ReactPaginate from 'react-paginate';
import { useDispatch } from 'react-redux';
import { fetchUserWalletToWalletHistory } from './gameHistoryAPI';

const WalletToWalletComponent = () => {
    const { id } = useParams();
    const dispatch = useDispatch()
    const adminId = localStorage.getItem('userId');
    const [userWalletHistory, setUserWalletHistory] = useState([]);
    const [limit, setLimit] = useState(10);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    //  ======= SOCKET CALL =============


    useEffect(() => {
        dispatch(fetchUserWalletToWalletHistory({ id, limit, page: currentPage + 1 }))
            .then((res) => {
                setUserWalletHistory(res?.payload?.data);
                setTotalPages(res?.payload?.totalPages || 1);
            })
            .catch((error) => {
                console.error("Error fetching user game history:", error);
                setUserWalletHistory([]);
                setTotalPages(1);
            });
    }, [dispatch, id, limit, currentPage]);

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };

    return (
        <section>
            <div className="table-responsive">
                {!userWalletHistory?.length ? (
                    <div className="no_data_found">
                        <p>No data found</p>
                    </div>
                ) : (
                    <>
                        <table className="common_table">
                            <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">ID</th>
                                    <th scope="col">Receiver Number</th>
                                    <th scope="col">Amount</th>
                                    <th scope="col">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userWalletHistory.map((user, index) => {
                                    let winner = user?.Winner?._id === id;
                                    return (
                                        <tr key={index}>
                                            <th scope="row">{currentPage * limit + index + 1}</th>
                                            <td>  {user?._id}</td>
                                            <td> <Link to={`/user-details/${user?.wallet_to?.id}`}> {user?.wallet_to?.Name}</Link></td>
                                            <td>₹ {user?.amount}</td>

                                            <td style={{ minWidth: '80px' }}>
                                                {dayjs(user?.createdAt).format('hh:mm a, MMM DD, YYYY')}
                                            </td>

                                        </tr>
                                    );
                                })}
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
    );
};

export default WalletToWalletComponent;

