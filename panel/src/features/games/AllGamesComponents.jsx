import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'

import toast from 'react-hot-toast'
import Swal from 'sweetalert2'
import ReactPaginate from 'react-paginate'

const AllGamesComponents = ({ socket, size }) => {
    const id = localStorage.getItem("userId")

    // =========  HOOKS  =========
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(100)
    const [query, setQuery] = useState('')
    const [allGames, setAllGames] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const [isLoading, setIsLoading] = useState(false)
    const [filteredGames, setFilteredGames] = useState([]);
    const [hasMore, setHasMore] = useState(true)
    const [totalEntries, setTotalEntries] = useState()

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const loadMore = () => {
        setPage(prevPage => prevPage + 1);
    };

    //  ======= SOCKET CALL =============

    useEffect(() => {
        setIsLoading(true);
        try {
            socket.emit("allGameList", { id, page: currentPage + 1, _limit, _q: searchInput });
        } catch (error) {
            console.error("Error emitting allGameList:", error);
        }
    }, [id, page, _limit, searchInput, size, socket, currentPage]);



    useEffect(() => {
        try {
            socket.on("setallGameList", (res) => {
                if (res?.status) {
                    // setFilteredGames((prevData) => [...prevData, ...res.data]);
                    // setTotalEntries(res?.totalEntries)
                    setAllGames(res.data);
                    setIsLoading(false);
                    // setHasMore(res.data.length === _limit);
                    setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response


                } else if (res?.status === false) {
                    Swal.fire({
                        title: error?.msg,
                        icon: "error"
                    });
                } else {
                    Swal.fire({
                        title: error?.msg,
                        icon: "error"
                    });
                }
                setIsLoading(false);
            });
        } catch (error) {
            console.error("Error setting setallGameList listener:", error);
        }

        return () => {
            socket.off("setallGameList");
        };
    }, [socket, size, allGames]);

    useEffect(() => {
        socket.on("fetchUserGameHistory", (res) => {
            socket.emit("allGameList", { id, page, _limit, _q: searchInput });

        })
    }, [socket])



    // // Filter data 
    // useEffect(() => {
    //     const filteredGamess = allGames?.filter(game =>
    //         (game.Created_by?.Name && game.Created_by?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
    //         (game.Accepetd_By?.Name && game.Accepetd_By?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
    //         (typeof game.Game_Ammount === 'string' && game.Game_Ammount.includes(searchInput)) ||
    //         (game?.Game_type && game?.Game_type.toLowerCase().includes(searchInput.toLowerCase())) ||
    //         (game.Winner?.Name && game.Winner?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
    //         (game._id && game._id.toLowerCase().includes(searchInput.toLowerCase())) ||
    //         (game.createdAt && dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY').toLowerCase().includes(searchInput.toLowerCase()))
    //     );
    //     setFilteredGames(filteredGamess);
    // }, [allGames, searchInput]);


    // useEffect(() => {
    //     const filteredGamess = allGames?.filter(game => {
    //         const { Name: acceptedByName } = game?.Accepetd_By || '';
    //         const { Name: creatorByName } = game?.Created_by || '';
    //         const { gameId } = game?._id || '';

    //         return (
    //             (acceptedByName && acceptedByName.toLowerCase().includes(searchInput.toLowerCase())) ||
    //             (creatorByName && creatorByName.toLowerCase().includes(searchInput.toLowerCase())) ||
    //             (gameId && gameId.toLowerCase().includes(searchInput.toLowerCase()))
    //         );
    //     });
    //     setHasMore(filteredGamess.length < _limit ? false : true)
    //     setFilteredGames(filteredGamess);
    // }, [searchInput, allGames]);


    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed);
        const val = e.target.value;
        timed = setTimeout(() => {
            setSearchInput(val);
        }, 300);
    }

    const userGroups = filteredGames.reduce((groups, user) => {
        const userId = user._id;
        if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
            groups[userId] = user;
        }
        return groups;
    }, {});

    const uniqueUsers = Object.values(userGroups);

    uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));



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
                                        <h2 className="mb-0">All Games</h2>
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
                            ) : !allGames || allGames.length === 0 ? (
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
                                            <th scope="col">Action by</th>
                                            <th scope="col">Action by Time</th>
                                            <th scope="col">Action</th>

                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allGames && allGames?.map((game, index) => {
                                            return (
                                                <tr key={index}>
                                                    <td>{currentPage * _limit + index + 1}</td>
                                                    <td>{game._id}</td>
                                                    <td><Link to={`/user-details/${game?.Created_by?._id}`}>{game?.Created_by?.Name}</Link></td>
                                                    <td><Link to={`/user-details/${game?.Accepetd_By?._id}`}>{game?.Accepetd_By?.Name}</Link></td>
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
                                                    <td>{game?.action_by?.Name || '-'} {(game?.action_by?.user_type) || ""}</td>
                                                    { }
                                                    <td>{dayjs(game?.actionby_Date).format('hh:mm a, MMM DD, YYYY') === 'Invalid Date' ? '-' : dayjs(game?.actionby_Date).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
                                                </tr>
                                            );
                                        })}

                                    </tbody>
                                </table>
                            )}


                        </div>
                        {/* {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
                            <div className="text-center">
                                <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
                            </div>
                        )} */}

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
                    </section>


                </div>
            </div>
        </>
    )
}

