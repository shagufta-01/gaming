import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import jsPDF from 'jspdf'
import 'jspdf-autotable';
import ReactPaginate from 'react-paginate'
import { CSVLink } from 'react-csv';
import { agentAdminListApi } from '../transaction/transactionAPI'
import { useDispatch } from 'react-redux'

const BonusReportComponent = ({ socket, size, permissions }) => {
    const dispatch = useDispatch()
    const id = localStorage.getItem("userId")
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(500)
    const [query, setQuery] = useState('')
    const [bonusReport, setBonusReport] = useState([])
    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()
    const [isLoading, setIsLoading] = useState(false)
    const [totalAmount, setTotalAmount] = useState('')
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedAgent, setSelectedAgent] = useState("");

    const formattedStartDate = startDate ? new Date(startDate).toISOString() : null;
    const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [agent, setAgent] = useState();


    useEffect(() => {
        dispatch(agentAdminListApi()).then((res) => {
            setAgent(res.payload?.data);
        });
    }, []);

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("allBonusReoprtList", {
            id,
            page: currentPage + 1,
            _limit,
            agentId: selectedAgent,
            FROM_DATE: formattedStartDate,
            TO_DATE: formattedEndDate
        })
    }, [id, page, currentPage, _limit, searchInput, size, startDate, endDate,selectedAgent])

    useEffect(() => {
        socket.on("setallBonusReoprtList", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);

                }
                setTotalAmount(res)
                setTotalEntries(res?.totalEntries)
                setBonusReport(res.data);
                setIsLoading(false);
                setTotalPages(res?.totalPages || 1);

            } catch (error) {
                toast.error(error.msg);
            }
        });

        return () => {
            socket.off("setallBonusReoprtList");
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
        const filteredData = bonusReport?.filter(item => {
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

    }, [bonusReport, startDate, endDate, size])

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
        const filteredBonus = bonusReport?.filter(user =>
            user.User_id?.Name.toLowerCase().includes(searchInput.toLowerCase()) ||
            user.User_id?.Phone.toString().includes(searchInput.toLowerCase()) ||
            user?.amount.toString().includes(searchInput.toLowerCase()) ||
            (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

        );
        setFilteredData(filteredBonus);
    }, [bonusReport, searchInput]);


    //  ========== Export data Download ===========
    const exportDataAsCSV = () => {
        const uniqueExportData = deduplicateData(filteredData);

        return uniqueExportData.map((item, index) => ({
            '#': index + 1,
            'Name': item?.User_id?.Name,
            'Phone': permissions?.userMobile ? item?.User_id?.Phone : maskPhoneNumber(item?.User_id?.Phone),
            'Amount': `${item.amount}`,
            'Reason': item?.txn_msg,
            'Status (Bonus By)': `${item.status} (${item.action_by?.Name})`,
            'Date': dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
        }));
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
                                        <h2 className="mb-0">Bonus Report</h2>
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
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-4'>
                                    <CSVLink
                                        filename="bonus_report.csv"
                                        data={exportDataAsCSV()}
                                        className='overview_all_btn'
                                    >
                                        Export CSV
                                    </CSVLink>
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            {!bonusReport || bonusReport.length === 0 ? (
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
                                                <th scope="col">Amonut</th>
                                                <th scope="col">Reason</th>
                                                <th scope="col">Status (Bonus By)</th>
                                                <th scope="col">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bonusReport && bonusReport.length && bonusReport.map((item, index) => (
                                                <tr key={item._id}>
                                                    <td>{currentPage * _limit + index + 1}</td>
                                                    <td><Link to={`/bonus-detail/${item?.User_id?._id}`} >{item.User_id?.Name}</Link></td>

                                                    <td>   {permissions?.userMobile ? (
                                                        <td>{item?.User_id?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(item?.User_id?.Phone)}</td>
                                                    )}</td>
                                                    <td>₹ {item?.amount}</td>
                                                    <td>{item?.txn_msg}</td>
                                                    <td>Bonus by {item?.action_by?.user_type} ({item?.action_by?.Name})</td>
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

export default BonusReportComponent


