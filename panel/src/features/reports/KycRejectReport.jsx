import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { img_base_url } from '../../utils/commonApiService'
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import jsPDF from 'jspdf'
import 'jspdf-autotable';

const KycRejectReport = ({ socket, size }) => {
    const id = localStorage.getItem("userId")

    const dispatch = useDispatch();
    const state = useSelector(state => state.userKycContentSlice);
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    //=========== SOCKET HOOKS ==============
    const [filteredGames, setFilteredGames] = useState([]);
    const [searchInput, setSearchInput] = useState('');
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(10)
    const [query, setQuery] = useState('')
    const [kycData, setKycData] = useState([])


    //  =========== SOCKET CALL ============

    useEffect(() => {
        socket.emit("allKycList", { id, page, _limit, _q: query, status: "verified" })
    }, [id, size])
    useEffect(() => {
        socket.on("setallKycList", (res) => {
            setKycData(res.data)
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
        const filteredUsers = kycData?.filter(user =>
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
    }, [kycData, searchInput]);
    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
    }


    const exportDataAsPDF = () => {
        const doc = new jsPDF();

        // Add table header
        doc.text('Complete Kyc Report', 10, 10);
        doc.autoTable({
            head: [['#', 'Name', 'Holder Name', 'Phone', 'Address', 'Front Image', 'Back Image', 'Action By', 'Verified', 'Created At', 'Updated At']],
            body: filteredGames.map((user, index) => [
                index + 1,
                user.User?.Name,
                user?.User?.holder_name,
                user?.User?.Phone,
                user?.Address,
                "Front Image",
                "Back Image",
                `${user.action_by?.Name} (${user?.action_by?.user_type})`,
                user.verified,
                dayjs(user.createdAt).format('hh:mm a, MMM DD, YYYY'),
                dayjs(user.updatedAt).format('hh:mm a, MMM DD, YYYY')
            ]),
            didDrawCell: (data) => {
                if (data.column.index === 5 || data.column.index === 6) {
                    const img = new Image();
                    img.onload = () => {
                        const { scaleFactor } = data.table;
                        const { x, y, width, height } = data.cell;
                        doc.addImage(img, 'JPEG', x, y, width * scaleFactor, height * scaleFactor);
                    };

                    img.src = data.cell.raw;
                }
            },
        });

        // Save the PDF
        doc.save('Complete_Kyc_report.pdf');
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
                                        <h2 className="mb-0">Completed KYC Report</h2>
                                        <div className=''>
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
                            {!kycData?.length ? (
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
                                            {/* <th scope="col">Address</th> */}
                                            <th scope="col">Doc Front Image</th>
                                            <th scope="col">Doc Back Image</th>
                                            <th scope="col">Action By</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Created At</th>
                                            <th scope="col">Updated At</th>


                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredGames && filteredGames.map((user, index) => (
                                            <tr key={index}>
                                                <th scope="row">{index + 1}</th>
                                                <td>
                                                    <Link to={`/user-details/${user?._id}`}> {user?.User?.Name}</Link>
                                                </td>
                                                <td>{user?.User?.holder_name}</td>
                                                <td>{user?.User?.Phone}</td>
                                                {/* <td>{user?.Address}</td> */}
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
                                                <td>{user?.action ? user?.action : "-"}</td>
                                                <td ><button className={`${user?.verified === 'verified' ? 'bg_green' : user?.verified === 'pending' ? 'bg_blue' : user?.verified === 'unverified' ? 'bg_red' : ''}`}>{user?.verified}</button></td>
                                                <td style={{ minWidth: "120px" }}>{dayjs(user?.createdAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>


                                                <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                    'hh:mm a, MMM DD, YYYY'
                                                )}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
                                <img src={enlargedImageUrl} alt="Enlarged" className='img-fluid' />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default KycRejectReport
