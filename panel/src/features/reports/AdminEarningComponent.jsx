import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';
import { CSVLink } from 'react-csv';

const AdminEarningComponent = ({ socket, size, permissions }) => {
    const id = localStorage.getItem("userId");
    const [page, setPage] = useState(1);
    const [_limit, setLimit] = useState(1000);
    const [query, setQuery] = useState('');
    const [adminEarning, setAdminEarning] = useState([]);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [filteredData, setFilteredData] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [hasMore, setHasMore] = useState(true);
    const [totalEntries, setTotalEntries] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [totalAmount, setTotalAmount] = useState('');

    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        socket.emit("adminEarningReport", { id, page: currentPage + 1, _limit, _q: searchInput, FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate });
    }, [id, page, currentPage, _limit, searchInput, size, startDate, endDate]);

    useEffect(() => {
        socket.on("setadminEarningReport", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: error.msg,
                        icon: "error"
                    });
                }
                setTotalAmount(res);
                setAdminEarning(res.data);
                setIsLoading(false);
                setTotalPages(res?.totalPages || 1);
            } catch (error) {
                console.log(error.msg);
            }
        });
        return () => {
            socket.off("setadminEarningReport");
        };
    }, [socket, size, searchInput]);

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    useEffect(() => {
        const filteredDataS = adminEarning?.filter(item => {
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

        setFilteredData(filteredDataS);
    }, [adminEarning, startDate, endDate, size]);

    let timed;
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 400);
    };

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
    };

    const uniqueUsers = deduplicateData(filteredData);

    useEffect(() => {
        const filteredBonus = adminEarning?.filter(user => {
            const { Name } = user?.Earned_Form || {};
            const { Game_id } = user;
            const userIdString = Game_id ? Game_id.toString() : '';

            return (
                Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
                userIdString.toLowerCase().includes(searchInput.toLowerCase())
            );
        });

        setFilteredData(filteredBonus);
    }, [searchInput, adminEarning]);

    const exportDataAsCSV = () => {
        const uniqueExportData = deduplicateData(filteredData);

        return uniqueExportData.map((item, index) => ({
            '#': index + 1,
            'Earn From': item?.Earned_Form?.Name,
            'Phone': permissions?.userMobile ? item?.Earned_Form?.Phone : maskPhoneNumber(item?.Earned_Form?.Phone),
            'Battle Id': item?.Game_id,
            'Date': dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY'),
            'Amount': `${item.Ammount}`
        }));
    };

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };

    const maskPhoneNumber = (phone) => {
        phone = String(phone);
        if (!phone || phone.length < 2) {
            return phone;
        }
        const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
        return replaced;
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
                                        <h2 className="mb-0">Admin Earning Report</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className='total_amount_div'>
                                        <h4>Total is : ₹ {totalAmount?.totalAmount}</h4>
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
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-4'>
                                    <CSVLink
                                        filename="admin_earning_report.csv"
                                        data={exportDataAsCSV()}
                                        className='overview_all_btn'
                                    >
                                        Export CSV
                                    </CSVLink>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!adminEarning?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Earn From</th>
                                                <th scope="col">Phone</th>
                                                <th scope="col">Battle Id</th>
                                                <th scope="col">Date</th>
                                                <th scope="col">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {adminEarning && adminEarning.map((data, index) => (
                                                <tr key={index}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td><Link to={`/user-details/${data?.Earned_Form?._id}`}>{data?.Earned_Form?.Name}</Link></td>
                                                    <td>{permissions?.userMobile ? data?.Earned_Form?.Phone : maskPhoneNumber(data?.Earned_Form?.Phone)}</td>
                                                    <td>{data?.Game_id}</td>
                                                    <td>{dayjs(data?.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td>₹ {data?.Ammount}</td>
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
    );
}

export default AdminEarningComponent;
