import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { gameList, gameUpdate } from './gameListAPI'
import { updateGameUrl } from '../../API'
import Swal from 'sweetalert2'

const UpdateGameComponent = ({ socket, size }) => {
    const adminId = localStorage.getItem("userId")
    const navigate = useNavigate()

    const state = useSelector(state => state.gameListContentSlice);
    const { contents, isLoading } = state;
    const { data } = contents;

    const { gameId, variantId } = useParams()
    const dispatch = useDispatch()
    const [gameTypeList, setGameTypeList] = useState([])
    const [gameType, setGameType] = useState('')
    const [gameStatus, setGameStatus] = useState(false)
    const [gameVariant, setGameVariant] = useState('')
    const [gameImage, setGameImage] = useState(null)


    const handleChange = (event) => {
        setGameStatus(event.target.value);
    };


    const updateGameSubmit = () => {
        const formData = new FormData();
        formData.append('Game', gameType);
        formData.append('variant', gameVariant);
        formData.append('file', gameImage);
        formData.append('coming_soon', gameStatus);

        const payload = {
            formData
        };
        const updateData = {
            gameId,
            variantId,
            payload
        };

        dispatch(gameUpdate(updateData))
            .then((res) => {
                if (res?.payload?.status) {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "success"
                    });
                    navigate('/game-list')

                } else {
                    Swal.fire({
                        title: res?.payload?.msg,
                        icon: "error"
                    });
                }
            })
            .catch((error) => {
                console.error("Error:", error);
                Swal.fire({
                    title: "Error!",
                    text: "Something went wrong.",
                    icon: "error"
                });
            });



    }

    useEffect(() => {
        socket.emit("variantList", { adminId, gameId, variantId });
    }, [adminId, gameId, variantId, size]);

    useEffect(() => {
        socket.on("setVariantList", (res) => {
            setGameTypeList(res?.data)
        })
    }, [socket]);
    useEffect(() => {
        if (gameTypeList) {
            setGameVariant(gameTypeList?.variant_type || "")
            setGameImage(gameTypeList?.file || null)
            setGameStatus(gameTypeList?.coming_soon ? "live" : "comming soon");
        }
    }, [gameTypeList])




    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Update Game</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='row'>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Status</label>
                                    <select
                                        className="form-select"
                                        value={gameStatus}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Type</option>
                                        <option value="live" >Live</option>
                                        <option value="comming soon">comming soon</option>
                                    </select>


                                </div>
                            </div>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Variant</label>
                                    <input type="text" className="form-control" value={gameVariant ?? gameTypeList[0]?.variant_type} onChange={(e) => setGameVariant(e.target.value)} />
                                </div>
                            </div>


                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Image</label>
                                    <input type="file" className="form-control" defaultValue={gameVariant ?? (gameTypeList[0]?.file || '')} onChange={(e) => { setGameImage(e.target.files[0]) }} />
                                </div>
                            </div>


                        </div>

                        <div className='mt-4'>
                            <button type="button" className="btn btn-primary" onClick={updateGameSubmit} >Submit</button>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default UpdateGameComponent
