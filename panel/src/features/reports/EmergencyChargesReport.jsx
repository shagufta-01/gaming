import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { getEmegencyChargesReport } from './reportAPI'
import ReactPaginate from 'react-paginate'
import dayjs from 'dayjs'
import { Link } from 'react-router-dom'

const EmergencyChargesReport = () => {
    const id = localStorage.getItem("userId")
    const dispatch = useDispatch()
    const [limit, setLimit] = useState(100);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [page, setPage] = useState(1)
    const [totalAmount, setTotalAmount] = useState('')
    const [filterselectedValue, setFilterSelectedValue] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [emergencyCharges, setEmergencyCharges] = useState([])
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);



    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    useEffect(() => {
        dispatch(getEmegencyChargesReport({ id, limit, page: currentPage + 1, status: filterselectedValue, _q: searchInput, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })).then((res) => {
            setEmergencyCharges(res?.payload?.data)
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
                                        <h2 className="mb-0">Emergency Charges Report</h2>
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
                            {!emergencyCharges?.length ? (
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
                                                <th scope="col">Emergency Charge</th>
                                                <th scope="col">Closing Balance</th>
                                                <th scope="col">Amonut</th>
                                                <th scope='col'>Status</th>

                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {emergencyCharges && emergencyCharges?.map((emergencyCharge, index) => (
                                                <tr key={index}>
                                                    <th scope="row">{currentPage * limit + index + 1}</th>
                                                    <td><Link to={`/user-details/${emergencyCharge?.User_id}`}>{emergencyCharge?.Name}</Link></td>
                                                    <td>{emergencyCharge?.Phone}</td>
                                                    <td>{emergencyCharge?.emergencyCharges ? emergencyCharge?.emergencyCharges : '-'}</td>
                                                    <td>{emergencyCharge?.closing_balance ? emergencyCharge?.closing_balance : '-'}</td>
                                                    <td> ₹ {emergencyCharge?.amount}</td>
                                                    <td> <span className={emergencyCharge.status === 'failed' ? 'bg_red' : (emergencyCharge.status === 'paid' ? 'bg_green' : (emergencyCharge.status === 'pending' ? 'bg_blue' : 'bg_green'))}>{emergencyCharge?.status}</span>  </td>

                                                    <td>{dayjs(emergencyCharge.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>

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

export default EmergencyChargesReport