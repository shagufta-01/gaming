import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { getWithdrawaChargesReport } from './reportAPI'
import ReactPaginate from 'react-paginate'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'

const WithdrawChargesReport = () => {
    const id = localStorage.getItem("userId")
    const dispatch = useDispatch()
    const [limit, setLimit] = useState(100);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [searchInput, setSearchInput] = useState('');
    const [withdrawalCharges, setWithdrawalCharges] = useState([])
    const [totalAmount, setTotalAmount] = useState('')
    const [filterselectedValue, setFilterSelectedValue] = useState('');

    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);



    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
    useEffect(() => {
        dispatch(getWithdrawaChargesReport({ id, limit, page: currentPage + 1, status: filterselectedValue, _q: searchInput, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })).then((res) => {
            setWithdrawalCharges(res?.payload?.data)
            setTotalPages(res?.payload?.totalPages || 1);
            setTotalAmount(res?.payload)
        })
    }, [dispatch, id, limit, currentPage, filterselectedValue, searchInput, startDate, endDate])

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
    }

    const handleFilterSelect = (event) => {
        setFilterSelectedValue(event.target.value);
        setPage(1);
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
                                        <h2 className="mb-0">Withdrawal Charges Report</h2>
                                        <div className='report_flex_div'>
                                            <div style={{ marginRight: "10px" }}>
                                                <select className="form-select" value={filterselectedValue} onChange={handleFilterSelect}>
                                                    <option value="" selected>Select menu</option>
                                                    <option value="pending">Pending</option>
                                                    <option value="success">Success</option>
                                                    <option value="failed">Failed</option>
                                                </select>
                                            </div>
                                            <div className='search_main_div'>
                                                <div className='form-group'>
                                                    <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />

                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='total_amount_div'>
                                        <h4>  Total is : ₹ {totalAmount?.totalAmount}</h4>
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
                                        <input type="datetime-local" className='form-control' onChange={e => setStartDate(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <label className="form-label">End Date</label>
                                    <div className='form-group'>
                                        <input type="datetime-local" className='form-control' onChange={e => setEndDate(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    {/* <button className='overview_all_btn mt-4' onClick={exportDataAsPDF}>Export Data</button> */}
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!withdrawalCharges?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Name</th>
                                                <th scope="col">Mobile</th>
                                                <th scope="col">Withdrawal Charge</th>
                                                <th scope="col">Closing Balance</th>
                                                <th scope="col">Amonut</th>
                                                <th scope="col">Status</th>

                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {withdrawalCharges && withdrawalCharges?.map((withdrawalCharges, index) => (
                                                <tr key={index}>
                                                    <th scope="row">{currentPage * limit + index + 1}</th>
                                                    <td><Link to={`/user-details/${withdrawalCharges?.User_id}`}>{withdrawalCharges?.Name}</Link></td>
                                                    <td>{withdrawalCharges?.Phone}</td>
                                                    <td>{withdrawalCharges?.withdrawCharges ? withdrawalCharges?.withdrawCharges : "-"}</td>
                                                    <td>{withdrawalCharges?.closing_balance ? withdrawalCharges?.closing_balance : '-'}</td>
                                                    <td> ₹ {withdrawalCharges?.amount}</td>
                                                    <td> <span className={withdrawalCharges.status === 'failed' ? 'bg_red' : (withdrawalCharges.status === 'paid' ? 'bg_green' : (withdrawalCharges.status === 'pending' ? 'bg_blue' : 'bg_green'))}>{withdrawalCharges?.status}</span>  </td>

                                                    <td>{dayjs(withdrawalCharges.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>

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
                </div>
            </div>
        </>
    )
}

export default WithdrawChargesReport