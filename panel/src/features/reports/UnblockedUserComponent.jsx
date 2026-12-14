import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate'

const UnblockedUserComponent = ({ socket, size, permissions }) => {
    const adminId = localStorage.getItem("userId")

    const [show, setShow] = useState(false);
    const [userToBlockId, setUserToBlockId] = useState(null);
    const [blockReason, setBlockReason] = useState('')

    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [isLoading, setIsLoading] = useState(false)

    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(50)
    const [query, setQuery] = useState('')
    const [unblockedReport, setUnblockedReport] = useState([])
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()

    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };

    const handleClose = () => setShow(false);

    const handleShow = (id) => {
        setShow(true)
        setUserToBlockId(id);
    };



    //  ======= SOCKET CALL =============

    // useEffect(() => {
    //     socket.emit("allUnBlockUserReportList", { adminId, page, _limit, _q: searchInput })
    // }, [adminId, page, _limit, query, size])


    useEffect(() => {
        socket.emit("allUnBlockUserReportList", { adminId, page: currentPage + 1, _limit, _q: searchInput, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    }, [adminId, page, currentPage, _limit, searchInput, size, startDate, endDate])


    useEffect(() => {
        socket.on("setallUnBlockUserReportList", (res) => {
            try {
                if (res?.status === false) {

                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });

                }
                setUnblockedReport(res.data);
                setTotalEntries(res);
                setTotalPages(res?.totalPages || 1);

            } catch (error) {

                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            }
        });

        return () => {
            socket.off("setallUnBlockUserReportList");
        };
    }, [socket, size]);


    // =======User block API==========
    const userBlockApi = (id) => {
        let data = {

            id, adminId, userStatus: "block", reason: blockReason
        }
        if (!blockReason || blockReason.trim() === "") { // Check if blockReason is empty or null
            Swal.fire({
                title: "Please Write Reason.... !!",
                icon: "error"
            });
        } else {
            socket.emit('blockAndUnblockUserByAdmin', data);
            socket.on("setblockAndUnblockUserByAdmin", (res) => {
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
                    socket.emit("allUnBlockUserReportList", { adminId, page, _limit, _q: query })
                }
            });

            handleClose();
            setBlockReason("");
            return () => {
                socket.off("setblockAndUnblockUserByAdmin");
            };
        }
    }


    //============= Filtered by date ==============

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    useEffect(() => {
        const filteredData = unblockedReport?.filter(item => {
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

    }, [unblockedReport, startDate, endDate, searchInput])

    // ========= FILTER DATA  INPUT SEARCH================/
    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 450);

    }
    useEffect(() => {
        const filteredBonus = unblockedReport?.filter(user =>
            user?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
            user?.Phone?.toString().includes(searchInput.toLowerCase()) ||

            (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

        );
        setHasMore(filteredBonus.length < _limit ? false : true)
        setFilteredData(filteredBonus);
    }, [unblockedReport, searchInput]);

    const exportDataAsPDF = () => {
        const doc = new jsPDF();

        // Add table header
        doc.text('UnBlocked Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Mobile', 'UnBlocked by', 'Reason', 'Date',]],
            body: filteredData.map((data, index) => [
                index + 1,
                data?.Name,
                data?.Phone,
                `${data.action_by?.Name} (${data.action_by?.user_type})`,
                data.lastmsg ? data.lastmsg : "-",
                dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')
            ]),
        });

        // Save the PDF
        doc.save('unblocked_report.pdf');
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

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Unblocked User Report</h2>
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
                            {!unblockedReport?.length ? (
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
                                                <th scope="col">Unblocked by</th>
                                                <th scope="col">Reason</th>
                                                <th scope="col">Date</th>
                                                <th scope="col"> Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>


                                            {unblockedReport && unblockedReport.map((data, index) => (
                                                <tr key={data._id}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td><Link to={`/user-details/${data?._id}`}>{data?.Name}</Link></td>

                                                    {permissions?.userMobile ? (
                                                        <td>{data?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(data?.Phone)}</td>
                                                    )}

                                                    <td>  {data?.action_by?.Name} ({data?.action_by?.user_type})</td>
                                                    <td>{data?.lastmsg ? data?.lastmsg : "-"}</td>
                                                    <td>{dayjs(data?.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td>
                                                        <button className='bg_red' onClick={() => handleShow(data?._id)}>block</button>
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
                        <h5> Are you sure, you want to unBlock the user?</h5></Modal.Title>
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
                        onClick={() => userBlockApi(userToBlockId)}
                    >
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>

        </>
    )
}

export default UnblockedUserComponent


// import React, { useEffect, useState } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import Button from 'react-bootstrap/Button';
// import Modal from 'react-bootstrap/Modal';
// import { useDispatch, useSelector } from 'react-redux';
// import dayjs from 'dayjs';
// import jsPDF from 'jspdf'
// import 'jspdf-autotable';
// import Swal from 'sweetalert2';

// const UnblockedUserComponent = ({ socket, size, permissions }) => {
//     const adminId = localStorage.getItem("userId")

//     const [show, setShow] = useState(false);
//     const [userToBlockId, setUserToBlockId] = useState(null);
//     const [blockReason, setBlockReason] = useState('')

//     const [startDate, setStartDate] = useState(null);
//     const [endDate, setEndDate] = useState(null);
//     const [isLoading, setIsLoading] = useState(false)

//     const [filteredData, setFilteredData] = useState([])
//     const [searchInput, setSearchInput] = useState('');
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(50)
//     const [query, setQuery] = useState('')
//     const [unblockedReport, setUnblockedReport] = useState([])
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()

//     // console.log("cxvnb", unblockedReport)

//     const loadMore = () => {
//         setPage(prevPage => prevPage + 1);
//     };

//     const handleClose = () => setShow(false);

//     const handleShow = (id) => {
//         setShow(true)
//         setUserToBlockId(id);
//     };



//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         socket.emit("allUnBlockUserReportList", { adminId, page, _limit, _q: searchInput })
//     }, [adminId, page, _limit, query, size])

//     useEffect(() => {
//         socket.on("setallUnBlockUserReportList", (res) => {
//             try {
//                 if (res?.status === false) {

//                     Swal.fire({
//                         title: res?.msg,
//                         icon: "error"
//                     });

//                 }
//                 setUnblockedReport((prevData) => [...prevData, ...res.data]);
//                 setTotalEntries(res);
//                 setHasMore(res.data.length === _limit);


//             } catch (error) {

//                 Swal.fire({
//                     title: res?.msg,
//                     icon: "error"
//                 });
//             }
//         });

//         return () => {
//             socket.off("setallUnBlockUserReportList");
//         };
//     }, [socket, size]);


//     // =======User block API==========
//     const userBlockApi = (id) => {
//         let data = {

//             id, adminId, userStatus: "block", reason: blockReason
//         }
//         if (!blockReason || blockReason.trim() === "") { // Check if blockReason is empty or null
//             Swal.fire({
//                 title: "Please Write Reason.... !!",
//                 icon: "error"
//             });
//         } else {
//             socket.emit('blockAndUnblockUserByAdmin', data);
//             socket.on("setblockAndUnblockUserByAdmin", (res) => {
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
//                     socket.emit("allUnBlockUserReportList", { adminId, page, _limit, _q: query })
//                 }
//             });

//             handleClose();
//             setBlockReason("");
//             return () => {
//                 socket.off("setblockAndUnblockUserByAdmin");
//             };
//         }
//     }


//     //============= Filtered by date ==============

//     const handleStartDateChange = (event) => {
//         setStartDate(event.target.value);
//     };

//     const handleEndDateChange = (event) => {
//         setEndDate(event.target.value);
//     };

//     useEffect(() => {
//         const filteredData = unblockedReport?.filter(item => {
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

//     }, [unblockedReport, startDate, endDate, searchInput])

//     // ========= FILTER DATA  INPUT SEARCH================/
//     let timed
//     const handleSearchChange = (e) => {
//         clearTimeout(timed);
//         const val = e.target.value;
//         timed = setTimeout(() => {
//             setSearchInput(val);
//         }, 450);

//     }
//     useEffect(() => {
//         const filteredBonus = unblockedReport?.filter(user =>
//             user?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
//             user?.Phone?.toString().includes(searchInput.toLowerCase()) ||

//             (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

//         );
//         setHasMore(filteredBonus.length < _limit ? false : true)
//         setFilteredData(filteredBonus);
//     }, [unblockedReport, searchInput]);

//     const exportDataAsPDF = () => {
//         const doc = new jsPDF();

//         // Add table header
//         doc.text('UnBlocked Report', 10, 10);
//         doc.autoTable({
//             head: [['#', 'Name', 'Mobile', 'UnBlocked by', 'Reason', 'Date',]],
//             body: filteredData.map((data, index) => [
//                 index + 1,
//                 data?.Name,
//                 data?.Phone,
//                 `${data.action_by?.Name} (${data.action_by?.user_type})`,
//                 data.lastmsg ? data.lastmsg : "-",
//                 dayjs(data.updatedAt).format('hh:mm a, MMM DD, YYYY')
//             ]),
//         });

//         // Save the PDF
//         doc.save('unblocked_report.pdf');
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
//                                         <h2 className="mb-0">Unblocked User Report</h2>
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
//                                     <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button>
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
//                                             <th scope="col">Unblocked by</th>
//                                             <th scope="col">Reason</th>
//                                             <th scope="col">Date</th>
//                                             <th scope="col"> Action</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {[...new Set(filteredData.map(data => data._id))].map((id, index) => {
//                                             const data = filteredData.find(item => item._id === id);
//                                             return (
//                                                 <tr key={data._id}>
//                                                     <th scope="row">{index + 1}</th>
//                                                     <td><Link to={`/user-details/${data?._id}`}>{data?.Name}</Link></td>

//                                                     {permissions?.userMobile ? (
//                                                         <td>{data?.Phone}</td>
//                                                     ) : (
//                                                         <td>{maskPhoneNumber(data?.Phone)}</td>
//                                                     )}

//                                                     <td>  {data?.action_by?.Name} ({data?.action_by?.user_type})</td>
//                                                     <td>{data?.lastmsg ? data?.lastmsg : "-"}</td>
//                                                     <td>{dayjs(data?.updatedAt).format('hh:mm a, MMM DD, YYYY')}</td>
//                                                     <td>
//                                                         <button className='bg_red' onClick={() => handleShow(data?._id)}>block</button>
//                                                     </td>
//                                                 </tr>
//                                             );
//                                         })}

//                                     </tbody>
//                                 </table>
//                             )}
//                         </div>

//                         {hasMore && !isLoading && totalEntries?.currentPage < totalEntries?.totalPages && (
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
//                         <h5> Are you sure, you want to unBlock the user?</h5></Modal.Title>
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
//                         onClick={() => userBlockApi(userToBlockId)}
//                     >
//                         Submit
//                     </Button>
//                 </Modal.Footer>
//             </Modal>

//         </>
//     )
// }

// export default UnblockedUserComponent
