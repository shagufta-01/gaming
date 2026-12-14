import React, { useEffect, useState, useRef } from 'react'
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import ReactPaginate from 'react-paginate';

const DepositeReportComponent = ({ socket, size, permissions }) => {
    const id = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [filterselectedValue, setFilterSelectedValue] = useState('');

    const [_limit, setLimit] = useState(500)
    const [query, setQuery] = useState('')
    const [depositeReport, setDepositeReport] = useState([])
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [totalAmount, setTotalAmount] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const debounceRef = useRef(null);

    //  ======= SOCKET CALL =============
    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const fetchData = () => {
        setIsLoading(true);
        socket.emit("allDepositeReportList", { id, page: currentPage + 1, _limit, _q: searchInput, status: filterselectedValue, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate });
    }

    useEffect(() => {
        fetchData();
    }, [id, page, currentPage, _limit, searchInput, size, filterselectedValue, startDate, endDate]);

    useEffect(() => {
        socket.on("setallDepositeReportList", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(res.msg);
                } else {
                    setDepositeReport(res.data);
                    setTotalEntries(res?.totalEntries);
                    setTotalAmount(res)
                    setTotalPages(res?.totalPages || 1);

                }
                setIsLoading(false);
            } catch (error) {
                toast.error(error.msg);
                setIsLoading(false);
            }
        });

        return () => {
            socket.off("setallDepositeReportList");
        };
    }, [socket, page, _limit, query, filterselectedValue]);

    //============= Filtered by date ==============
    useEffect(() => {
        const filteredData = depositeReport?.filter(item => {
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

    }, [depositeReport, startDate, endDate]);

    // ========= FILTER DATA  INPUT SEARCH================/
    useEffect(() => {
        const filteredBonus = depositeReport?.filter(user =>
            user?.User_id?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
            user?.User_id?.Phone.toString().includes(searchInput.toLowerCase()) ||
            user.amount.toString().includes(searchInput.toLowerCase()) ||
            (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))
        );
        setFilteredData(filteredBonus);
    }, [depositeReport, searchInput]);

    const handleSearchChange = (e) => {
        clearTimeout(debounceRef.current);
        const value = e.target.value;
        debounceRef.current = setTimeout(() => {
            setSearchInput(value);
        }, 400);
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

    // Function to export data as PDF
    const exportDataAsPDF = () => {
        const doc = new jsPDF();
        const uniqueExportData = deduplicateData(filteredData);

        // Add table header
        doc.text('Deposite Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Phone', 'Payment Gateway', 'UPI Number', 'Amount', 'Status', 'Date']],
            body: uniqueExportData.map((item, index) => [
                index + 1,
                item?.User_id?.Name,
                item?.User_id?.Phone,
                item?.payment_gatway,
                item?.upi_no ? item.upi_no : "-",
                `${item?.amount}`,
                item?.status,
                dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
            ]),
        });

        // Save the PDF
        doc.save('Deposite_report.pdf');
    };

    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
    };

    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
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
                                        <h2 className="mb-0">Deposite Report</h2>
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
                                <div className='col-6 col-lg-4 col-md-6 col-sm-4'>
                                    <label className="form-label">Start Date</label>
                                    <div className='form-group'>
                                        <input type="datetime-local" className='form-control' onChange={e => setStartDate(e.target.value)} />
                                    </div>
                                </div>
                                <div className='col-6 col-lg-4 col-md-6 col-sm-4'>
                                    <label className="form-label">End Date</label>
                                    <div className='form-group'>
                                        <input type="datetime-local" className='form-control' onChange={e => setEndDate(e.target.value)} />
                                    </div>
                                </div>
                                <div className=' col-lg-4 col-md-6 col-sm-4 pt-2'>
                                    <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!depositeReport?.length ? (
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
                                                {/* <th scope="col">Mobile</th> */}
                                                <th scope="col">Deposite Type</th>
                                                <th scope="col">Paytm Number</th>
                                                <th scope="col">Amount</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {depositeReport && depositeReport.map((item, index) => (
                                                <tr key={item._id}>
                                                    <td>{currentPage * _limit + index + 1}</td>
                                                    <td>{item?.User_id?.Name}</td>
                                                    {/* <td>{permissions?.userMobile ? (
                                                        item?.User_id?.Phone
                                                    ) : (
                                                        maskPhoneNumber(item?.User_id?.Phone)
                                                    )}</td> */}
                                                    <td>{item?.payment_gatway}</td>
                                                    <td>{item?.upi_no ? item?.upi_no : "-"}</td>
                                                    <td> ₹ {item?.amount}</td>
                                                    <td> <span className={item.status === 'failed' ? 'bg_red' : (item.status === 'paid' ? 'bg_green' : (item.status === 'pending' ? 'bg_blue' : 'bg_green'))}>{item?.status}</span>  </td>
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

                    </section>
                </div>
            </div>
        </>
    )
}

export default DepositeReportComponent
