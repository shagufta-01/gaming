import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate'


const CompletedGamesComponents = ({ socket, size }) => {
    const id = localStorage.getItem("userId")
    // =========  HOOKS  =========
    const [page, setPage] = useState(1)
    const [_limit, setLimit] = useState(500)
    const [query, setQuery] = useState('')
    const [completedGame, setCompletedGame] = useState([])
    const [filteredGames, setFilteredGames] = useState([])
    const [isLoading, setIsLoading] = useState([])
    const [searchInput, setSearchInput] = useState('');

    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    //  ======= SOCKET CALL =============

    useEffect(() => {
        setIsLoading(true)
        socket.emit("allCompletedGameList", { id, page: currentPage + 1, _limit, _q: searchInput })
    }, [id, page, currentPage, _limit, searchInput, size])



    useEffect(() => {
        socket.on("setallCompletedGameList", (res) => {
            if (res?.status == false) {
                toast.error(res?.msg)
            } else {
                setCompletedGame(res?.data)
                setIsLoading(false)
                setTotalPages(res?.totalPages || 1);

            }
        })
    }, [socket, size])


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
                                        <h2 className="mb-0">Completed Games</h2>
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
                            ) : !completedGame || completedGame.length === 0 ? (
                                <div className='no_data_found'>
                                    <p>No data found</p>
                                </div>
                            ) : (
                                <>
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
                                            {completedGame && completedGame.map((game, index) => (
                                                <tr key={game._id}>
                                                    <th scope="row">{currentPage * _limit + index + 1}</th>
                                                    <td>{game._id}</td>
                                                    <td><Link to={`/user-details/${game?.Created_by?._id}`}>{game?.Created_by?.Name}</Link></td>
                                                    <td><Link to={`/user-details/${game?.Accepetd_By?._id}`}>{game?.Accepetd_By?.Name}</Link></td>
                                                    <td>{game?.Game_Ammount}</td>
                                                    <td>
                                                        <span className={`${game?.Status === "completed" ? "bg_green" : ""}`}>
                                                            {game?.Status}
                                                        </span>
                                                    </td>
                                                    <td>{game?.Game_type}</td>
                                                    <td>{game?.Winner?.Name}</td>
                                                    <td>{dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>
                                                    <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
                                                </tr>
                                            ))}

                                        </tbody>
                                    </table>

                                </>
                            )}
                        </div>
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

export default CompletedGamesComponents


// import React, { useEffect, useState } from 'react'
// import { Link } from 'react-router-dom';
// import dayjs from 'dayjs';

// const CompletedGamesComponents = ({ socket, size }) => {
//     const id = localStorage.getItem("userId")
//     // =========  HOOKS  =========
//     const [page, setPage] = useState(1)
//     const [_limit, setLimit] = useState(50)
//     const [query, setQuery] = useState('')
//     const [completedGame, setCompletedGame] = useState([])
//     const [filteredGames, setFilteredGames] = useState([])
//     const [isLoading, setIsLoading] = useState([])

//     const loadMore = () => {
//         if (page < completedGame?.totalPages) {
//             setPage(page + 1);
//         }
//     };

//     //  ======= SOCKET CALL =============

//     useEffect(() => {
//         setIsLoading(true)
//         socket.emit("allCompletedGameList", { id, page, _limit, _q: query })
//     }, [id, page, _limit, query, size])

//     useEffect(() => {
//         socket.on("setallCompletedGameList", (res) => {
//             if (res?.status == false) {
//                 toast.error(res?.msg)
//             } else {
//                 const newData = res?.data;
//                 setCompletedGame(res)
//                 setFilteredGames(prevData => [...prevData, ...newData]);
//                 setIsLoading(false)
//             }
//         })
//     }, [socket, size])

//     return (
//         <>
//             <div className="main_content">
//                 <div className="container-fluid">
//                     <div className="page-header">
//                         <div className="page-block">
//                             <div className="row align-items-center">
//                                 <div className="col-md-12">
//                                     <div className="page-header-title">
//                                         <h2 className="mb-0">Completed Games</h2>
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
//                                             <th scope="col">Action</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody>
//                                         {filteredGames && filteredGames?.length && [...new Set(filteredGames.filter(game => game.Status === "completed").map(game => game._id))].map((gameId, index) => {
//                                             const game = filteredGames.find(game => game._id === gameId && game.Status === "completed");
//                                             return (
//                                                 <tr key={game._id}>
//                                                     <th scope="row">{index + 1}</th>
//                                                     <td>{game._id}</td>
//                                                     <td><Link to={`/user-details/${game?.Created_by?._id}`}>{game?.Created_by?.Name}</Link></td>
//                                                     <td><Link to={`/user-details/${game?.Accepetd_By?._id}`}>{game?.Accepetd_By?.Name}</Link></td>
//                                                     <td>{game?.Game_Ammount}</td>
//                                                     <td>
//                                                         <span className={`${game?.Status === "completed" ? "bg_green" : ""}`}>
//                                                             {game?.Status}
//                                                         </span>
//                                                     </td>
//                                                     <td>{game?.Game_type}</td>
//                                                     <td>{game?.Winner?.Name}</td>
//                                                     <td>{dayjs(game.createdAt).format('hh:mm a, MMM DD, YYYY')}</td>
//                                                     <td><Link to={`/game-details/${game?._id}`} className='bg_green'>View</Link></td>
//                                                 </tr>
//                                             );
//                                         })}

//                                     </tbody>
//                                 </table>
//                             )}
//                         </div>
//                         <div className='loadMore_button_div'>
//                             {page < completedGame?.totalPages && <button onClick={() => loadMore()}>Load More</button>}
//                         </div>
//                     </section>
//                 </div>
//             </div>
//         </>
//     )
// }

// export default CompletedGamesComponents
