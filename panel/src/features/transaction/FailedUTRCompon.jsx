import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Swal from 'sweetalert2';


const FailedUTRCompon = ({ socket, size, permissions }) => {
    const id = localStorage.getItem("userId")
    const adminId = localStorage.getItem("userId")

    const [searchInput, setSearchInput] = useState('');
    const [filteredDeposite, setFilterDeposit] = useState([])
    const [depositHistory, setDepositHistory] = useState([])
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(50)
    const [query, setQuery] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    const [show, setShow] = useState(false);

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    //=================SOCKET CALL =============
    useEffect(() => {
        // setIsLoading(true)
        socket.emit("reDepositeHistory", { id, page: currentPage + 1, _limit, _q: searchInput })
    }, [id, page, _limit, query, size, currentPage, searchInput])
    useEffect(() => {
        socket.on("setReDepositHistory", (res) => {
            setDepositHistory(res.data); // Append new data
            setIsLoading(false);
            setTotalPages(res?.totalPages || 1);

        })
    }, [socket])




    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 400);
    }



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
                                        <h2 className="mb-0">Failed UTR History</h2>
                                        <div className='search_main_div'>
                                            <label className="form-label">Search</label>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' onChange={(e) => handleSearchChange(e)} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div class="table-responsive">
                            {isLoading ? (
                                <div className='no_data_found'>
                                    <p>Loading...</p>
                                </div>
                            ) : !depositHistory || depositHistory.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table class="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Id</th>
                                            <th scope="col">Order Id</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Ref Order ID</th>
                                            <th scope="col">Amount</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Date</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {depositHistory && depositHistory.filter(user => user.payment_gatway !== "MANNUAL").map((history, index) => (

                                            <tr key={index}>
                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>{history?._id}</td>
                                                <td> <span className='color_blue'> {history?.order_id ? history?.order_id : "-"}</span></td>
                                                <td>
                                                    {permissions?.userMobile ? (
                                                        <td>{history?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(history?.Phone)}</td>
                                                    )}
                                                </td>

                                                <td style={{ textTransform: "capitalize" }}> <Link to={`/user-details/${history?.User_id}`}> {history?.Name ? history?.Name : '-'}</Link></td>
                                                <td> <span className='color_blue'> {history?.referenceId ? history?.referenceId : "-"}</span></td>
                                                <td>₹ {history?.amount}</td>
                                                <td>
                                                    <span className={`${history?.status === "success" ? 'bg_green' :
                                                        history?.status === "pending" ? 'bg_blue' :
                                                            history?.status === "conflict" || history?.status === "cancelled" || history?.status === "failed" ? 'bg_red' :
                                                                'color_blue'
                                                        }`}>
                                                        {history?.status}
                                                    </span>
                                                </td>

                                                <td style={{ minWidth: "110px" }}>  {dayjs(history?.createdAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                <td className='table_action_btns'> <Link to={`/deposit-invoice/${history?._id}`} className='bg_green'>View</Link>


                                                </td>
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



        </>
    )
}

export default FailedUTRCompon

