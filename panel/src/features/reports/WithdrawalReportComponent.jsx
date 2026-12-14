import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import ReactPaginate from 'react-paginate'

const WithdrawalReportComponent = ({ socket, size }) => {
    const id = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [withdrawReport, setWithdrawReport] = useState([])
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)
    const [filterselectedValue, setFilterSelectedValue] = useState('');
    const [totalAmount, setTotalAmount] = useState('')
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("allWithdrawReportList", { id, page: currentPage + 1, _limit, _q: searchInput, status: filterselectedValue, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    }, [id, page, currentPage, _limit, searchInput, size, filterselectedValue, startDate, endDate])

    useEffect(() => {
        socket.on("setallWithdrawReportList", (res) => {
            if (res?.status == false) {
                toast.error(res?.msg)
            } else {
                setWithdrawReport(res?.data)
                setTotalAmount(res)
                setTotalPages(res?.totalPages || 1);

            }
        })
    }, [socket, size])

    //============= Filtered by date ==============

    // const [startDate, setStartDate] = useState(null);
    // const [endDate, setEndDate] = useState(null);

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };
    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    // useEffect(() => {
    //     const filteredData = withdrawReport?.filter(item => {
    //         const createdAt = dayjs(item.createdAt);
    //         if (startDate && endDate) {
    //             return createdAt?.isAfter(startDate) && createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
    //         } else if (startDate) {
    //             return createdAt?.isAfter(startDate);
    //         } else if (endDate) {
    //             return createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
    //         }
    //         return true;
    //     });

    //     setFilteredData(filteredData);

    // }, [withdrawReport, startDate, endDate])

    // ========= FILTER DATA  INPUT SEARCH================/
    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
    }

    const deduplicateData = (data) => {
        const userGroups = data.reduce((groups, user) => {
            const userId = user._id;
            if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
                groups[userId] = user;
            }
            return groups;
        }, {});

        const uniqueUsers = Object.values(userGroups);
        uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        return uniqueUsers;
    }

    const uniqueUsers = deduplicateData(filteredData);
    useEffect(() => {
        const filteredBonus = withdrawReport?.filter(user =>
            user?.User_id?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
            user?.User_id?.Phone.toString().includes(searchInput.toLowerCase()) ||
            user?.amount.toString().includes(searchInput.toLowerCase()) ||
            (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

        );
        setFilteredData(filteredBonus);
    }, [withdrawReport, searchInput]);

    // Function to export data as PDF
    const exportDataAsPDF = () => {
        const doc = new jsPDF();
        const uniqueExportData = deduplicateData(filteredData);

        // Add table header
        doc.text('Withdrawal Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Phone', 'Withdrawal Type', 'Paytm Number', 'Amount', 'Status', 'Date']],
            body: uniqueExportData.map((item, index) => [
                index + 1,
                item?.User_id?.Name,
                item?.User_id?.Phone,
                item?.Withdraw_type,
                item?.paytm_number ? item.paytm_number : "-",
                `${item?.amount}`,
                item?.status,
                dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
            ]),

        });

        // Save the PDF
        doc.save('Withdrawal_report.pdf');
    };

    const handleFilterSelect = (event) => {
        setFilterSelectedValue(event.target.value);
        setPage(1);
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
                                        <h2 className="mb-0">Withdrawal Report</h2>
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
                                                    <input type="text" className='form-control' placeholder='Search' onChange={(e) => handleSearchChange(e)} />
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
                                        <input type="datetime-local" className='form-control' onChange={handleStartDateChange} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <label className="form-label">End Date</label>
                                    <div className='form-group'>
                                        <input type="datetime-local" className='form-control' onChange={handleEndDateChange} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <button className='overview_all_btn mt-4' onClick={exportDataAsPDF}>Export Data</button>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!withdrawReport?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Name</th>
                                            {/* <th scope="col">Mobile</th> */}
                                            {/* <th scope="col">Withdrawal Type</th> */}
                                            <th scope="col">Paytm Number</th>
                                            <th scope="col">Amonut</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {withdrawReport && withdrawReport?.map((withdrawal, index) => (
                                            <tr key={index}>
                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>{withdrawal?.User_id?.Name}</td>
                                                {/* <td>{withdrawal?.User_id?.Phone}</td> */}
                                                {/* <td>{withdrawal?.Withdraw_type}</td> */}
                                                <td>{withdrawal?.paytm_number ? withdrawal?.paytm_number : '-'}</td>
                                                <td> ₹ {withdrawal?.amount}</td>
                                                <td > <span className={withdrawal?.status === 'failed' ? 'bg_red' : (withdrawal?.status === 'success' ? 'bg_green' : (withdrawal.status === 'pending' ? 'bg_blue' : 'bg_dark_green'))}>{withdrawal?.status}</span>  </td>

                                                <td>{dayjs(withdrawal.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>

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

export default WithdrawalReportComponent



// import React, { useEffect, useState } from 'react'
// import { Link } from 'react-router-dom'
// import toast from 'react-hot-toast';
// import dayjs from 'dayjs';
// import jsPDF from 'jspdf'
// import 'jspdf-autotable';

// const WithdrawalReportComponent = ({ socket, size }) => {
//     const id = localStorage.getItem("userId")
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(150)
//     const [query, setQuery] = useState('')
//     const [withdrawReport, setWithdrawReport] = useState([])
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()
//     const [isLoading, setIsLoading] = useState(false)

//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         socket.emit("allWithdrawReportList", { id, page, _limit, _q: query })
//     }, [id, page, _limit, query, size])

//     useEffect(() => {
//         socket.on("setallWithdrawReportList", (res) => {
//             if (res?.status == false) {
//                 toast.error(res?.msg)
//             } else {
//                 setWithdrawReport(res?.data)
//             }
//         })
//     }, [socket, size])

//     //============= Filtered by date ==============

//     const [startDate, setStartDate] = useState(null);
//     const [endDate, setEndDate] = useState(null);
//     const [filteredData, setFilteredData] = useState([])
//     const [searchInput, setSearchInput] = useState('');
//     const handleStartDateChange = (event) => {
//         setStartDate(event.target.value);
//     };
//     const loadMore = () => {
//         setPage(prevPage => prevPage + 1);
//     };

//     const handleEndDateChange = (event) => {
//         setEndDate(event.target.value);
//     };

//     useEffect(() => {
//         const filteredData = withdrawReport?.filter(item => {
//             const createdAt = dayjs(item.createdAt);
//             if (startDate && endDate) {
//                 return createdAt?.isAfter(startDate) && createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
//             } else if (startDate) {
//                 return createdAt?.isAfter(startDate);
//             } else if (endDate) {
//                 return createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
//             }
//             return true;
//         });

//         setFilteredData(filteredData);

//     }, [withdrawReport, startDate, endDate])

//     // ========= FILTER DATA  INPUT SEARCH================/
//     let timed
//     const handleSearchChange = (e) => {
//         clearTimeout(timed)

//         timed = setTimeout((e) => {
//             let val = e.target.value
//             setSearchInput(e.target.value);
//         }, 400, e);
//     }

//     const deduplicateData = (data) => {
//         const userGroups = data.reduce((groups, user) => {
//             const userId = user._id;
//             if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
//                 groups[userId] = user;
//             }
//             return groups;
//         }, {});

//         const uniqueUsers = Object.values(userGroups);
//         uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

//         return uniqueUsers;
//     }

//     const uniqueUsers = deduplicateData(filteredData);
//     useEffect(() => {
//         const filteredBonus = withdrawReport?.filter(user =>
//             user?.User_id?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
//             user?.User_id?.Phone.toString().includes(searchInput.toLowerCase()) ||
//             user?.amount.toString().includes(searchInput.toLowerCase()) ||
//             (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

//         );
//         setFilteredData(filteredBonus);
//     }, [withdrawReport, searchInput]);

//     // Function to export data as PDF
//     const exportDataAsPDF = () => {
//         const doc = new jsPDF();
//         const uniqueExportData = deduplicateData(filteredData);

//         // Add table header
//         doc.text('Withdrawal Report', 10, 10);
//         doc.autoTable({
//             head: [['#', 'Name', 'Phone', 'Withdrawal Type', 'Paytm Number', 'Amount', 'Status', 'Date']],
//             body: uniqueExportData.map((item, index) => [
//                 index + 1,
//                 item?.User_id?.Name,
//                 item?.User_id?.Phone,
//                 item?.Withdraw_type,
//                 item?.paytm_number ? item.paytm_number : "-",
//                 `${item?.amount}`,
//                 item?.status,
//                 dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
//             ]),

//         });

//         // Save the PDF
//         doc.save('Withdrawal_report.pdf');
//     };

//     return (
//         <>
//             <div className="main_content">
//                 <div className="container-fluid">
//                     <div className="page-header">
//                         <div className="page-block">
//                             <div className="row align-items-center">
//                                 <div className="col-md-12">
//                                     <div className="page-header-title">
//                                         <h2 className="mb-0">Withdrawal Report</h2>
//                                         <div className='search_main_div'>
//                                             <div className='form-group'>
//                                                 <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />

//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                     <section>
//                         <div className='page_filter_box_main'>
//                             <div className='row'>
//                                 <div className='col-lg-4 col-md-6 col-sm-12'>
//                                     <label className="form-label">Start Date</label>
//                                     <div className='form-group'>
//                                         <input type="date" className='form-control' onChange={handleStartDateChange} />
//                                     </div>
//                                 </div>
//                                 <div className='col-lg-4 col-md-6 col-sm-12'>
//                                     <label className="form-label">End Date</label>
//                                     <div className='form-group'>
//                                         <input type="date" className='form-control' onChange={handleEndDateChange} />
//                                     </div>
//                                 </div>
//                                 <div className='col-lg-4 col-md-6 col-sm-12'>
//                                     <button className='overview_all_btn mt-4' onClick={exportDataAsPDF}>Export Data</button>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="table-responsive">
//                             {!filteredData?.length ? (
//                                 <div className='no_data_found'>
//                                     <p>No data found</p>
//                                 </div>
//                             ) : (
//                                 <table className="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             <th scope="col">Name</th>
//                                             <th scope="col">Mobile</th>
//                                             <th scope="col">Withdrawal Type</th>
//                                             <th scope="col">Paytm Number</th>
//                                             <th scope="col">Amonut</th>
//                                             <th scope="col">Status</th>
//                                             <th scope="col">Date</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {uniqueUsers && uniqueUsers?.map((withdrawal, index) => (
//                                             <tr key={index}>
//                                                 <th scope="row">{index + 1}</th>
//                                                 <td><Link to={`/user-details/${withdrawal?.User_id?._id}`}>{withdrawal?.User_id?.Name}</Link></td>
//                                                 <td>{withdrawal?.User_id?.Phone}</td>
//                                                 <td>{withdrawal?.Withdraw_type}</td>
//                                                 <td>{withdrawal?.paytm_number ? withdrawal?.paytm_number : '-'}</td>
//                                                 <td> ₹ {withdrawal?.amount}</td>
//                                                 <td > <span className={withdrawal?.status === 'FAILED' ? 'bg_red' : (withdrawal?.status === 'paid' ? 'bg_green' : (withdrawal.status === 'Pending' ? 'bg_blue' : 'bg_green'))}>{withdrawal?.status}</span>  </td>

//                                                 <td>{dayjs(withdrawal.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>

//                                             </tr>
//                                         ))}
//                                     </tbody>
//                                 </table>
//                             )}

//                         </div>
//                         {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
//                             <div className="text-center">
//                                 <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
//                             </div>
//                         )}
//                     </section>
//                 </div>
//             </div>
//         </>
//     )
// }

// export default WithdrawalReportComponent
