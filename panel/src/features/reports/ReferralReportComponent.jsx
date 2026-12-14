import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import moment from 'moment';
import { Link } from 'react-router-dom';
import ReactPaginate from 'react-paginate';
import { CSVLink } from 'react-csv';

const ReferralReportComponent = ({ socket, size }) => {
    const id = localStorage.getItem("userId");
    const [page, setPage] = useState(1);
    const [_limit, setLimit] = useState(500);
    const [query, setQuery] = useState('');
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [filteredData, setFilteredData] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [referalReport, setReferalReport] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [totalEntries, setTotalEntries] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [totalAmount, setTotalAmount] = useState('');

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;

    useEffect(() => {
        socket.emit("allReferralReport", { id, page: currentPage + 1, _limit, _q: searchInput,FROM_DATE: formattedStartDate, TO_DATE: formattedEndDate });
    }, [id, currentPage, _limit, searchInput, size, startDate, endDate]);

    useEffect(() => {
        socket.on("setallReferralReport", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(res.msg);
                    return;
                }
                setTotalEntries(res?.totalEntries);
                setReferalReport(res.data);
                setIsLoading(false);
                setTotalPages(res?.totalPages || 1);
                setTotalAmount(res.totalAmount || 0);
            } catch (error) {
                toast.error("An error occurred while fetching data.");
            }
        });

        return () => {
            socket.off("setallReferralReport");
        };
    }, [socket, size]);

    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    useEffect(() => {
        const filteredData = referalReport?.filter(item => {
            const createdAt = dayjs(item.createdAt);
            if (startDate && endDate) {
                return createdAt.isAfter(startDate) && createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
            } else if (startDate) {
                return createdAt.isAfter(startDate);
            } else if (endDate) {
                return createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
            }
            return true;
        });

        setFilteredData(filteredData);
    }, [referalReport, startDate, endDate]);

    let timed;
    const handleSearchChange = (e) => {
        clearTimeout(timed);

        timed = setTimeout(() => {
            setSearchInput(e.target.value);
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
        const filteredBonus = referalReport?.filter(user =>
            user?.referralUserName?.toLowerCase()?.includes(searchInput.toLowerCase()) ||
            user?.referral_code?.toString()?.includes(searchInput.toLowerCase()) ||
            user.amount.toString().includes(searchInput.toLowerCase()) ||
            (typeof user?.battleId === 'string' && user?.battleId?.includes(searchInput))
        );
        setFilteredData(filteredBonus);
    }, [referalReport, searchInput]);

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };

    const exportDataAsCSV = () => {
        const uniqueExportData = deduplicateData(filteredData);

        return uniqueExportData.map((item, index) => ({
            '#': index + 1,
            'Referral User': item?.referralUserName,
            'Referral Code': item?.referral_code,
            'Battle Id': item?.battleId,
            'Amount': `${item?.amount}`,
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
                                        <h2 className="mb-0">Pers day Referral Earning Report</h2>
                                        <div className='search_main_div'>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className='total_amount_div'>
                                        <h4>Total is: ₹ {totalAmount}</h4>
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
                                        filename="Referral_report.csv"
                                        data={exportDataAsCSV()}
                                        className='overview_all_btn'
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
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Earn From</th>
                                                <th scope="col">Referral User</th>
                                                <th scope="col">Referral Code</th>
                                                <th scope="col">Battle Id</th>
                                                <th scope="col">Date</th>
                                                <th scope="col">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {referalReport && referalReport.map((data, index) => (
                                                <tr key={index}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td><Link to={`/user-details/${data?.earned_from?._id}`}>{data?.earned_from?.Name}</Link></td>
                                                    <td>{data?.referralUserName}</td>
                                                    <td>{data?.referral_code}</td>
                                                    <td>{data?.battleId}</td>
                                                    <td>{moment(data?.createdAt).utcOffset('+05:30').format('LLL')}</td>
                                                    <td>₹ {data?.amount}</td>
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
};

export default ReferralReportComponent;
