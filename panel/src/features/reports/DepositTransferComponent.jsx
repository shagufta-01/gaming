import dayjs from "dayjs"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import ReactPaginate from "react-paginate"
import { Link } from "react-router-dom"

const DepositTransferComponent = ({ socket, size, permissions }) => {
    const id = localStorage.getItem("userId")

    const [depositTransfer, setDepositTransfer] = useState([])
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [filteredData, setFilteredData] = useState([])
    const [query, setQuery] = useState('')
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [searchInput, setSearchInput] = useState('');
    const [filterselectedValue, setFilterSelectedValue] = useState('');
    const [totalAmount, setTotalAmount] = useState('')
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
    useEffect(() => {
        socket.emit("allDepositeTransferReportList", { id, page: currentPage + 1, _limit, _q: searchInput, status: filterselectedValue, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    }, [id, page, currentPage, _limit, searchInput, size, filterselectedValue, startDate, endDate])


    useEffect(() => {
        socket.on("setallDepositeTransferReportList", (res) => {


            if (res?.status === false) {
                Swal.fire({
                    title: res.msg,
                    icon: "error"
                });
            }
            setTotalEntries(res?.totalEntries)

            setDepositTransfer(res?.data);
            setIsLoading(false);
            setTotalAmount(res)
            setTotalPages(res?.totalPages || 1);

        });
        return () => {
            socket.off("setallDepositeTransferReportList");
        };

    }, [socket, size]);


    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };


    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };
    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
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
                                        <h2 className="mb-0">Deposite Transfer Report</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                                {/* <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} /> */}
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
                                    {/* <button className='overview_all_btn mt-4' onClick={exportDataAsPDF} >Export Data</button> */}
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!depositTransfer?.length ? (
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
                                                <th scope="col">Deposite Type</th>
                                                <th scope="col">Paytm Number</th>
                                                <th scope="col">Amonut</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {depositTransfer && depositTransfer.map((item, index) => (
                                                <tr key={item._id}>
                                                    <td>{currentPage * _limit + index + 1}</td>
                                                    <td><Link to={`/user-details/${item?.User_id?._id}`}>{item?.User_id?.Name}</Link></td>
                                                    <td>   {permissions?.userMobile ? (
                                                        <td>{item?.User_id?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
                                                    )}</td>
                                                    <td>{item?.payment_gatway}</td>
                                                    <td>{item?.upi_no ? item?.upi_no : "-"}</td>
                                                    <td> ₹ {item?.amount}</td>

                                                    <td > <span className={item.status === 'FAILED' ? 'bg_red' : (item.status === 'paid' ? 'bg_green' : (item.status === 'Pending' ? 'bg_blue' : 'bg_green'))}>{item?.status}</span>  </td>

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

export default DepositTransferComponent