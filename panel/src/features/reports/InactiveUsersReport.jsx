import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { img_base_url } from "../../utils/commonApiService"
import dayjs from "dayjs"
import ReactPaginate from 'react-paginate'

const InactiveUsersReport = ({ socket, size }) => {
    const adminId = localStorage.getItem("userId")

    const [inactiveUsers, setInactiveUsers] = useState("")
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')

    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);


    //  =========== SOCKET CALL ============

    useEffect(() => {
        socket.emit("inactiveUserReport", { adminId, page: currentPage + 1, _limit, _q: searchInput, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate })
    }, [adminId, page, currentPage, _limit, searchInput, size, startDate, endDate])
    useEffect(() => {
        socket.on("setinactiveUserReport", (res) => {
            setInactiveUsers(res.data)
            setTotalPages(res?.totalPages || 1);
        })
    }, [socket, size])

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };


    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
    }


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
                                        <h2 className="mb-0">Inactive Users Report</h2>
                                        <div className='search_main_div'>
                                            <label className="form-label">Search</label>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' placeholder="Search here" onChange={(e) => handleSearchChange(e)} />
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
                                    <button className='overview_all_btn mt-4'  >Export Data</button>
                                </div>
                            </div>
                        </div>



                        <div className="table-responsive">
                            {!inactiveUsers?.length ? (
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
                                                <th scope="col">Phone</th>
                                                <th scope="col">Balance</th>
                                                <th scope="col">Status</th>



                                            </tr>
                                        </thead>
                                        <tbody>
                                            {inactiveUsers && inactiveUsers.map((user, index) => (
                                                <tr key={index}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td>
                                                        <Link to={`/user-details/${user?._id}`}> {user?.Name}</Link>
                                                    </td>
                                                    <td>{user?.Phone}</td>
                                                    <td>{user?.Balance}</td>


                                                    <td ><button className={`${user?.Status === 'verified' ? 'bg_green' : user?.Status === 'pending' ? 'bg_blue' : user?.Status === 'unverified' ? 'bg_red' : ''}`}>{user?.Status}</button></td>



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

export default InactiveUsersReport