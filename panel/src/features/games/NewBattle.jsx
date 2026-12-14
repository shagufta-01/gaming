import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';

const NewBattle = ({ socket, size }) => {
    const id = localStorage.getItem("userId")
    const [searchInput, setSearchInput] = useState('');
    const [filteredGames, setFilteredGames] = useState([]);
    const [isLoading, setIsLoading] = useState(false)

    // =========  HOOKS  =========
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(40)
    const [query, setQuery] = useState('')
    const [newGame, setNewGame] = useState([])
    const [newFilterGame, setNewFilterGame] = useState([])

    const loadMore = () => {
        if (page < newGame?.totalPages) {
            setPage(page + 1);
        }
    }

    useEffect(() => {
        setIsLoading(true)
        socket.emit("allNewGameList", { id, page, _limit, _q: query })
    }, [id, page, _limit, query, size])

    useEffect(() => {
        socket.on('setallNewGameList', (res) => {
            if (res?.status === false) {
                toast.error(res?.msg);
            } else {
                setNewGame(res?.data)
                // setNewFilterGame((prevGames) => [...prevGames, ...res?.data]);
                setIsLoading(false)

            }
        });

        return () => socket.off('setallGameList');
    }, [size, socket]);

    // filter data
    useEffect(() => {
        const filteredGames = newFilterGame?.filter(game =>
            game.Created_by?.Name.toLowerCase().includes(searchInput.toLowerCase()) ||
            (game.Accepetd_By?.Name && game.Accepetd_By?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
            game.Game_Ammount.toString().includes(searchInput) ||
            game.Status.toLowerCase().includes(searchInput.toLowerCase()) ||
            game?.Game_type.toLowerCase().includes(searchInput.toLowerCase()) ||
            (game.Winner?.Name && game.Winner?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
            game._id.toLowerCase().includes(searchInput.toLowerCase()) ||
            dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY').toLowerCase().includes(searchInput.toLowerCase())
        );
        setFilteredGames(filteredGames);
    }, [newFilterGame, searchInput]);

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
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
                                        <h2 className="mb-0">New Games</h2>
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
                            ) : !newGame || newGame.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <table className="common_table">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Game Id</th>
                                            <th scope="col">Creator</th>
                                            <th scope="col">Accepter</th>
                                            <th scope="col">Amount</th>
                                            <th scope="col">Status</th>
                                            <th scope="col">Game Type</th>
                                            <th scope="col">Winner</th>
                                            <th scope="col">Date</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {newGame && newGame.map((game, index) => {
                                            if (game?.Status === 'new') {
                                                return <tr key={game._id}>
                                                    <td>{index + 1}</td>
                                                    <td>{game._id}</td>
                                                    <td>{game?.Created_by?.Name}</td>
                                                    <td>{game?.Accepetd_By?.Name || '-'}</td>
                                                    <td>{game?.Game_Ammount}</td>
                                                    <td>
                                                        <span className={`${game?.Status === "completed" ? 'bg_blue' :
                                                            game?.Status === "running" ? 'bg_green' :
                                                                game?.Status === "conflict" || game?.Status === "cancelled" ? 'bg_red' :
                                                                    'bg_blue'
                                                            }`}>
                                                            {game?.Status}
                                                        </span>
                                                    </td>
                                                    <td>{game?.Game_type}</td>
                                                    <td>{game?.Winner?.Name || '-'}</td>
                                                    <td>{dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
                                                </tr>
                                            }

                                        })
                                        }
                                    </tbody>
                                </table>
                            )}
                        </div>
                        <div className='loadMore_button_div'>
                            {page < newGame?.totalPages && <button onClick={() => loadMore()}>Load More</button>}
                        </div>
                    </section>


                </div>
            </div>
        </>
    )
}

export default NewBattle