export default AllGamesComponents



// import React, { useEffect, useState } from 'react'
// import { Link } from 'react-router-dom'
// import dayjs from 'dayjs'

// import toast from 'react-hot-toast'
// import Swal from 'sweetalert2'

// const AllGamesComponents = ({ socket, size }) => {
//     const id = localStorage.getItem("userId")

//     // =========  HOOKS  =========
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(150)
//     const [query, setQuery] = useState('')
//     const [allGames, setAllGames] = useState([])
//     const [searchInput, setSearchInput] = useState('');
//     const [isLoading, setIsLoading] = useState(false)
//     const [filteredGames, setFilteredGames] = useState([]);
//     const [hasMore, setHasMore] = useState(true)
//     const [totalEntries, setTotalEntries] = useState()

//     const [currentPage, setCurrentPage] = useState(0);
//     const [totalPages, setTotalPages] = useState(1);
//     const loadMore = () => {
//         setPage(prevPage => prevPage + 1);
//     };

//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         setIsLoading(true);
//         try {
//             socket.emit("allGameList", { id, page, _limit, _q: searchInput });
//         } catch (error) {
//             console.error("Error emitting allGameList:", error);
//         }
//     }, [id, page, _limit, searchInput, size]);



//     useEffect(() => {
//         try {
//             socket.on("setallGameList", (res) => {
//                 if (res?.status) {
//                     setFilteredGames((prevData) => [...prevData, ...res.data]);
//                     setTotalEntries(res?.totalEntries)
//                     setAllGames((prevData) => [...prevData, ...res.data]);
//                     setIsLoading(false);
//                     setHasMore(res.data.length === _limit);
//                     setTotalPages(res?.totalPages || 1); // Ensure totalPages is updated from response


//                 } else if (res?.status === false) {
//                     Swal.fire({
//                         title: error?.msg,
//                         icon: "error"
//                     });
//                 } else {
//                     Swal.fire({
//                         title: error?.msg,
//                         icon: "error"
//                     });
//                 }
//                 setIsLoading(false);
//             });
//         } catch (error) {
//             console.error("Error setting setallGameList listener:", error);
//         }

//         return () => {
//             socket.off("setallGameList");
//         };
//     }, [socket, size, allGames]);

//     useEffect(() => {
//         socket.on("fetchUserGameHistory", (res) => {
//             socket.emit("allGameList", { id, page, _limit, _q: searchInput });

//         })
//     }, [socket])



//     // Filter data
//     useEffect(() => {
//         const filteredGamess = allGames?.filter(game =>
//             (game.Created_by?.Name && game.Created_by?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (game.Accepetd_By?.Name && game.Accepetd_By?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (typeof game.Game_Ammount === 'string' && game.Game_Ammount.includes(searchInput)) ||
//             (game?.Game_type && game?.Game_type.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (game.Winner?.Name && game.Winner?.Name.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (game._id && game._id.toLowerCase().includes(searchInput.toLowerCase())) ||
//             (game.createdAt && dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY').toLowerCase().includes(searchInput.toLowerCase()))
//         );
//         setFilteredGames(filteredGamess);
//     }, [allGames, searchInput]);


//     useEffect(() => {
//         const filteredGamess = allGames?.filter(game => {
//             const { Name: acceptedByName } = game?.Accepetd_By || '';
//             const { Name: creatorByName } = game?.Created_by || '';
//             const { gameId } = game?._id || '';

//             return (
//                 (acceptedByName && acceptedByName.toLowerCase().includes(searchInput.toLowerCase())) ||
//                 (creatorByName && creatorByName.toLowerCase().includes(searchInput.toLowerCase())) ||
//                 (gameId && gameId.toLowerCase().includes(searchInput.toLowerCase()))
//             );
//         });
//         setHasMore(filteredGamess.length < _limit ? false : true)
//         setFilteredGames(filteredGamess);
//     }, [searchInput, allGames]);


