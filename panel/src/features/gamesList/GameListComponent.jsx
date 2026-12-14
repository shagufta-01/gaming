import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { img_base_url } from '../../utils/commonApiService'
import { MdDeleteOutline } from 'react-icons/md'
import toast from 'react-hot-toast'
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { gameLock } from './gameListAPI'


const GameListComponent = ({ socket, size }) => {
    const dispatch = useDispatch();
    const id = localStorage.getItem("userId");
    const [gameType, setGameType] = useState('');
    const [gameList, setGameList] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [gameToDelete, setGameToDelete] = useState({ gameTypeId: '', variantId: '' });
    const [lockStatus, setLockStatus] = useState({});

    const state = useSelector(state => state.gameListContentSlice);
    const { contents, isLoading } = state;
    const { data } = contents;

    useEffect(() => {
        socket.emit("gameList", id, gameType);
    }, [id, gameType, size]);

    useEffect(() => {
        socket.on("setGameTypeList", (res) => {
            if (res?.status === false) {
                toast.error(res.msg);
            } else {
                setGameList(res);
                const newLockStatusMap = {};
                res.forEach(game => {
                    game.variant.forEach(variant => {
                        newLockStatusMap[variant._id] = variant.lock;
                    });
                });
                setLockStatus(newLockStatusMap);
            }
        });
        return () => socket.off("setGameTypeList");
    }, [socket, size]);

    const handleGameTypeChange = (e) => {
        setGameType(e.target.value);
    };

    const gameLockSubmit = (variantId, gameId, e) => {
        const newLockStatusMap = {
            ...lockStatus,
            [variantId]: e.target.checked
        };
        setLockStatus(newLockStatusMap);

        const payload = {
            status: e.target.checked
        };
        dispatch(gameLock({ payload, variantId, gameId }));
    };

    const handleDelete = (gameTypeId, variantId) => {
        setGameToDelete({ gameTypeId, variantId });
        setShowModal(true);
    };

    const handleConfirmDelete = () => {
        const { gameTypeId, variantId } = gameToDelete;
        socket.emit('deleteGameType', { id, gameTypeId, variantId });

        socket.once("setdeleteGameType", (res) => {
            if (res?.status === false) {
                toast.error(res?.msg);
            } else {
                toast.success(res?.msg);
                socket.emit("gameList", id, gameType);
            }
        });

        setShowModal(false);
    };

    const handleCloseModal = () => {
        setShowModal(false);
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
                                            <h2 className="mb-0">All Games</h2>
                                            <Link to="/add-new-game" style={{ whiteSpace: "nowrap" }}>Add New Game</Link>
                                        </div>

                                        <div className='d-flex d_flex_desktop '>
                                            <select className="form-select mx-2" value={gameType} onChange={handleGameTypeChange}>
                                                <option value="">Select Game Type</option>
                                                <option value="ludo">Ludo Game</option>
                                                <option value="card">Card Game</option>
                                                <option value="cricket">Cricket</option>
                                            </select>
                                            <Link to="/add-new-game" style={{ whiteSpace: "nowrap" }}>Add New Game</Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            <table className="common_table">
                                <thead>
                                    <tr>
                                        <th scope="col">#</th>
                                        <th scope="col">Game Name</th>
                                        <th scope="col">Game Variant</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Game Image</th>
                                        <th scope="col">On/Off</th>
                                        <th scope="col">Delete</th>
                                        <th scope="col">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {gameList.map((game, index) => (
                                        game.variant.map((variant, variantIndex) => (
                                            <tr key={`${index}-${variantIndex}`}>
                                                <td>{index * game.variant.length + variantIndex + 1}</td>
                                                <td>{game.Game}</td>
                                                <td>{variant.variant_type}</td>
                                                <td>{lockStatus[variant._id] ? "Hold" : "Live"}</td>
                                                <td>
                                                    <img src={`${img_base_url}${variant.file}`} className="thumbnail_img img-fluid" alt="Game Thumbnail" />
                                                </td>
                                                <td>
                                                    <div className="form-check form-switch">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            checked={lockStatus[variant._id]}
                                                            onChange={(e) => gameLockSubmit(variant._id, game._id, e)}
                                                        />
                                                    </div>
                                                </td>
                                                <td>
                                                    <button className=" game_delete_btn" onClick={() => handleDelete(game._id, variant._id)}>
                                                        <MdDeleteOutline className="icon" />
                                                    </button>
                                                </td>
                                                <td>
                                                    <Link className="bg_blue" to={`/update-game/${game._id}/${variant._id}`}>Edit</Link>
                                                </td>
                                            </tr>
                                        ))
                                    ))}

                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>

            <Modal show={showModal} onHide={handleCloseModal}>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion Game</Modal.Title>
                </Modal.Header>
                <Modal.Body>Are You Sure ... !</Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleConfirmDelete}>
                        Confirm Delete
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );

}

export default GameListComponent
