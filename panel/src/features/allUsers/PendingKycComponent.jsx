import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { img_base_url } from '../../utils/commonApiService'
import { kycList, approveKyc, rejectKyc } from './kycAPI';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import socket from '../../app/socket';
import Swal from 'sweetalert2';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import ReactPaginate from 'react-paginate';


const PendingKycComponent = ({ socket, size, permissions }) => {

    const id = localStorage.getItem("userId")
    const adminId = localStorage.getItem("userId")
    const [userId, setUserId] = useState('')


    const dispatch = useDispatch();
    const state = useSelector(state => state.userKycContentSlice);
    const { isLoading } = state;

    // ========== SOCKET HOOKS =========== 
    const [filteredGames, setFilteredGames] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [PendingKycData, setPendingKycData] = useState([])


    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);


    //=================SOCKET CALL =============

    useEffect(() => {
        socket.on("setallKycList", (res) => {
            setPendingKycData(res.data);
            setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response

        });

        socket.emit("allKycList", { adminId, _limit, status: "pending", page: currentPage + 1, _q: searchInput });
        return () => {
            socket.off("setallKycList");

        };
    }, [socket, adminId, _limit, query, size, currentPage, searchInput]);

    const ABC = () => {
        socket.on("setallKycList", (res) => {
            setPendingKycData(res.data);
            setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response

        });

        socket.emit("allKycList", { adminId, page, _limit, _q: query, status: "pending" });
        return () => {
            socket.off("setallKycList");
        };
    }

    const [show, setShow] = useState(false);
    const [showReject, setShowReject] = useState(false);


    const handleClose = () => {
        setShow(false);
        setShowReject(false);

    }

    const handleShow = (id) => {
        setShow(true)
        setUserId(id)
    };
    const handleShowReject = (id) => {
        setShowReject(true)
        setUserId(id)
    };
    //================ Kyc Approve======================
    const approveKycApi = (id) => {
        socket.emit("verifyOfflineKycAadhar", { adminId, id: userId, verified: "verified" })

        socket.on("setverifyOfflineKycAadhar", (res) => {
            try {
                if (res?.status) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "success"
                    });
                    handleClose()
                }
                else if (res?.status === false) {
                    Swal.fire({
                        title: res?.msg,
                        icon: "error"
                    });
                }
                ABC()

            } catch (error) {
                Swal.fire({
                    title: error?.msg,
                    icon: "error"
                });
            }
        });
        return () => {
            socket.off("setverifyOfflineKycAadhar");
        };
    }


    //================Reject Kyc ======================
    const rejectKycApi = (userId) => {
        dispatch(rejectKyc(userId)).then((res) => {
            if (res?.payload?.status) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });

                handleClose()
                socket.emit("allKycList", { adminId, page, _limit, _q: query, status: "pending" });

            }
            else if (res?.payload?.status === false) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "error"
                });
            }
        }).catch((err) => {
            console.log(err)
        })
    }

    // ==========Kyc Image modal==========
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };





    // ========= FILTER DATA ================/
    useEffect(() => {
        const filteredUsers = PendingKycData?.filter(user =>
            (user?.Name && user?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.Address && user?.Address.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.DOB && user?.DOB.includes(searchInput)) ||
            (user?.Gender && user?.Gender.toLowerCase().includes(searchInput.toLowerCase())) ||
            (typeof user.Number === 'string' && user.Number.includes(searchInput)) ||
            (user?.User && user?.User?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.createdAt && user.createdAt.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?.verified && user?.verified.toLowerCase().includes(searchInput.toLowerCase())) ||
            (user?._id && user?._id.toLowerCase().includes(searchInput.toLowerCase()))
        );
        setFilteredGames(filteredUsers);
    }, [PendingKycData, searchInput]);
    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
    }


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
                                        <div className='d_flex_mobile'>
                                            <h2 className="mb-0">Pending KYC</h2>
                                            <Link to="/pan-kyc">PAN KYC</Link>
                                        </div>
                                        <div className='d-flex d_flex_desktop'>
                                            <Link to="/pan-kyc" style={{ whiteSpace: "nowrap" }}>PAN KYC</Link>
                                            <div className='mx-2 search_main_div'>
                                                <div className='form-group'>
                                                    <input type="text" placeholder='search here' className='form-control' onChange={(e) => handleSearchChange(e)} />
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
                            {!PendingKycData?.length ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">User Id</th>
                                            <th scope="col">Profile Name</th>
                                            <th scope="col">Doc Name</th>
                                            <th scope="col">Mobile No</th>
                                            <th scope="col">Aadhar No</th>
                                            {/* <th scope="col">Address</th> */}
                                            <th scope="col">DOB</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Doc Front Image</th>
                                            <th scope="col">Doc Back Image</th>
                                            <th scope="col">Date</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredGames && filteredGames.map((user, index) => (
                                            <tr key={index}>
                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>{user?.User?._id}</td>
                                                <td> <Link to={`/user-details/${user?.User?._id}`}> {user?.User?.Name}</Link></td>
                                                <td>{user?.User?.holder_name}</td>
                                                <td>   {permissions?.userMobile ? (
                                                    <td>{user?.User?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(user?.User?.Phone)}</td>
                                                )}</td>
                                                <td>{user?.Number}</td>
                                                {/* <td>{user?.Address}</td> */}
                                                <td style={{ whiteSpace: "nowrap" }}>{user?.DOB}</td>
                                                <td style={{ textTransform: "capitalize" }}>{user?.verified}</td>
                                                <td>
                                                    <img
                                                        src={user?.front?.startsWith('public') ? `${img_base_url}${user?.front}`: user?.front}
                                                        className='img-fluid thumbnail_img'
                                                        onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.front}`: user?.front)}
                                                    />
                                                </td>
                                                {console.log(user?.back)}
                                                <td>
                                                    <img
                                                        src={user?.front?.startsWith('public') ? `${img_base_url}${user?.back}`: user?.back}
                                                        className='img-fluid thumbnail_img'
                                                        onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.back}`: user?.back)}
                                                    />
                                                </td>
                                                <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                <td className='table_action_btns'>
                                                    <button className='bg_green' onClick={() => handleShow(user?._id)}>{isLoading ? 'Wait' : 'Approve'}</button>
                                                    <button className='bg_red' onClick={() => handleShowReject(user?._id)}>{isLoading ? 'Wait' : 'Reject'}</button>

                                                    {/* <button className='bg_green' onClick={() => approveKycApi(user?._id)}>{isLoading ? 'Wait' : 'Approve'}</button>
                                                    <button className='bg_red' onClick={() => rejectKycApi(user?._id)}>{isLoading ? 'Wait' : 'Reject'}</button> */}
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
                                <img src={enlargedImageUrl} alt="Enlarged" className='img-fluid' />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Are you sure you want to Approve the KYC?</Modal.Title>
                </Modal.Header>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => approveKycApi(id)}>
                        Approved
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showReject} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Are you sure you want to Reject the KYC?</Modal.Title>
                </Modal.Header>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => rejectKycApi(userId)}>
                        Reject
                    </Button>
                </Modal.Footer>
            </Modal>

        </>
    )
}

export default PendingKycComponent