//     let timed
//     const handleSearchChange = (e) => {
//         clearTimeout(timed);
//         const val = e.target.value;
//         timed = setTimeout(() => {
//             setSearchInput(val);
//         }, 300);
//     }

//     const userGroups = filteredGames.reduce((groups, user) => {
//         const userId = user._id;
//         if (!groups[userId] || user.updatedAt > groups[userId].updatedAt) {
//             groups[userId] = user;
//         }
//         return groups;
//     }, {});

//     const uniqueUsers = Object.values(userGroups);

//     uniqueUsers.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));




//     return (
//         <>
//             <div className="main_content">
//                 <div className="container-fluid">
//                     <div className="page-header">
//                         <div className="page-block">
//                             <div className="row align-items-center">
//                                 <div className="col-md-12">
//                                     <div className="page-header-title">
//                                         <h2 className="mb-0">All Games</h2>
//                                         <div className='search_main_div'>
//                                             <label className="form-label">Search</label>
//                                             <div className='form-group'>
//                                                 <input type="text" className='form-control' onChange={(e) => handleSearchChange(e)} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                     <section>
//                         <div className="table-responsive">
//                             {isLoading ? (
//                                 <div className='no_data_found'>
//                                     <p>Loading...</p>
//                                 </div>
//                             ) : !filteredGames || filteredGames.length === 0 ? (
//                                 <div className='no_data_found'>
//                                     <p>No data found</p>
//                                 </div>
//                             ) : (
//                                 <table className="common_table">
//                                     <thead>
//                                         <tr>
//                                             <th scope="col">#</th>
//                                             <th scope="col">Game Id</th>
//                                             <th scope="col">Creator</th>
//                                             <th scope="col">Accepter</th>
//                                             <th scope="col">Amount</th>
//                                             <th scope="col">Status</th>
//                                             <th scope="col">Game Type</th>
//                                             <th scope="col">Winner</th>
//                                             <th scope="col">Date</th>
//                                             <th scope="col">Action by</th>
//                                             <th scope="col">Action by Time</th>
//                                             <th scope="col">Action</th>

//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {uniqueUsers && [...new Set(uniqueUsers.map(game => game._id))].map((gameId, index) => {
//                                             const game = uniqueUsers.find(game => game._id === gameId);
//                                             return (
//                                                 <tr key={index}>
//                                                     <td>{index + 1}</td>
//                                                     <td>{game._id}</td>
//                                                     <td><Link to={`/user-details/${game?.Created_by?._id}`}>{game?.Created_by?.Name}</Link></td>
//                                                     <td><Link to={`/user-details/${game?.Accepetd_By?._id}`}>{game?.Accepetd_By?.Name}</Link></td>
//                                                     <td>{game?.Game_Ammount}</td>
//                                                     <td>
//                                                         <span className={`${game?.Status === "completed" ? 'bg_blue' :
//                                                             game?.Status === "running" ? 'bg_green' :
//                                                                 game?.Status === "conflict" || game?.Status === "cancelled" ? 'bg_red' :
//                                                                     'bg_blue'
//                                                             }`}>
//                                                             {game?.Status}

//                                                         </span>
//                                                     </td>
//                                                     <td>{game?.Game_type}</td>
//                                                     <td>{game?.Winner?.Name || '-'}</td>
//                                                     <td>{dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>
//                                                     <td>{game?.action_by?.Name || '-'} {(game?.action_by?.user_type) || ""}</td>
//                                                     { }
//                                                     <td>{dayjs(game?.actionby_Date).format('hh:mm a, MMM DD, YYYY') === 'Invalid Date' ? '-' : dayjs(game?.actionby_Date).format('hh:mm a, MMM DD, YYYY')}</td>
//                                                     <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
//                                                 </tr>
//                                             );
//                                         })}

//                                     </tbody>
//                                 </table>
//                             )}
//                         </div>
//                         {hasMore && !isLoading && uniqueUsers.length < totalEntries && (
//                             <div className="text-center">
//                                 <button disabled={isLoading} className="btn btn-primary mt-3" onClick={loadMore}>{isLoading ? 'Loading' : "Load More"}</button>
//                             </div>
//                         )}
//                     </section>


//                 </div>
//             </div>
//         </>
//     )
// }

// export default AllGamesComponents
