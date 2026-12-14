
import React, { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import moment from 'moment'
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast';
import { CSVLink } from 'react-csv';


const ReferalReedemReport = ({ socket, size }) => {
    const adminId = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(3000)
    const [query, setQuery] = useState('')
    const [referalReport, setReferalReport] = useState([])
    const [hasMore, setHasMore] = useState(true)
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("allReferralRedeemReport", { adminId,page: currentPage + 1, _limit, _q: searchInput,FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    }, [adminId, currentPage, _limit, searchInput, size, startDate, endDate])

    useEffect(() => {
        socket.on("setallReferralRedeemReport", (res) => {


            if (res?.status === false) {
                Swal.fire({
                    title: res.msg,
                    icon: "error"
                });
            }
            setReferalReport(res?.data);
            setTotalEntries(res?.totalEntries)
            setIsLoading(false);

        });
        return () => {
            socket.off("setallReferralReport");
        };

    }, [socket, size]);

    // ========= REPORT FILTERD ==========
 
  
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
        const filteredData = referalReport?.filter(item => {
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

    }, [referalReport, startDate, endDate])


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
        const filteredBonus = referalReport?.filter(user =>
            user?.User_id?.Name?.toLowerCase()?.includes(searchInput.toLowerCase()) ||
            user?.User_id?.Phone?.toString()?.includes(searchInput.toLowerCase()) ||
            user?._id?.toString()?.includes(searchInput.toLowerCase()) ||
            user?.amount.toString().includes(searchInput.toLowerCase())
        );
        setFilteredData(filteredBonus);
    }, [referalReport, searchInput]);

    // ============= EXPORT DATA IN PDF ==============
    // const exportDataAsPDF = () => {
    //     const doc = new jsPDF();
    //     const uniqueExportData = deduplicateData(filteredData);

      
    //     doc.text('Referal Reedem  Report', 10, 10);
    //     doc.autoTable({
    //         head: [['#', 'Name', 'Phone', 'Reedem Amount', 'Date']],
    //         body: uniqueExportData.map((item, index) => [
    //             index + 1,
    //             item?.User_id?.Name,
    //             item?.User_id?.Phone,
    //             `${item?.amount}`,
    //             dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
    //         ]),

    //     });

      
    //     doc.save('Referal_reedem_report.pdf');
    // };

    
    const exportDataAsCSV = () => {
        const uniqueExportData = deduplicateData(filteredData);

        return uniqueExportData.map((item, index) => ({
            '#': index + 1,
            'Name': item?.User_id?.Name,
            'Phone': item?.User_id?.Phone,
           
            'Reedem Amount': `${item?.amount}`,
            'Date': dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
        }));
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
                                        <h2 className="mb-0">Referal Reedem Earning Report</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />

                                            </div>
                                        </div>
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
                                        <input type="date" className='form-control' onChange={handleStartDateChange} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12'>
                                    <label className="form-label">End Date</label>
                                    <div className='form-group'>
                                        <input type="date" className='form-control' onChange={handleEndDateChange} />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-4'>
                                    <CSVLink
                                        filename="Referral_report.csv"
                                        data={exportDataAsCSV()}
                                        className='overview_all_btn '
                                    >
                                        Export CSV
                                    </CSVLink>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!referalReport?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">user id</th>
                                            <th scope="col">Name</th>
                                            <th scope="col">Mobile</th>
                                            <th scope="col">Redeem Amount</th>
                                            <th scope="col">Date/Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {referalReport && referalReport?.map((data, index) => (

                                            <tr key={index}>
                                                <th scope="row">{index + 1}</th>
                                                <td>{data?.User_id?._id ? data?.User_id?._id : '-'}</td>
                                                <td><Link to={`/user-details/${data?.User_id?._id}`}>{data?.User_id?.Name ? data?.User_id?.Name : '-'} </Link></td>
                                                <td>{data?.User_id?.Phone ? data?.User_id?.Phone : "-"}</td>
                                                <td>₹ {data?.amount}</td>

                                                <td>{moment(data?.createdAt).utcOffset('+05:30').format('LLL')}</td>

                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                    </section>
                </div>
            </div>
        </>
    )
}

export default ReferalReedemReport


// import React, { useEffect, useState } from 'react'
// import dayjs from 'dayjs'
// import moment from 'moment'
// import jsPDF from 'jspdf'
// import 'jspdf-autotable';
// import { Link } from 'react-router-dom'
// import toast from 'react-hot-toast';

// const ReferalReedemReport = ({ socket, size }) => {
//     const adminId = localStorage.getItem("userId")
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(10)
//     const [query, setQuery] = useState('')
//     const [referalReport, setReferalReport] = useState([])
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()
//     const [isLoading, setIsLoading] = useState(false)

//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         socket.emit("allReferralRedeemReport", { adminId, page, _limit, _q: query })
//     }, [adminId, page, _limit, query, size])


//     useEffect(() => {
//         socket.on("setallReferralRedeemReport", (res) => {
//             try {
//                 if (res?.status === false) {
//                     toast.error(error.msg);

//                 }
//                 setReferalReport(res?.data);
//                 setFilteredData((prevData) => [...prevData, ...res.data]);
//                 setTotalEntries(res?.totalEntries)
//                 setAdminEarning((prevData) => [...prevData, ...res.data]);
//                 setIsLoading(false);
//                 setHasMore(res.data.length === _limit);
//             } catch (error) {
//                 toast.error(error.msg);
//             }
//         });

//         return () => {
//             socket.off("setallReferralReport");
//         };
//     }, [socket, size]);

//     // ========= REPORT FILTERD ==========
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
//         const filteredData = referalReport?.filter(item => {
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

//     }, [referalReport, startDate, endDate])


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
//         const filteredBonus = referalReport?.filter(user =>
//             user?.User_id?.Name?.toLowerCase()?.includes(searchInput.toLowerCase()) ||
//             user?.User_id?.Phone?.toString()?.includes(searchInput.toLowerCase()) ||
//             user?._id?.toString()?.includes(searchInput.toLowerCase()) ||
//             user?.amount.toString().includes(searchInput.toLowerCase())
//         );
//         setFilteredData(filteredBonus);
//     }, [referalReport, searchInput]);

//     // ============= EXPORT DATA IN PDF ==============
//     const exportDataAsPDF = () => {
//         const doc = new jsPDF();
//         const uniqueExportData = deduplicateData(filteredData);

//         // Add table header
//         doc.text('Referal Reedem  Report', 10, 10);
//         doc.autoTable({
//             head: [['#', 'Name', 'Phone', 'Reedem Amount', 'Date']],
//             body: uniqueExportData.map((item, index) => [
//                 index + 1,
//                 item?.User_id?.Name,
//                 item?.User_id?.Phone,
//                 `${item?.amount}`,
//                 dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
//             ]),

//         });

//         // Save the PDF
//         doc.save('Referal_reedem_report.pdf');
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
//                                         <h2 className="mb-0">Referal Reedem Earning Report</h2>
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
//                                             <th scope="col">user id</th>
//                                             <th scope="col">Name</th>
//                                             <th scope="col">Mobile</th>
//                                             <th scope="col">Redeem Amount</th>
//                                             <th scope="col">Date/Time</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {uniqueUsers && uniqueUsers?.map((data, index) => (

//                                             <tr>
//                                                 <th scope="row">{index + 1}</th>
//                                                 <td>{data?.User_id?._id ? data?.User_id?._id : '-'}</td>
//                                                 <td><Link to={`/user-details/${data?.User_id?._id}`}>{data?.User_id?.Name ? data?.User_id?.Name : '-'} </Link></td>
//                                                 <td>{data?.User_id?.Phone ? data?.User_id?.Phone : "-"}</td>
//                                                 <td>₹ {data?.amount}</td>

//                                                 <td>{moment(data?.createdAt).utcOffset('+05:30').format('LLL')}</td>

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

// export default ReferalReedemReport
