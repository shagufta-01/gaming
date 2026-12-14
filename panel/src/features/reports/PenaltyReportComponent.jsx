import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom'
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { agentAdminListApi } from '../transaction/transactionAPI';

const PenaltyReportComponent = ({ socket, size, permissions }) => {
    const dispatch = useDispatch()
    const id = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(1000)
    const [query, setQuery] = useState('')
    const [penaltyReport, setPenaltyReport] = useState([])
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)
    const [totalAmount, setTotalAmount] = useState('')

    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);


    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedAgent, setSelectedAgent] = useState("");

    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const [agent, setAgent] = useState();
    
    
        useEffect(() => {
            dispatch(agentAdminListApi()).then((res) => {
                setAgent(res.payload?.data);
            });
        }, []);
    //  ======= SOCKET CALL =============

    // useEffect(() => {
    //     socket.emit("allPenaltyReoprtList", { id, page: currentPage + 1, _limit, _q: searchInput, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    // }, [id, page, currentPage, _limit, searchInput, size, startDate, endDate])

    useEffect(() => {
            socket.emit("allPenaltyReoprtList", {
                id,
                page: currentPage + 1,
                _limit,
                agentId: selectedAgent,
                FROM_DATE: formattedStartDate,
                TO_DATE: formattedEndDate
            })
        }, [id, page, currentPage, _limit, searchInput, size, startDate, endDate,selectedAgent])

    useEffect(() => {
        socket.on("setallPenaltyReoprtList", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);

                }
                setTotalAmount(res)
                setTotalEntries(res?.totalEntries)
                setPenaltyReport(res.data);
                setIsLoading(false);
                setTotalPages(res?.totalPages || 1);

            } catch (error) {
                toast.error(error.msg);
            }
        });

        return () => {
            socket.off("setallPenaltyReoprtList");
        };
    }, [socket, size]);


    //============= Filtered by date ==============


    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };

    useEffect(() => {
        const filteredData = penaltyReport?.filter(item => {
            const createdAt = dayjs(item.createdAt);
            if (startDate && endDate) {
                return createdAt?.isAfter(startDate) && createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
            } else if (startDate) {
                return createdAt?.isAfter(startDate);
            } else if (endDate) {
                return createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
            }
            return true;
        });

        setFilteredData(filteredData);

    }, [penaltyReport, startDate, endDate])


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
        const filteredBonus = penaltyReport?.filter(user =>
            user?.User_id?.Name.toLowerCase().includes(searchInput.toLowerCase()) ||
            user?.User_id?.Phone.toString().includes(searchInput.toLowerCase()) ||
            user?.amount.toString().includes(searchInput.toLowerCase()) ||
            (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

        );
        setFilteredData(filteredBonus);
    }, [penaltyReport, searchInput]);

    // Function to export data as PDF
    const exportDataAsPDF = () => {
        const doc = new jsPDF();
        const uniqueExportData = deduplicateData(filteredData);

        // Add table header
        doc.text('Penalty Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Phone', 'Amount', 'Reasone', "Penlty by", 'Date']],
            body: uniqueExportData.map((item, index) => [
                index + 1,
                item?.User_id?.Name,
                item?.User_id?.Phone,
                `${item?.amount}`,
                item.txn_msg,
                item?.action_by?.Name,
                dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
            ]),

        });

        // Save the PDF
        doc.save('Penalty_report.pdf');
    };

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
const handleAgentChange = (e) => {
        setSelectedAgent(e.target.value);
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
                                        <h2 className="mb-0">Penalty Report</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                               <select
                                                    className="form-control"
                                                    value={selectedAgent}
                                                    onChange={handleAgentChange}
                                                >
                                                    <option value="">All Agents</option>
                                                    {agent?.map((item) => (
                                                        <option key={item._id} value={item._id}>
                                                            {item.Name}
                                                        </option>
                                                    ))}
                                                </select>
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
                                    <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!penaltyReport || penaltyReport.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No penaltyReport found</p>
                                </div>
                            ) : (
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Name</th>
                                                <th scope="col">Mobile</th>
                                                <th scope="col">Amonut</th>
                                                <th scope="col">Reason</th>
                                                <th scope="col">Penalty By</th>
                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {penaltyReport && penaltyReport?.length && penaltyReport?.map((item, index) => (
                                                <tr key={item._id}>
                                                    <td>{currentPage * _limit + index + 1}</td>
                                                    <td><Link to={`/penalty-detail/${item?.User_id?._id}`} >{item.User_id?.Name}</Link></td>

                                                    <td>   {permissions?.userMobile ? (
                                                        <td>{item?.User_id?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
                                                    )}</td>
                                                    <td className='text-danger'>₹ {item?.amount}</td>
                                                    <td>{item.txn_msg}</td>
                                                    <td>Penalty by {item?.action_by?.user_type} ({item.action_by?.Name})</td>
                                                    <td>{dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>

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
                        {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
                            <div className="text-center">
                                <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    )
}

export default PenaltyReportComponent


// import React, { useEffect, useState } from 'react'
// import { useDispatch, useSelector } from 'react-redux';
// import { Link } from 'react-router-dom'
// import jsPDF from 'jspdf'
// import 'jspdf-autotable';
// import toast from 'react-hot-toast';
// import dayjs from 'dayjs';

// const PenaltyReportComponent = ({ socket, size, permissions }) => {
//     const id = localStorage.getItem("userId")
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(50)
//     const [query, setQuery] = useState('')
//     const [penaltyReport, setPenaltyReport] = useState([])
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()
//     const [isLoading, setIsLoading] = useState(false)
//     const [totalAmount, setTotalAmount] = useState('')

//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         socket.emit("allPenaltyReoprtList", { id, page, _limit, _q: query })
//     }, [id, page, _limit, query, size])

//     useEffect(() => {
//         socket.on("setallPenaltyReoprtList", (res) => {
//             try {
//                 if (res?.status === false) {
//                     toast.error(error.msg);

//                 }
//                 setFilteredData((prevData) => [...prevData, ...res.data]);
//                 setTotalAmount(res)
//                 setTotalEntries(res?.totalEntries)
//                 setPenaltyReport((prevData) => [...prevData, ...res.data]);
//                 setIsLoading(false);
//                 setHasMore(res.data.length === _limit);
//             } catch (error) {
//                 toast.error(error.msg);
//             }
//         });

//         return () => {
//             socket.off("setallPenaltyReoprtList");
//         };
//     }, [socket, size]);


//     //============= Filtered by date ==============

//     const [startDate, setStartDate] = useState(null);
//     const [endDate, setEndDate] = useState(null);
//     const [filteredData, setFilteredData] = useState([])
//     const [searchInput, setSearchInput] = useState('');
//     const handleStartDateChange = (event) => {
//         setStartDate(event.target.value);
//     };

//     const handleEndDateChange = (event) => {
//         setEndDate(event.target.value);
//     };

//     const loadMore = () => {
//         setPage(prevPage => prevPage + 1);
//     };

//     useEffect(() => {
//         const filteredData = penaltyReport?.filter(item => {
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

//     }, [penaltyReport, startDate, endDate])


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
//         const filteredBonus = penaltyReport?.filter(user =>
//             user?.User_id?.Name.toLowerCase().includes(searchInput.toLowerCase()) ||
//             user?.User_id?.Phone.toString().includes(searchInput.toLowerCase()) ||
//             user?.amount.toString().includes(searchInput.toLowerCase()) ||
//             (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

//         );
//         setFilteredData(filteredBonus);
//     }, [penaltyReport, searchInput]);

//     // Function to export data as PDF
//     const exportDataAsPDF = () => {
//         const doc = new jsPDF();
//         const uniqueExportData = deduplicateData(filteredData);

//         // Add table header
//         doc.text('Penalty Report', 10, 10);
//         doc.autoTable({
//             head: [['#', 'Name', 'Phone', 'Amount', 'Reasone', "Penlty by", 'Date']],
//             body: uniqueExportData.map((item, index) => [
//                 index + 1,
//                 item?.User_id?.Name,
//                 item?.User_id?.Phone,
//                 `${item?.amount}`,
//                 item.txn_msg,
//                 item?.action_by?.Name,
//                 dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
//             ]),

//         });

//         // Save the PDF
//         doc.save('Penalty_report.pdf');
//     };

//     const maskPhoneNumber = (phone) => {
//         phone = String(phone);
//         if (!phone || phone.length < 2) {
//             return phone;
//         }
//         const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
//         return replaced;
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
//                                         <h2 className="mb-0">Penalty Report</h2>
//                                         <div className='search_main_div'>
//                                             <div className='form-group'>
//                                                 <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                     <div className='total_amount_div'>
//                                         <h4>  Total is : ₹ {totalAmount?.totalAmount}</h4>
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
//                                         <input type="datetime-local" className='form-control' onChange={handleStartDateChange} />
//                                     </div>
//                                 </div>
//                                 <div className='col-lg-4 col-md-6 col-sm-12'>
//                                     <label className="form-label">End Date</label>
//                                     <div className='form-group'>
//                                         <input type="datetime-local" className='form-control' onChange={handleEndDateChange} />
//                                     </div>
//                                 </div>
//                                 <div className='col-lg-4 col-md-6 col-sm-12'>
//                                     <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="table-responsive">
//                             {!filteredData || filteredData.length === 0 ? (
//                                 <div className='no_data_found'>
//                                     <p>No penaltyReport found</p>
//                                 </div>
//                             ) : (
//                                 <table className="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             <th scope="col">Name</th>
//                                             <th scope="col">Mobile</th>
//                                             <th scope="col">Amonut</th>
//                                             <th scope="col">Reason</th>
//                                             <th scope="col">Penalty By</th>
//                                             <th scope="col">Date</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {uniqueUsers && uniqueUsers?.length && uniqueUsers?.map((item, index) => (
//                                             <tr key={item._id}>
//                                                 <td>{index + 1}</td>
//                                                 <td><Link to={`/penalty-detail/${item?.User_id?._id}`} >{item.User_id?.Name}</Link></td>

//                                                 <td>   {permissions?.userMobile ? (
//                                                     <td>{item?.User_id?.Phone}</td>
//                                                 ) : (
//                                                     <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
//                                                 )}</td>
//                                                 <td className='text-danger'>₹ {item?.amount}</td>
//                                                 <td>{item.txn_msg}</td>
//                                                 <td>Penalty by {item?.action_by?.user_type} ({item.action_by?.Name})</td>
//                                                 <td>{dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>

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

// export default PenaltyReportComponent
