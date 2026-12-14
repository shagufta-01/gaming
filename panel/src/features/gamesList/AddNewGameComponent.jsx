import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { addGame, gameLock } from './gameListAPI'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const AddNewGameComponent = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [gameType, setGameType] = useState('')
    const [gameVariant, setGameVariant] = useState('')
    const [gameImage, setGameImage] = useState(null)
    const [gameStatus, setGameStatus] = useState('')

    const addGameSubmit = () => {
        const formData = new FormData()
        formData.append('Game', gameType)
        formData.append('variant', gameVariant)
        formData.append('file', gameImage)
        dispatch(addGame(formData)).then((res) => {
            if (res?.payload?.status) {
                toast.success(res?.payload?.msg)
                navigate("/game-list")
            } else {
                toast.error("something went wrong")
            }
        })
    }


    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Add New Game</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='row'>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Type</label>
                                    <select className="form-select" onChange={(e) => setGameType(e.target.value)}>
                                        <option value="">Select Type</option>
                                        <option value="ludo">Ludo Game</option>
                                        <option value="card">Card Game</option>
                                        <option value="cricket">cricket</option>
                                    </select>
                                </div>
                            </div>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Status</label>
                                    <select className="form-select" onChange={(e) => setGameStatus(e.target.value)}>
                                        <option value="">Select Type</option>
                                        <option value="live">Live</option>
                                        <option value="comming soon">Comming Soon</option>

                                    </select>
                                </div>
                            </div>
                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Variant</label>
                                    <input type="text" className="form-control" onChange={(e) => setGameVariant(e.target.value)} />
                                </div>
                            </div>


                            <div className='col-lg-4 col-md-6 col-sm-12'>
                                <div className="form-group mt-3">
                                    <label className="form-label">Game Image</label>
                                    <input type="file" className="form-control" onChange={(e) => setGameImage(e.target.files[0])} />
                                </div>
                            </div>

                        </div>

                        <div className='mt-4'>
                            <button type="button" className="btn btn-primary" onClick={addGameSubmit} >Submit</button>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default AddNewGameComponent
