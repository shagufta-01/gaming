import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from "react-redux"
import { useParams } from "react-router-dom"
import { fetchUserKycDetail } from './gameHistoryAPI'
import dayjs from 'dayjs'
import { img_base_url } from '../../utils/commonApiService'

const KYCHistoryComponent = () => {
    const dispatch = useDispatch()
    const { id } = useParams()
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const state = useSelector(state => state.userGameDepositSlice);
    const { userKycDetailContent } = state
    const { data } = userKycDetailContent


    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };


    useEffect(() => {
        dispatch(fetchUserKycDetail(id))
    }, [id])
    return (
        <>
            <section>
                <div className="table-responsive">
                    { data   ? <table className="common_table">
                        <thead>
                            <tr>
                                <th scope="col">#</th>
                                <th scope="col">Id</th>
                                <th scope="col">Doc Name</th>
                                <th scope="col">Aadhar No</th>
                                <th scope="col">DOB</th>
                                <th scope="col">Address</th>
                                <th scope="col">Doc Front</th>
                                <th scope="col">Doc Back</th>
                                <th scope="col">Date</th>
                                <th scope="col">Status</th>

                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <th scope="row">01</th>

                                <td>{data?.User}</td>
                                <td>{data?.Name}</td>
                                <td>{data?.Number}</td>
                                <td>{data?.DOB}</td>
                                <td>{data?.Address}</td>
                                <td><img
                                    src={`${img_base_url}${data?.front}`}
                                    className='img-fluid thumbnail_img'
                                    onClick={() => handleImageClick(`${img_base_url}${data?.front}`)}
                                /></td>

                                <td> <img
                                    src={`${img_base_url}${data?.back}`}
                                    className='img-fluid thumbnail_img'
                                    onClick={() => handleImageClick(`${img_base_url}${data?.back}`)}
                                /></td>
                                <td>  {dayjs(data?.updatedAt).format(
                                    'hh:mm a, MMM DD, YYYY'
                                )}</td>
                                <td> <span className='bg_green'>{data?.verified}</span></td>


                            </tr>
                        </tbody>
                    </table> : <div className='no_data_found'>
                        <p>No data found</p>
                    </div>}

                </div>
            </section>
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

export default KYCHistoryComponent
