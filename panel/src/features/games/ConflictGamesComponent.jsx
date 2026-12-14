import dayjs from 'dayjs'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'
const ConflictGamesComponent = ({ socket, size }) => {
    const id = localStorage.getItem("userId")

    // =========  HOOKS  =========
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(20)
    const [query, setQuery] = useState('')
    const [conflictGame, setConflictGame] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const [filteredGames, setFilteredGames] = useState([]);
    const [isLoading, setIsLoading] = useState(false)



    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("allConflictGameList", { id, page, _limit, _q: query})
    }, [id, page, _limit, query, size])

    useEffect(() => {
        socket.on("setallConflictGameList", (res) => {
            if (res?.Status == false) {
                Swal.fire({
                    title: error?.msg,
                    icon: "error"
                });
            } else {
                setConflictGame(res?.data)
                setIsLoading(false)
            }
        })
    }, [socket, size])
    useEffect(() => {
        const filteredGames = conflictGame?.filter(game =>
            game?.Created_by?.Name?.toLowerCase()?.includes(searchInput.toLowerCase()) ||
            (game?.Accepetd_By?.Name && game.Accepetd_By?.Name?.toLowerCase().includes(searchInput.toLowerCase())) ||
            game?.Game_Ammount.toString()?.includes(searchInput) ||
            game?.Status.toLowerCase()?.includes(searchInput?.toLowerCase()) ||
            game?.Game_type.toLowerCase()?.includes(searchInput?.toLowerCase()) ||
            (game?.Winner?.Name && game.Winner?.Name.toLowerCase()?.includes(searchInput.toLowerCase())) ||
            game._id?.toLowerCase().includes(searchInput.toLowerCase()) ||
            dayjs(game?.createdAt).format('hh:mm a, MMM DD, YYYY')?.toLowerCase().includes(searchInput.toLowerCase())
        );
        setFilteredGames(filteredGames);
    }, [conflictGame, searchInput]);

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
                                        <h2 className="mb-0">Conflict Games</h2>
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
                            ) : !filteredGames || filteredGames.length === 0 ? (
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
                                            <th scope="col">Date</th>
                                            <th scope="col">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredGames && [...new Set(filteredGames.map(game => game._id))].map((gameId, index) => {
                                            const game = filteredGames.find(game => game._id === gameId && game.Status === 'conflict');
                                            return (
                                                <tr key={game?._id}>
                                                    <th scope="row">{index + 1}</th>
                                                    <td>{game?._id}</td>
                                                    <td><Link to={`/user-details/${game?.Created_by?._id}`}>{game?.Created_by?.Name}</Link></td>
                                                    <td><Link to={`/user-details/${game?.Accepetd_By?._id}`}>{game?.Accepetd_By?.Name}</Link></td>
                                                    <td>{game?.Game_Ammount}</td>
                                                    <td><span className='text-danger'>{game?.Status}</span></td>
                                                    <td>{game?.Game_type}</td>
                                                    <td>
                                                        {dayjs(game?.createdAt).format(
                                                            'hh:mm a, MMM DD, YYYY'
                                                        )}
                                                    </td>
                                                    <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
                                                </tr>
                                            );
                                        })}

                                    </tbody>
                                </table>
                            )}

                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default ConflictGamesComponent
