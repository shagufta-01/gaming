import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { img_base_url } from '../../utils/commonApiService'
import { kycList, rejectKyc } from './kycAPI';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Swal from 'sweetalert2';
import ReactPaginate from 'react-paginate';


const CompletedKycComponent = ({ socket, size, permissions }) => {
    const adminId = localStorage.getItem("userId")

    const dispatch = useDispatch();
    const state = useSelector(state => state.userKycContentSlice);
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false)

    //=========== SOCKET HOOKS ==============
    const [filteredGames, setFilteredGames] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [kycData, setKycData] = useState([])
    const [id, setID] = useState('')

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);


    const [show, setShow] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = (id) => {
        setShow(true)
        setID(id)

    };

    //  =========== SOCKET CALL ============

    useEffect(() => {
        setIsLoading(true)
        socket.emit("allKycList", { adminId, _limit, status: "verified", page: currentPage + 1, _q: searchInput })
    }, [socket, adminId, _limit, query, size, currentPage, searchInput])
    useEffect(() => {
        socket.on("setallKycList", (res) => {
            setKycData(res.data)
            setIsLoading(false)
            setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response

        })
    }, [socket, size])


    // ==========Kyc Image modal==========


    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };
    // ========= FILTER DATA ================/


    useEffect(() => {
        const filteredUsers = kycData?.filter(user => {
            const { Name, Phone, _id } = user?.User || {}
            const phoneString = Phone ? Phone.toString() : '';
            const userIdString = _id ? _id.toString() : '';

            return (
                Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
                phoneString.toLowerCase().includes(searchInput.toLowerCase()) ||
                userIdString.toLowerCase().includes(searchInput.toLowerCase())
            );
        });

        setFilteredGames(filteredUsers);
    }, [searchInput, kycData]);



    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 400);
    }


    const handlePageChange = ({ selected }) => {
        setCurrentPage(selected);
    };




    const rejectKYC = (id) => {

        dispatch(rejectKyc(id)).then((res) => {
            if (res?.payload?.status) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });
                handleClose()
                socket.emit("allKycList", { adminId, _limit, status: "verified", page: currentPage + 1, _q: searchInput })
            }
        }).catch((err) => {
            console.log(err)
        })
    }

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
                                        <h2 className="mb-0">Completed KYC</h2>
                                        <div className='search_main_div'>
                                            <label className="form-label">Search</label>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' onChange={(e) => handleSearchChange(e)} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            {isLoading ? (
                                <div className='no_data_found'>
                                    <p>Loading...</p>
                                </div>
                            ) : !kycData || kycData.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">User Name</th>
                                            <th scope="col">Doc Name</th>
                                            <th scope="col">Mobile No</th>
                                            <th scope="col">Address</th>
                                            <th scope="col">Doc Front Image</th>
                                            <th scope="col">Doc Back Image</th>
                                            <th scope="col">Date</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredGames && filteredGames.map((user, index) => (
                                            <tr key={index}>
                                        {console.log("first", user?._id)}

                                                <th scope="row">{currentPage * _limit + index + 1}</th>
                                                <td>
                                                    <Link to={`/user-details/${user?.User?._id}`}> {user?.User?.Name}</Link>
                                                </td>
                                                <td>{user?.User?.holder_name}</td>
                                                <td>   {permissions?.userMobile ? (
                                                    <td>{user?.User?.Phone}</td>
                                                ) : (
                                                    <td>{maskPhoneNumber(user?.User?.Phone)}</td>
                                                )}</td>
                                                <td>{user?.Address}</td>
                                                <td>
                                                    <img
                                                        src={user?.front?.startsWith('public') ? `${img_base_url}${user?.front}` : user?.front}
                                                        className='img-fluid thumbnail_img'
                                                        onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.front}` : user?.front)}
                                                    />
                                                </td>
                                                <td>
                                                    <img
                                                        src={user?.front?.startsWith('public') ? `${img_base_url}${user?.back}` : user?.back}
                                                        className='img-fluid thumbnail_img'
                                                        onClick={() => handleImageClick(user?.front?.startsWith('public') ? `${img_base_url}${user?.back}` : user?.back)}
                                                    />
                                                </td>
                                                <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                                <td className='table_action_btns'>
                                                    <button className='bg_red' onClick={() => handleShow(user?._id)}>{isLoading ? 'Wait' : 'Reject'}</button>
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
                    <Modal.Title>Are you sure you want to reject the KYC?</Modal.Title>
                </Modal.Header>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={() => rejectKYC(id)}>
                        Save Changes
                    </Button>
                </Modal.Footer>
            </Modal>

        </>
    )
}

export default CompletedKycComponent
