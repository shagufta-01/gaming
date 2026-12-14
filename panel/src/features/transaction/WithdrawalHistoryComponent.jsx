import React, { useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';
import { agentAdminListApi } from './transactionAPI';
import { useDispatch } from 'react-redux';

const WithdrawalHistoryComponent = ({ socket, size }) => {
    const id = localStorage.getItem("userId");
    const dispatch = useDispatch();
    const [show, setShow] = useState(false);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const [withdrawHistory, setWithdrawHistory] = useState([]);
    const [filteredWithdraw, setFilterWithdraw] = useState([]);
    const [searchInput, setSearchInput] = useState('');

    const [page, setPage] = useState(1);
    const [_limit, setLimit] = useState(100);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [filterselectedValue, setFilterSelectedValue] = useState('');
    const [agent_id,setAgentId]=useState(null);
    const [record,setRecord] = useState([])
    // Mask phone number helper
    const maskPhoneNumber = (phone) => {
        phone = String(phone || "");
        if (!phone || phone.length < 2) return phone;
        return phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
    };

    useEffect(() => {
            dispatch(agentAdminListApi()).then((res) => {
              setRecord(res.payload?.data);
            });
          }, []);

    // ===== SOCKET CALL =====
    useEffect(() => {
        setIsLoading(true);
        socket.emit("allWithdrawHistory", {
            id,
            page: currentPage + 1,
            _limit,
            _q: searchInput,
            status: filterselectedValue,
            action_by:agent_id,
        });
    }, [id, page, _limit, query, size, currentPage, searchInput, filterselectedValue,agent_id]);

    useEffect(() => {
        const handleWithdrawHistory = (res) => {
            if (res?.status === false) {
                Swal.fire({
                    title: res?.msg,
                    icon: "error"
                });
            } else {
                setWithdrawHistory(res.data || []);
                setIsLoading(false);
                setTotalPages(res?.totalPages || 1);
            }
        };

        socket.on("setallWithdrawHistory", handleWithdrawHistory);
        return () => socket.off("setallWithdrawHistory", handleWithdrawHistory);
    }, [socket, size]);

    // ===== FILTER DATA =====
    useEffect(() => {
        const filtered = withdrawHistory?.filter(history => {
            const { Name, Phone } = history?.User_id || {};
            const phoneString = Phone ? Phone.toString() : '';
            const userIdString = history?._id ? history._id.toString() : '';
            return (
                Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
                phoneString.toLowerCase().includes(searchInput.toLowerCase()) ||
                userIdString.toLowerCase().includes(searchInput.toLowerCase())
            );
        });
        setFilterWithdraw(filtered);
    }, [searchInput, withdrawHistory]);

    // ===== SEARCH DEBOUNCE =====
    let timed;
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 400);
    };

    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };

    const handleFilterSelect = (event) => {
        setFilterSelectedValue(event.target.value);
        setPage(1);
    };

    const handleRecord = (e) => {
    setAgentId(e.target.value);
  };
console.log(agent_id,'agent_id');
    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Withdrawal History</h2>
                                        <div className='d-flex'>
                                            <div style={{ marginRight: "10px" }}>
                                                <select
                                                    className="form-select"
                                                    value={filterselectedValue}
                                                    onChange={handleFilterSelect}
                                                >
                                                    <option value="">Select menu</option>
                                                    <option value="pending">Pending</option>
                                                    <option value="success">Success</option>
                                                    <option value="failed">Failed</option>
                                                </select>
                                            </div>
                                            <div style={{ marginRight: "10px" }}>
                                               <select
                        className="form-select"
                        value={agent_id}
                        onChange={(e) => handleRecord(e)}
                      >
                        <option value="">Select Name</option>
                        {record?.map((res) => (
                          <option key={res?._id} value={res?._id}>
                            {res?.Name}
                          </option>
                        ))}
                      </select>
                                            </div>
                                            <div className='search_main_div'>
                                                <div className='form-group'>
                                                    <input
                                                        type="text"
                                                        placeholder='Search'
                                                        className='form-control'
                                                        onChange={handleSearchChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <section>
                        <div className="table-responsive">
                            {!filteredWithdraw?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Id</th>
                                            <th>Mobile</th>
                                            <th>User Name</th>
                                            <th>Type</th>
                                            <th>UPI ID</th>
                                            <th>Amount</th>
                                            <th>Charged Amt</th>
                                            <th>Status</th>
                                            <th>Approve By</th>
                                            <th>Date</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredWithdraw.map((history, index) => (
                                            <tr key={history?._id}>
                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>{history?._id}</td>
                                                <td>{maskPhoneNumber(history?.User_id?.Phone)}</td>
                                                <td style={{ textTransform: "capitalize" }}>
                                                    <Link to={`/user-details/${history?.User_id?._id}`}>
                                                        {history?.User_id?.Name}
                                                    </Link>
                                                </td>
                                                <td>{history?.Withdraw_type}</td>
                                                <td>{history?.upi_id || "-"}</td>
                                                <td>{history?.amount}</td>
                                                <td>
                                                    {(history?.withdrawCharges || history?.emergencyCharges)
                                                        ? history?.amount - ((history?.withdrawCharges || 0) + (history?.emergencyCharges || 0))
                                                        : history?.amount}
                                                </td>
                                                <td>
                                                    <span className={`${history?.status === "success"
                                                        ? 'bg_green'
                                                        : history?.status === "pending"
                                                            ? 'bg_blue'
                                                            : history?.status === "failed"
                                                                ? 'bg_red'
                                                                : 'color_blue'}`}>
                                                        {history?.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span>{history?.action_by?.user_type} - {history?.action_by?.Name}</span>
                                                </td>
                                                <td style={{ minWidth: "110px" }}>
                                                    {dayjs(history?.updatedAt).format('hh:mm a, MMM DD, YYYY')}
                                                </td>
                                                <td>
                                                    <Link to={`/user-invoice/${history?._id}`} className='bg_green'>View</Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                            <ReactPaginate
                                previousLabel={'Prev'}
                                nextLabel={'Next'}
                                breakLabel={'...'}
                                pageCount={totalPages}
                                marginPagesDisplayed={2}
                                pageRangeDisplayed={5}
                                onPageChange={handlePageChange}
                                containerClassName={'pagination'}
                                activeClassName={'active'}
                                previousClassName={currentPage === 0 ? 'disabled' : ''}
                                nextClassName={currentPage === totalPages - 1 ? 'disabled' : ''}
                            />
                        </div>
                    </section>
                </div>
            </div>

            {/* Modal */}
            <Modal show={show} onHide={handleClose} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Approve or Reject Manual Deposit</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="flexRadioDefault" id="approve" />
                            <label className="form-check-label" htmlFor="approve">Approve</label>
                        </div>
                        <div className="form-check">
                            <input className="form-check-input" type="radio" name="flexRadioDefault" id="reject" />
                            <label className="form-check-label" htmlFor="reject">Reject</label>
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>Close</Button>
                    <Button variant="primary" onClick={handleClose}>Submit</Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default WithdrawalHistoryComponent;
