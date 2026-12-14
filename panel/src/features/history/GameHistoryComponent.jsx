import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import socket from '../../app/socket';
import toast from 'react-hot-toast';
import ReactPaginate from 'react-paginate';
import { useDispatch } from 'react-redux';
import { fetchUserGameHistory } from './gameHistoryAPI';

const GameHistoryComponent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch()
    const adminId = localStorage.getItem('userId');
    const [userGameHistory, setUserGameHistory] = useState([]);
    const [limit, setLimit] = useState(10);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    //  ======= SOCKET CALL =============


    useEffect(() => {
        dispatch(fetchUserGameHistory({id, limit,  page: currentPage + 1}))
            .then((res) => {
                setUserGameHistory(res?.payload?.data);
                setTotalPages(res?.payload?.totalPages || 1);
            })
            .catch((error) => {
                console.error("Error fetching user game history:", error);
                setUserGameHistory([]);
                setTotalPages(1);
            });
    }, [dispatch, id, limit, currentPage]);

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };
   

    const handleUserClick = (userId) => {
        navigate(`/user-details/${userId}`);
    };

    return (
        <section>
            <div className="table-responsive">
                {!userGameHistory?.length ? (
                    <div className="no_data_found">
                        <p>No data found</p>
                    </div>
                ) : (
                    <>
                        <table className="common_table">
                            <thead>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">Game Creator</th>
                                    <th scope="col">Game Acceptor</th>
                                    <th scope="col">Amount</th>
                                    <th scope="col">Win/Lose Amount</th>
                                    <th scope="col">Closing Balance</th>
                                    <th scope="col">Game Status</th>
                                    <th scope="col">Game Type</th>
                                    <th scope="col">Winner</th>
                                    <th scope="col">Date</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userGameHistory.map((user, index) => {
                                    let winner = user?.Winner?._id === id;
                                    return (
                                        <tr key={index}>
                                            <th scope="row">{currentPage * limit + index + 1}</th>
                                            <td> <Link to={`/user-details/${user?.Created_by?._id}`}> {user?.Created_by?.Name}</Link></td>
                                            <td> <Link to={`/user-details/${user?.Accepetd_By?._id}`}> {user?.Accepetd_By?.Name}</Link></td>
                                            <td>₹ {user?.Game_Ammount}</td>
                                            <td>
                                                {winner ? user.Status === 'conflict' ? `${user?.winnAmount}` : `+${user?.winnAmount}` : user?.Status === 'cancelled' ? '-' : user?.Status === 'conflict' ? user?.Game_Ammount : `-${user?.Game_Ammount}`}
                                            </td>
                                            <td>
                                                {user?.Status !== 'cancelled' && (winner ? user.Winner_closingbalance : user.Loser_closingbalance)}
                                                {user?.Status === 'cancelled' &&
                                                    (user?.Created_by?._id === id ? user?.creatorClosingBalance : user?.acceptorClosingBalance)}
                                            </td>
                                            <td>
                                                <span
                                                    className={
                                                        user.Status === 'cancelled'
                                                            ? 'bg_red'
                                                            : user?.Status === 'completed'
                                                                ? 'bg_blue'
                                                                : user?.Status === 'new'
                                                                    ? 'bg_blue'
                                                                    : user.Status === 'running'
                                                                        ? 'bg_dark_green'
                                                                        : 'bg_blue'
                                                    }
                                                >
                                                    {user?.Status}
                                                </span>
                                            </td>
                                            <td>{user?.Game_type}</td>
                                            <td>{user?.Winner?.Name ? user?.Winner?.Name : '-'}</td>
                                            <td style={{ minWidth: '80px' }}>
                                                {dayjs(user?.createdAt).format('hh:mm a, MMM DD, YYYY')}
                                            </td>
                                            <td>
                                                <Link to={`/game-details/${user?._id}`} className="bg_dark_green">
                                                    View
                                                </Link>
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

export default GameHistoryComponent;

