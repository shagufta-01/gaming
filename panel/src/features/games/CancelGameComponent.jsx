import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs';
import Swal from 'sweetalert2';

const CancelGameComponent = ({ socket, size }) => {
    const id = localStorage.getItem("userId")
    const [searchInput, setSearchInput] = useState('');
    const [filteredGames, setFilteredGames] = useState([]);
    const [isLoading, setIsLoading] = useState(false)




    // =========  HOOKS  =========
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(40)
    const [query, setQuery] = useState('')
    const [cancelGames, setCancelGames] = useState([])
    const [completedGame, setCompletedGame] = useState([])
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [totalEntries, setTotalEntries] = useState()
    const [hasMore, setHasMore] = useState(true)






    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };
    //  ======= SOCKET CALL =============


    useEffect(() => {
        setIsLoading(true)
        socket.emit("allCancelledGameList", { id, page, _limit, _q: searchInput })
    }, [id, page, _limit, searchInput, size])

    useEffect(() => {
        socket.on('setallCancelledGameList', (res) => {
            if (res?.status === false) {
                Swal.fire({
                    title: error?.msg,
                    icon: "error"
                });
            } else {
                setFilteredUsers((prevData) => [...prevData, ...res.data]);
                setTotalEntries(res?.totalEntries)
                setCancelGames((prevData) => [...prevData, ...res.data]);
                setIsLoading(false);
                setHasMore(res.data.length === _limit);


                // setUnblockedReport((prevData) => [...prevData, ...res.data]);
                // setTotalEntries(res);
                // setHasMore(res.data.length === _limit);
            }
        });

        return () => socket.off('setallGameList');
    }, [size]);


    // Filter data 
    useEffect(() => {
        const filteredGames = filteredUsers?.filter(game =>
            game.Created_by?.Name?.toLowerCase().includes(searchInput?.toLowerCase()) ||
            (game.Accepetd_By?.Name && game.Accepetd_By?.Name?.toLowerCase().includes(searchInput?.toLowerCase())) ||
            game.Game_Ammount?.toString()?.includes(searchInput) ||
            game.Status?.toLowerCase()?.includes(searchInput?.toLowerCase()) ||
            game?.Game_type.toLowerCase()?.includes(searchInput?.toLowerCase()) ||
            (game.Winner?.Name && game.Winner?.Name?.toLowerCase().includes(searchInput?.toLowerCase())) ||
            game._id?.toLowerCase()?.includes(searchInput?.toLowerCase()) ||
            dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY')?.toLowerCase().includes(searchInput?.toLowerCase())
        );
        setFilteredGames(filteredGames);
    }, [filteredUsers, searchInput]);

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 300);
    }

    const userGroups = filteredUsers.reduce((groups, user) => {
        const userId = user._id;
        if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
            groups[userId] = user;
        }
        return groups;
    }, {});

    const uniqueUsers = Object.values(userGroups);

    uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Cancelled Games</h2>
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
                                        {uniqueUsers && uniqueUsers?.length && [...new Set(uniqueUsers.filter(game => game.Status === "cancelled").map(game => game._id))].map((gameId, index) => {
                                            const game = uniqueUsers.find(game => game._id === gameId && game.Status === "cancelled");
                                            return (
                                                <tr key={game._id}>
                                                    <th scope="row">{index + 1}</th>
                                                    <td>{game?._id}</td>
                                                    <td><Link to={`/user-details/${game?.Created_by?._id}`}>{game?.Created_by?.Name}</Link></td>
                                                    <td><Link to={`/user-details/${game?.Accepetd_By?._id}`}>{game?.Accepetd_By?.Name}</Link></td>
                                                    <td>{game?.Game_Ammount}</td>
                                                    <td>
                                                        <span className={`${game?.Status === "cancelled" ? "bg_red" : ""}`}>
                                                            {game?.Status}
                                                        </span>
                                                    </td>
                                                    <td>{game?.Game_type}</td>
                                                    <td>{dayjs(game?.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
                                                </tr>
                                            );
                                        })}

                                    </tbody>
                                </table>
                            )}

                        </div>
                        {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
                            <div className="text-center">
                                <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    )
}

export default CancelGameComponent
