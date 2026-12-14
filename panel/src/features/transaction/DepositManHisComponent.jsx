import React, { useEffect, useState } from 'react'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { Link } from 'react-router-dom';
import { img_base_url } from '../../utils/commonApiService';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import {agentAdminListApi} from './transactionAPI'
import { useDispatch } from 'react-redux';

const DepositManHisComponent = ({ socket, size, permissions }) => {
    const dispatch = useDispatch();
    const [show, setShow] = useState(false);
    const [_limit, setLimit] = useState(500);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [searchInput, setSearchInput] = useState('');
    const [record,setRecord] = useState([])
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);
    const [agent_id,setAgentId]=useState(null);
    const [userDepositeManualHistory, setUserDepositManualHistory] = useState([])

    // const { id } = useParams()
    const adminId = localStorage.getItem("userId")

    // ==========Image modal==========
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };


    //  ======= SOCKET CALL =============

    useEffect(() => {
        dispatch(agentAdminListApi()).then((res) => {
          setRecord(res.payload?.data);
        });
      }, []);

    useEffect(() => {
        socket.emit("depositMannualHistory", { adminId, page: currentPage + 1, _limit, _q: searchInput,recordId:agent_id })
    }, [adminId, currentPage, _limit, searchInput,agent_id])


    useEffect(() => {
        socket.on("setDepositMannualHistory", (res) => {
            try {
                if (res?.status === false) {
                    toast.error(error.msg);
                }
                setUserDepositManualHistory(res?.data);
                setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response

            } catch (error) {
                toast.error(error.msg);
            }
        });
        return () => {
            socket.off("setDepositMannualHistory");
        };
    }, [socket]);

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

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
            // setPage(1);
        }, 300);
    }

      const handleRecord = (e) => {
    setAgentId(e.target.value);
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
                                        <h2 className="mb-0">Deposit Manual History</h2>
                                        <div className='form-group'>
                                            <input type="search" placeholder='Search here' className='form-control' onChange={(e) => handleSearchChange(e)} />
                                        </div>
                                    </div>
                                </div>
                               
                                        <div className='form-group'>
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
                            </div>
                        </div>
                    </div>
                    <section>
                        <div class="table-responsive">
                            {!userDepositeManualHistory?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <>
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">Id</th>
                                                <th scope="col">Mobile</th>
                                                <th scope="col">User Name</th>
                                                <th scope="col">UTR</th>
                                                <th scope="col">Amount</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Action By</th>
                                                <th scope="col">Date</th>
                                                {/* <th scope="col">Action</th> */}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {userDepositeManualHistory && userDepositeManualHistory?.map((data, index) => (
                                                <tr>
                                                    <td>{currentPage * _limit + index + 1}</td>
                                                    <td>{data?.id}</td>

                                                    <td>   {permissions?.userMobile ? (
                                                        <td>{data?.User_id?.Phone}</td>
                                                    ) : (
                                                        <td>{maskPhoneNumber(data?.User_id?.Phone)}</td>
                                                    )}
                                                    </td>

                                                    <td> <Link to={`/user-details/${data?.User_id?._id}`}> {data?.User_id?.Name}</Link></td>
                                                    <td> <span className='color_blue'> {data?.order_id}</span></td>
                                                    <td>₹ {data?.amount}</td>

                                                    <td> <span className={data?.status === "paid" ? "bg_blue" : "bg_red"}>{data?.status}</span></td>
                                                    <td>{data?.action_by?.Name} ({data?.action_by?.user_type}) </td>
                                                    <td> {dayjs(data?.updatedAt).format(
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
                                <img src={enlargedImageUrl} alt="Payment Image" className='img-fluid' />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default DepositManHisComponent
