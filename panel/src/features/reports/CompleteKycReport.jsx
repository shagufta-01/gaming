import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { img_base_url } from '../../utils/commonApiService'
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import ReactPaginate from 'react-paginate';

const CompletedKycReportComponent = ({ socket, size }) => {
    const adminId = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const dispatch = useDispatch();
    const state = useSelector(state => state.userKycContentSlice);
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    const [filteredGames, setFilteredGames] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [filterselectedValue, setFilterSelectedValue] = useState('');
    const [kycData, setKycData] = useState([])


    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
    //  =========== SOCKET CALL ============

    useEffect(() => {
        setIsLoading(true);
        socket.emit("allKycList", { adminId, page: currentPage + 1, _limit, _q: searchInput, status: "verified", FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    }, [adminId, _limit, searchInput, page, currentPage, searchInput, size, filterselectedValue, startDate, endDate])

    useEffect(() => {
        socket.on("setallKycList", (res) => {
            setTotalEntries(res?.totalEntries)
            setKycData(res.data);
            setIsLoading(false);
            setTotalPages(res?.totalPages || 1);

        })
    }, [socket, _limit])


    // ==========Kyc Image modal==========


    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const loadMore = () => {
        if (!isLoading && hasMore) {
            setLimit(prevLimit => prevLimit + 20);
        }
    };


    // ========= FILTER DATA ================/
    useEffect(() => {
        const filteredUsers = kycData?.filter(user =>
            (user?.User &&
                (user?.User?.Email?.toLowerCase().includes(searchInput.toLowerCase()) ||
                    user?.User?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
                    user?.User?.Phone?.toString().includes(searchInput)))
            ||
            (user?.Address && user?.Address.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.DOB && user?.DOB.includes(searchInput)) ||
            (user?.Gender && user?.Gender.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.createdAt && user.createdAt.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.verified && user?.verified.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?._id && user?._id.toLowerCase().includes(searchInput.toLowerCase()))
        );
        setFilteredGames(filteredUsers);
    }, [kycData, searchInput]);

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

    const uniqueUsers = deduplicateData(filteredGames);


    //============= Filtered by date ==============


    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    useEffect(() => {
        const filteredGames = kycData?.filter(item => {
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

        setFilteredGames(filteredGames);

    }, [kycData, startDate, endDate, size])


    // Function to export data as PDF
    const exportDataAsPDF = () => {
        const doc = new jsPDF();
        const uniqueExportData = deduplicateData(filteredGames);

        // Add table header
        doc.text('Complete Kyc Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Holder Name', 'Phone', 'Address', 'Front Image', 'Back Image', 'Action By', 'Verified', 'Created At', 'Updated At']],
            body: uniqueExportData.map((user, index) => [
                index + 1,
                user.User?.Name,
                user?.User?.holder_name,
                user?.User?.Phone,
                user?.Address,
                "Front Image",
                "Back Image",
                `${user.action_by?.Name} (${user?.action_by?.user_type})`,
                user.verified,
                dayjs(user.createdAt).format('hh:mm a, MMM DD, YYYY'),
                dayjs(user.updatedAt).format('hh:mm a, MMM DD, YYYY')
            ]),
            didDrawCell: (data) => {
                if (data.column.index === 5 || data.column.index === 6) {
                    const img = new Image();
                    img.onload = () => {
                        const { scaleFactor } = data.table;
                        const { x, y, width, height } = data.cell;
                        doc.addImage(img, 'JPEG', x, y, width * scaleFactor, height * scaleFactor);
                    };

                    img.src = data.cell.raw;
                }
            },
        });

        // Save the PDF
        doc.save('Complete_Kyc_report.pdf');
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
                                        <h2 className="mb-0">Completed KYC Report</h2>
                                        <div className='search_main_div'>
                                            <label className="form-label">Search</label>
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
                            {!kycData?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">User Name</th>
                                                <th scope="col">Doc Name</th>
                                                <th scope="col">Mobile No</th>
                                                <th scope="col">Doc Front Image</th>
                                                <th scope="col">Doc Back Image</th>
                                                <th scope="col">Action By</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Created At</th>
                                                <th scope="col">Updated At</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {kycData && kycData.map((user, index) => (
                                                <tr key={index}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td>
                                                        <Link to={`/user-details/${user?.User?._id}`}> {user?.User?.Name}</Link>
                                                    </td>
                                                    <td>{user?.User?.holder_name}</td>
                                                    <td>{user?.User?.Phone}</td>
                                                    <td>
                                                        <img
                                                            src={user?.front?.startsWith('public') ? `${img_base_url}${user?.front}` : user?.front}
                                                            className='img-fluid thumbnail_img'
                                                            onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.front}` : user?.front)}
                                                        />
                                                    </td>
                                                    <td>
                                                        <img
                                                            src={user?.front?.startsWith('public') ? `${img_base_url}${user?.back}` : user?.back}
                                                            className='img-fluid thumbnail_img'
                                                            onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.back}` : user?.back)}
                                                        />
                                                    </td>
                                                    <td>{user?.action_by?.Name}({user?.action_by?.user_type})</td>
                                                    <td ><button className={`${user?.verified === 'verified' ? 'bg_green' : user?.verified === 'pending' ? 'bg_blue' : user?.verified === 'unverified' ? 'bg_red' : ''}`}>{user?.verified}</button></td>
                                                    <td style={{ minWidth: "120px" }}>{dayjs(user?.createdAt).format(
                                                        'hh:mm a, MMM DD, YYYY'
                                                    )}</td>


                                                    <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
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
                </div>
            </div>
            {/* large image modal */}
            {isModalOpen && (
                <div className="modal" style={{ display: "block" }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button type="button" className="btn-close" onClick={closeModal}></button>
                            </div>
                            <div className="modal-body">
                                <img src={enlargedImageUrl} alt="Enlarged" className='img-fluid' />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default CompletedKycReportComponent


// import React, { useState, useEffect } from 'react'
// import { useDispatch, useSelector } from 'react-redux';
// import { img_base_url } from '../../utils/commonApiService'
// import dayjs from 'dayjs';
// import { Link } from 'react-router-dom';
// import jsPDF from 'jspdf'
// import 'jspdf-autotable';

// const CompletedKycReportComponent = ({ socket, size }) => {
//     const adminId = localStorage.getItem("userId")
//     const [page, setPage] = useState(1)
//     const dispatch = useDispatch();
//     const state = useSelector(state => state.userKycContentSlice);
//     const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
//     const [isModalOpen, setIsModalOpen] = useState(false);
//     const [startDate, setStartDate] = useState(null);
//     const [endDate, setEndDate] = useState(null);

//     const [filteredGames, setFilteredGames] = useState([]);
//     const [searchInput, setSearchInput] = useState('');
//     const [limit, setLimit] = useState(200)
//     const [query, setQuery] = useState('')
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()
//     const [isLoading, setIsLoading] = useState(false)
//     const [currentPage, setCurrentPage] = useState(0);
//     const [totalPages, setTotalPages] = useState(1);
//     const [filterselectedValue, setFilterSelectedValue] = useState('');
//     const [kycData, setKycData] = useState([])


//     const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
//     const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
//     //  =========== SOCKET CALL ============

//     useEffect(() => {
//         setIsLoading(true);
//         socket.emit("allKycList", { adminId, page: 1, _limit: limit, _q: searchInput, status: "verified", FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
//     }, [adminId, limit, searchInput, page, currentPage, searchInput, size, filterselectedValue, startDate, endDate])

//     useEffect(() => {
//         socket.on("setallKycList", (res) => {
//             setFilteredGames(res.data);
//             setTotalEntries(res?.totalEntries)
//             setKycData(res.data);
//             setIsLoading(false);
//             setHasMore(res.data.length === limit);
//         })
//     }, [socket, limit])


//     // ==========Kyc Image modal==========


//     const handleImageClick = (imageUrl) => {
//         setEnlargedImageUrl(imageUrl);
//         setIsModalOpen(true);
//     };

//     const closeModal = () => {
//         setIsModalOpen(false);
//     };

//     const loadMore = () => {
//         if (!isLoading && hasMore) {
//             setLimit(prevLimit => prevLimit + 20);
//         }
//     };


//     // ========= FILTER DATA ================/
//     useEffect(() => {
//         const filteredUsers = kycData?.filter(user =>
//             (user?.User &&
//                 (user?.User?.Email?.toLowerCase().includes(searchInput.toLowerCase()) ||
//                     user?.User?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
//                     user?.User?.Phone?.toString().includes(searchInput)))
//             ||
//             (user?.Address && user?.Address.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (user?.DOB && user?.DOB.includes(searchInput)) ||
//             (user?.Gender && user?.Gender.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (user?.createdAt && user.createdAt.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (user?.verified && user?.verified.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (user?._id && user?._id.toLowerCase().includes(searchInput.toLowerCase()))
//         );
//         setFilteredGames(filteredUsers);
//     }, [kycData, searchInput]);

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

//     const uniqueUsers = deduplicateData(filteredGames);


//     //============= Filtered by date ==============


//     const handleStartDateChange = (event) => {
//         setStartDate(event.target.value);
//     };

//     const handleEndDateChange = (event) => {
//         setEndDate(event.target.value);
//     };

//     useEffect(() => {
//         const filteredGames = kycData?.filter(item => {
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

//         setFilteredGames(filteredGames);

//     }, [kycData, startDate, endDate, size])


//     // Function to export data as PDF
//     const exportDataAsPDF = () => {
//         const doc = new jsPDF();
//         const uniqueExportData = deduplicateData(filteredGames);

//         // Add table header
//         doc.text('Complete Kyc Report', 10, 10);
//         doc.autoTable({
//             head: [['#', 'Name', 'Holder Name', 'Phone', 'Address', 'Front Image', 'Back Image', 'Action By', 'Verified', 'Created At', 'Updated At']],
//             body: uniqueExportData.map((user, index) => [
//                 index + 1,
//                 user.User?.Name,
//                 user?.User?.holder_name,
//                 user?.User?.Phone,
//                 user?.Address,
//                 "Front Image",
//                 "Back Image",
//                 `${user.action_by?.Name} (${user?.action_by?.user_type})`,
//                 user.verified,
//                 dayjs(user.createdAt).format('hh:mm a, MMM DD, YYYY'),
//                 dayjs(user.updatedAt).format('hh:mm a, MMM DD, YYYY')
//             ]),
//             didDrawCell: (data) => {
//                 if (data.column.index === 5 || data.column.index === 6) {
//                     const img = new Image();
//                     img.onload = () => {
//                         const { scaleFactor } = data.table;
//                         const { x, y, width, height } = data.cell;
//                         doc.addImage(img, 'JPEG', x, y, width * scaleFactor, height * scaleFactor);
//                     };

//                     img.src = data.cell.raw;
//                 }
//             },
//         });

//         // Save the PDF
//         doc.save('Complete_Kyc_report.pdf');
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
//                                         <h2 className="mb-0">Completed KYC Report</h2>
//                                         <div className='search_main_div'>
//                                             <label className="form-label">Search</label>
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
//                             {!kycData?.length ? (
//                                 <div className='no_data_found'>
//                                     <p>No data found</p>
//                                 </div>
//                             ) : (
//                                 <table className="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             <th scope="col">User Name</th>
//                                             <th scope="col">Doc Name</th>
//                                             <th scope="col">Mobile No</th>
//                                             <th scope="col">Doc Front Image</th>
//                                             <th scope="col">Doc Back Image</th>
//                                             <th scope="col">Action By</th>
//                                             <th scope="col">Status</th>
//                                             <th scope="col">Created At</th>
//                                             <th scope="col">Updated At</th>


//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {uniqueUsers && uniqueUsers.map((user, index) => (
//                                             <tr key={index}>
//                                                 <th scope="row">{index + 1}</th>
//                                                 <td>
//                                                     <Link to={`/user-details/${user?.User?._id}`}> {user?.User?.Name}</Link>
//                                                 </td>
//                                                 <td>{user?.User?.holder_name}</td>
//                                                 <td>{user?.User?.Phone}</td>
//                                                 <td>
//                                                     <img
//                                                         src={user?.front?.startsWith('public') ? `${img_base_url}${user?.front}` : user?.front}
//                                                         className='img-fluid thumbnail_img'
//                                                         onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.front}` : user?.front)}
//                                                     />
//                                                 </td>
//                                                 <td>
//                                                     <img
//                                                         src={user?.front?.startsWith('public') ? `${img_base_url}${user?.back}` : user?.back}
//                                                         className='img-fluid thumbnail_img'
//                                                         onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.back}` : user?.back)}
//                                                     />
//                                                 </td>
//                                                 <td>{user?.action_by?.Name}({user?.action_by?.user_type})</td>
//                                                 <td ><button className={`${user?.verified === 'verified' ? 'bg_green' : user?.verified === 'pending' ? 'bg_blue' : user?.verified === 'unverified' ? 'bg_red' : ''}`}>{user?.verified}</button></td>
//                                                 <td style={{ minWidth: "120px" }}>{dayjs(user?.createdAt).format(
//                                                     'hh:mm a, MMM DD, YYYY'
//                                                 )}</td>


//                                                 <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
//                                                     'hh:mm a, MMM DD, YYYY'
//                                                 )}</td>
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
//             {/* large image modal */}
//             {isModalOpen && (
//                 <div className="modal" style={{ display: "block" }}>
//                     <div className="modal-dialog">
//                         <div className="modal-content">
//                             <div className="modal-header">
//                                 <button type="button" className="btn-close" onClick={closeModal}></button>
//                             </div>
//                             <div className="modal-body">
//                                 <img src={enlargedImageUrl} alt="Enlarged" className='img-fluid' />
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </>
//     )
// }

// export default CompletedKycReportComponent
