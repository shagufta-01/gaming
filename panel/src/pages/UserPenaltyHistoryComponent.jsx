import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';

const UserPenaltyHistoryComponent = ({ socket, size, permissions }) => {
    const { id } = useParams()
    const adminId = localStorage.getItem("userId")
    const [userBonus, setUserBonus] = useState([])
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(50)
    const [query, setQuery] = useState('')
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);


    useEffect(() => {
        socket.emit("userPenaltyHistory", { id, adminId, currentPage, query, _limit })
    }, [id, adminId, currentPage, query, _limit])


    useEffect(() => {
        socket.on("setuserPenaltyHistory", (res) => {
            setUserBonus(res?.data)
            setTotalPages(res?.totalPages || 1)
        })
    }, [socket])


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
        <section>
            <div className="table-responsive">
                {!userBonus?.length ? (
                    <div className="no_data_found">
                        <p>No data found</p>
                    </div>
                ) : (
                    <>
                        <table className="common_table">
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
                                {userBonus.map((user, index) => {
                                    let winner = user?.Winner?._id === id;
                                    return (
                                        <tr key={index}>
                                            <th scope="row">{currentPage * _limit + index + 1}</th>
                                            <td>{user?.User_id?._id}</td>
                                            <td>{user.User_id?.Name}</td>
                                            <td>   {permissions?.userMobile ? (
                                                <td>{user?.User_id?.Phone}</td>
                                            ) : (
                                                <td>{maskPhoneNumber(user?.User_id?.Phone)}</td>
                                            )}</td>
                                            <td>₹ {user.closing_balance}</td>
                                            <td className='text-success'>₹ {user.amount}</td>
                                            <td>{user.action_by?.Name}</td>
                                            <td>{user?.txn_msg}</td>
                                            <td>{dayjs(user.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>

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
    )
}

export default UserPenaltyHistoryComponent
