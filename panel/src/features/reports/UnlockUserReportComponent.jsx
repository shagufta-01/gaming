
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useDispatch } from 'react-redux';
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import dayjs from 'dayjs';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate'

const UnlockUserReportComponent = ({ socket, size, permissions }) => {
    const adminId = localStorage.getItem("userId")
    const dispatch = useDispatch()

    const [show, setShow] = useState(false);
    const [userToBlockId, setUserToBlockId] = useState(null);
    const [blockReason, setBlockReason] = useState('')
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [filteredUnlockData, setFilteredUnlockData] = useState([])

    const [searchInput, setSearchInput] = useState('');
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)


    const [blockedReport, setBlockedReport] = useState([])
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };


    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("allUserOtpUnBlockedReport", { adminId, page: currentPage + 1, _limit, _q: searchInput })
    }, [adminId, page, currentPage, _limit, searchInput, size])

    useEffect(() => {
        socket.on("setAllUserOtpUnBlockedReport", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                }
                setFilteredUnlockData((prevData) => [...prevData, ...res.data]);
                setTotalEntries(res?.totalEntries)
                setBlockedReport(res.data);
                setIsLoading(false);
                setTotalPages(res?.totalPages || 1);

            } catch (error) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }
        });

        return () => {
            socket.off("setAllUserOtpUnBlockedReport");
        };
    }, [socket, size, blockedReport]);


    const handleClose = () => {
        setShow(false)
        setBlockReason("");

    };

    const handleShow = (id) => {
        setShow(true)
        setUserToBlockId(id);
    };


    //============= Filtered by date ==============


    const filteredData = blockedReport?.filter(item => {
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

    useEffect(() => {
        const filteredUnlock = blockedReport?.filter(user => {
            const { Name, Phone } = user;
            const nameMatch = Name?.toLowerCase().includes(searchInput?.toLowerCase());
            const phoneString = Phone ? Phone.toString() : '';
            const phoneMatch = phoneString.includes(searchInput);

            return nameMatch || phoneMatch;
        });

        setFilteredUnlockData(filteredUnlock);
    }, [searchInput, blockedReport]);



    // =======User Unblock API==========
    const userLock = (id) => {
        let data = {

            userId: id, adminId, reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") { // Check if blockReason is empty or null
            Swal.fire({
                title: "Please Write Reason... !!",
                icon: "error"
            });
        } else {
            socket.emit('lockOtp', data);
            socket.on("setLockOtp", (res) => {
                if (res?.status == false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                } else {
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });
                    socket.emit("allUserOtpUnBlockedReport", { adminId, page, _limit, _q: query })
                }
            });

            handleClose();
            setBlockReason("");
            return () => {
                socket.off("setLockOtp");
            };
        }
    }


    const exportDataAsPDF = () => {
        const doc = new jsPDF();
        const uniqueExportData = deduplicateData(filteredUnlockData);

        // Add table header
        doc.text('Blocked Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Mobile', 'Blocked by', 'Reason', 'Date']],
            body: uniqueExportData.map((data, index) => [
                index + 1,
                data.Name,
                data.Phone,
                `${data.action_by.Name} (${data.action_by.user_type})`,
                data.lastmsg ? data.lastmsg : "-",
                dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')
            ]),
        });

        // Save the PDF
        doc.save('blocked_report.pdf');
    };


    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 500);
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

    const uniqueUsers = deduplicateData(filteredUnlockData);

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
                                        <h2 className="mb-0">OTP Unlocked User Report</h2>
                                        <div className='search_main_div'>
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
                        <div className='page_filter_box_main'>
                            <div className='row'>
                                <div className='col-6 col-lg-4 col-md-6 col-sm-4'>
                                    <label className="form-label">Start Date</label>
                                    <div className='form-group'>
                                        <input type="datetime-local" className='form-control' onChange={handleStartDateChange} />
                                    </div>
                                </div>
                                <div className='col-6 col-lg-4 col-md-6 col-sm-4'>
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
                            {!filteredData?.length ? (
                                <div className='no_data_found'>
                                    <p>No report found.</p>
                                </div>
                            ) : (
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Name</th>
                                                <th scope="col">Mobile</th>
                                                <th scope="col">Locked By</th>
                                                <th scope="col">Reason</th>
                                                <th scope="col">Date</th>
                                                <th scope="col"> Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {uniqueUsers && uniqueUsers.map((data, index) => (
                                                <tr key={data._id}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td><Link to={`/user-details/${data._id}`}>{data.Name}</Link></td>

                                                    <td>   {permissions?.userMobile ? (
                                                        <td>{data.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(data.Phone)}</td>
                                                    )}</td>
                                                    <td>{data.action_by?.Name} ({data.action_by?.user_type})</td>
                                                    <td>{data.lastmsg}</td>
                                                    <td>{dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td>
                                                        <button className='bg_red' onClick={() => handleShow(data._id)}> Lock </button>
                                                    </td>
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
            {/* block modal */}
            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h5> Are you sure, you want to OTP Lock of this user?</h5></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="form-group">
                        <label className="form-label">Enter reason</label>
                        <textarea cols="50" rows="3" required
                            className="form-control"
                            value={blockReason}
                            onChange={(e) => setBlockReason(e.target.value)}
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary"
                        onClick={() => userLock(userToBlockId)}
                    >
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    )
}
export default UnlockUserReportComponent


// import React, { useEffect, useState } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import Button from 'react-bootstrap/Button';
// import Modal from 'react-bootstrap/Modal';
// import { useDispatch } from 'react-redux';
// import jsPDF from 'jspdf'
// import 'jspdf-autotable';
// import dayjs from 'dayjs';
// import Swal from 'sweetalert2';

// const UnlockUserReportComponent = ({ socket, size, permissions }) => {
//     const adminId = localStorage.getItem("userId")
//     const dispatch = useDispatch()

//     const [show, setShow] = useState(false);
//     const [userToBlockId, setUserToBlockId] = useState(null);
//     const [blockReason, setBlockReason] = useState('')
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(50)
//     const [query, setQuery] = useState('')
//     const [filteredUnlockData, setFilteredUnlockData] = useState([])

//     const [searchInput, setSearchInput] = useState('');
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()
//     const [isLoading, setIsLoading] = useState(false)


//     const [blockedReport, setBlockedReport] = useState([])
//     const [startDate, setStartDate] = useState(null);
//     const [endDate, setEndDate] = useState(null);
//     const handleStartDateChange = (event) => {
//         setStartDate(event.target.value);
//     };

//     const handleEndDateChange = (event) => {
//         setEndDate(event.target.value);
//     };


//     const loadMore = () => {
//         setPage(prevPage => prevPage + 1);
//     };

//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         socket.emit("allUserOtpUnBlockedReport", { adminId, page, _limit, _q: searchInput })
//     }, [adminId, page, _limit, searchInput, size])

//     useEffect(() => {
//         socket.on("setAllUserOtpUnBlockedReport", (res) => {
//             try {
//                 if (res?.status === false) {
//                     Swal.fire({
//                         title: res?.msg,
//                         icon: "error"
//                     });
//                 }
//                 setFilteredUnlockData((prevData) => [...prevData, ...res.data]);
//                 setTotalEntries(res?.totalEntries)
//                 setBlockedReport((prevData) => [...prevData, ...res.data]);
//                 setIsLoading(false);
//                 setHasMore(res.data.length === _limit);
//             } catch (error) {
//                 Swal.fire({
//                     title: res?.msg,
//                     icon: "error"
//                 });
//             }
//         });

//         return () => {
//             socket.off("setAllUserOtpUnBlockedReport");
//         };
//     }, [socket, size, blockedReport]);


//     const handleClose = () => {
//         setShow(false)
//         setBlockReason("");

//     };

//     const handleShow = (id) => {
//         setShow(true)
//         setUserToBlockId(id);
//     };


//     //============= Filtered by date ==============


//     const filteredData = blockedReport?.filter(item => {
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

//     useEffect(() => {
//         const filteredUnlock = blockedReport?.filter(user => {
//             const { Name, Phone } = user;
//             const nameMatch = Name?.toLowerCase().includes(searchInput?.toLowerCase());
//             const phoneString = Phone ? Phone.toString() : '';
//             const phoneMatch = phoneString.includes(searchInput);

//             return nameMatch || phoneMatch;
//         });

//         setFilteredUnlockData(filteredUnlock);
//     }, [searchInput, blockedReport]);



//     // =======User Unblock API==========
//     const userLock = (id) => {
//         let data = {

//             userId: id, adminId, reason: blockReason
//         }
//         if (!blockReason || blockReason.trim() === "") { // Check if blockReason is empty or null
//             Swal.fire({
//                 title: "Please Write Reason... !!",
//                 icon: "error"
//             });
//         } else {
//             socket.emit('lockOtp', data);
//             socket.on("setLockOtp", (res) => {
//                 if (res?.status == false) {
//                     Swal.fire({
//                         title: res?.msg,
//                         icon: "error"
//                     });
//                 } else {
//                     Swal.fire({
//                         title: res?.msg,
//                         icon: "success"
//                     });
//                     socket.emit("allUserOtpUnBlockedReport", { adminId, page, _limit, _q: query })
//                 }
//             });

//             handleClose();
//             setBlockReason("");
//             return () => {
//                 socket.off("setLockOtp");
//             };
//         }
//     }


//     const exportDataAsPDF = () => {
//         const doc = new jsPDF();
//         const uniqueExportData = deduplicateData(filteredUnlockData);

//         // Add table header
//         doc.text('Blocked Report', 10, 10);
//         doc.autoTable({
//             head: [['#', 'Name', 'Mobile', 'Blocked by', 'Reason', 'Date']],
//             body: uniqueExportData.map((data, index) => [
//                 index + 1,
//                 data.Name,
//                 data.Phone,
//                 `${data.action_by.Name} (${data.action_by.user_type})`,
//                 data.lastmsg ? data.lastmsg : "-",
//                 dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')
//             ]),
//         });

//         // Save the PDF
//         doc.save('blocked_report.pdf');
//     };


//     let timed
//     const handleSearchChange = (e) => {
//         clearTimeout(timed);
//         const val = e.target.value;
//         timed = setTimeout(() => {
//             setSearchInput(val);
//         }, 500);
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

//     const uniqueUsers = deduplicateData(filteredUnlockData);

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
//                                         <h2 className="mb-0">OTP Unlocked User Report</h2>
//                                         <div className='search_main_div'>
//                                             <div className='form-group'>
//                                                 <input type="text" className='form-control' onChange={(e) => handleSearchChange(e)} />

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
//                                     <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button>
//                                 </div>
//                             </div>
//                         </div>
//                         <div className="table-responsive">
//                             {!filteredData?.length ? (
//                                 <div className='no_data_found'>
//                                     <p>No report found.</p>
//                                 </div>
//                             ) : (
//                                 <table className="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             <th scope="col">Name</th>
//                                             <th scope="col">Mobile</th>
//                                             <th scope="col">Locked By</th>
//                                             <th scope="col">Reason</th>
//                                             <th scope="col">Date</th>
//                                             <th scope="col"> Action</th>
//                                         </tr>
//                                     </thead>

//                                     <tbody>
//                                         {uniqueUsers && uniqueUsers.map((data, index) => (
//                                             <tr key={data._id}>
//                                                 <th scope="row">{index + 1}</th>
//                                                 <td><Link to={`/user-details/${data._id}`}>{data.Name}</Link></td>

//                                                 <td>   {permissions?.userMobile ? (
//                                                     <td>{data.Phone}</td>
//                                                 ) : (
//                                                     <td>{maskPhoneNumber(data.Phone)}</td>
//                                                 )}</td>
//                                                 <td>{data.action_by?.Name} ({data.action_by?.user_type})</td>
//                                                 <td>{data.lastmsg}</td>
//                                                 <td>{dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>
//                                                 <td>
//                                                     <button className='bg_red' onClick={() => handleShow(data._id)}> Lock </button>
//                                                 </td>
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
//             {/* block modal */}
//             <Modal show={show} onHide={handleClose}>
//                 <Modal.Header closeButton>
//                     <Modal.Title>
//                         <h5> Are you sure, you want to OTP Lock of this user?</h5></Modal.Title>
//                 </Modal.Header>
//                 <Modal.Body>
//                     <div className="form-group">
//                         <label className="form-label">Enter reason</label>
//                         <textarea cols="50" rows="3" required
//                             className="form-control"
//                             value={blockReason}
//                             onChange={(e) => setBlockReason(e.target.value)}
//                         />
//                     </div>
//                 </Modal.Body>
//                 <Modal.Footer>
//                     <Button variant="secondary" onClick={handleClose}>
//                         Close
//                     </Button>
//                     <Button variant="primary"
//                         onClick={() => userLock(userToBlockId)}
//                     >
//                         Submit
//                     </Button>
//                 </Modal.Footer>
//             </Modal>
//         </>
//     )
// }
// export default UnlockUserReportComponent
