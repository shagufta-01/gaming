import dayjs from 'dayjs'
import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Swal from 'sweetalert2'
import { img_base_url } from '../../utils/commonApiService'

const AgentDetailsComponent = ({ socket, size }) => {
    const [showTodayData, setShowTodayData] = useState(false);
    const { id } = useParams()
    const adminId = localStorage.getItem("userId")

    const [aadharData, setaadharData] = useState([])
    const [gameData, setGameData] = useState([])
    const [transactionData, setTransactionData] = useState([])
    const [bonusData, setBonusData] = useState([])
    const [pelantyData, setPelantyData] = useState([])
    const [panKYCData, setPanKYCData] = useState([])



    const [todayaadharData, setTodayaadharData] = useState([])
    const [todaygameData, setTodayGameData] = useState([])
    const [todaytransactionData, setTodayTransactionData] = useState([])
    const [todaybonusData, setTodayBonusData] = useState([])
    const [todaypelantyData, setTodayPelantyData] = useState([])
    const [todayPanKYCData, setTodayPanKYCData] = useState([])



    const toggleShowTodayData = () => {
        setShowTodayData(!showTodayData);
    };

    //  ======= SOCKET CALL =============

    useEffect(() => {
        socket.emit("agentActivityDetail", { id, adminId })
    }, [id, adminId, size])


    useEffect(() => {
        socket.on("setagentActivityDetail", (res) => {
            try {
                if (res?.status === false) {
                    Swal.fire({
                        title: error?.msg,
                        icon: "error"
                    });
                }
                setaadharData(res?.allData?.aadharData);
                setGameData(res?.allData?.gameData);
                setTransactionData(res?.allData?.withdrawData)
                setBonusData(res?.allData?.bonusData)
                setPelantyData(res?.allData?.penaltyData)
                setPanKYCData(res?.allData?.panData)


                setTodayaadharData(res?.todayData?.todayAadharData);
                setTodayGameData(res?.todayData?.todayGameData);
                setTodayTransactionData(res?.todayData?.todayWithdrawData)
                setTodayBonusData(res?.todayData?.todayBonusData)
                setTodayPelantyData(res?.todayData?.todayPenaltyData)
                setTodayPanKYCData(res?.todayData?.todayPanData)



            } catch (error) {
                Swal.fire({
                    title: error?.msg,
                    icon: "error"
                });
            }
        });
        return () => {
            socket.off("setagentActivityDetail");
        };
    }, [socket, size]);


    // ==========Kyc Image modal==========
    const [enlargedImageUrl, setEnlargedImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageClick = (imageUrl) => {
        setEnlargedImageUrl(imageUrl);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    // ========= All GAME COUNTING OF MATHES ===========

    const canceledGames = gameData.filter(game => game.Status === "cancelled");
    const completeGames = gameData.filter(game => game.Status === "completed");

    // ============ TODAY GAME COUNTING OF THE MATHES =======
    const todayCanceledGames = todaygameData.filter(game => game.Status === "cancelled")
    const todayCompletedGames = todaygameData.filter(game => game.Status === "completed")


    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Agent Details</h2>
                                        <button onClick={toggleShowTodayData} className='overview_all_btn'>
                                            {showTodayData ? 'Today' : ' All'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* All data */}
                    {showTodayData && (
                        <section>
                            <div className='row'>
                                <div className='col-12'>

                                    <div className="accordion" id="accordionExample">
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="headingOne">
                                                <button className="accordion-button accordion_flex_btns" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">
                                                    <span>  Total Clear Table : {gameData?.length} ||</span> <span className='text-danger'> Total Canceled Table : {canceledGames?.length} || </span>  <span className='text-success'>Total Completed Table : {completeGames?.length}</span>
                                                </button>

                                            </h2>
                                            <div id="collapseOne" className="accordion-collapse collapse show" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">

                                                    <div className="table-responsive">
                                                        {gameData?.length === 0 ? (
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
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {gameData && gameData?.map((game, index) => (
                                                                        <tr key={game._id}>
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
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="headingTwo">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                                                    Total Clear Transaction : {transactionData?.length}
                                                </button>
                                            </h2>
                                            <div id="collapseTwo" className="accordion-collapse collapse" aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {transactionData?.length === 1 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">Id</th>
                                                                        <th scope="col">User Name</th>
                                                                        <th scope="col">Mobile</th>
                                                                        <th scope="col">Type</th>
                                                                        <th scope="col">UPI ID</th>
                                                                        <th scope="col">Amount</th>
                                                                        <th scope="col">Status</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {transactionData && transactionData?.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User_id?._id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User_id?.id}`}> {user?.User_id?.Name}</Link></td>
                                                                            <td>{user?.amount}</td>
                                                                            <td>{user?.Withdraw_type}</td>
                                                                            <td>{user?.upi_id}</td>
                                                                            <td>{user?.amount}</td>

                                                                            <td>{user?.status}</td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="headingThree">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                                                    Total KYC Approve :- {aadharData?.length}
                                                </button>
                                            </h2>
                                            <div id="collapseThree" className="accordion-collapse collapse" aria-labelledby="headingThree" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {aadharData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">Profile Name</th>
                                                                        <th scope="col">Doc Name</th>
                                                                        <th scope="col">Mobile No</th>
                                                                        <th scope="col">Aadhar No</th>
                                                                        <th scope="col">Doc Front Image</th>
                                                                        <th scope="col">Doc Back Image</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {aadharData && aadharData?.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User?.id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User?.id}`}> {user?.User?.Name}</Link></td>
                                                                            <td>{user?.Name}</td>
                                                                            <td>{user?.User?.Phone}</td>
                                                                            <td>{user?.Number}</td>
                                                                            <td>
                                                                                <img
                                                                                    src={`${img_base_url}${user?.front}`}
                                                                                    className='img-fluid thumbnail_img'
                                                                                    onClick={() => handleImageClick(`${img_base_url}${user?.front}`)}
                                                                                />
                                                                            </td>
                                                                            <td>
                                                                                <img
                                                                                    src={`${img_base_url}${user?.back}`}
                                                                                    className='img-fluid thumbnail_img'
                                                                                    onClick={() => handleImageClick(`${img_base_url}${user?.back}`)}
                                                                                />
                                                                            </td>
                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>

                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="headingFour">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseFour" aria-expanded="false" aria-controls="collapseFour">
                                                    Total Bonus Users :- {bonusData?.length}
                                                </button>
                                            </h2>
                                            <div id="collapseFour" className="accordion-collapse collapse" aria-labelledby="headingFour" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {bonusData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">User Name</th>
                                                                        <th scope="col">Amount</th>
                                                                        <th scope="col">Reason</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {bonusData && bonusData.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User_id?._id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User_id?.id}`}> {user?.User_id?.Name}</Link></td>
                                                                            <td>{user?.amount}</td>
                                                                            <td>{user?.txn_msg}</td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>

                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="headingFive">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseFive" aria-expanded="false" aria-controls="collapseFive">
                                                    Total Penalty Users :- {pelantyData?.length}
                                                </button>
                                            </h2>
                                            <div id="collapseFive" className="accordion-collapse collapse" aria-labelledby="headingFive" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {pelantyData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">User Name</th>
                                                                        <th scope="col">Amount</th>
                                                                        <th scope="col">Reason</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {pelantyData && pelantyData.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User_id?._id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User_id?._id}`}> {user?.User_id?.Name}</Link></td>
                                                                            <td>{user?.amount}</td>
                                                                            <td>{user?.txn_msg}</td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="headingSix">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseSix" aria-expanded="false" aria-controls="collapseSix">
                                                    Total PAN KYC Approve :- {panKYCData?.length}
                                                </button>
                                            </h2>
                                            <div id="collapseSix" className="accordion-collapse collapse" aria-labelledby="headingSix" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {panKYCData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">Profile Name</th>
                                                                        <th scope="col">Doc Name</th>
                                                                        <th scope="col">Father Name</th>

                                                                        <th scope="col">Mobile No</th>
                                                                        <th scope="col">PAN No</th>
                                                                        <th scope="col">Doc Image</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {panKYCData && panKYCData?.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User?.id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User?.id}`}> {user?.User?.Name}</Link></td>
                                                                            <td>{user?.Name}</td>
                                                                            <td>{user?.FatherName}</td>

                                                                            <td>{user?.User?.Phone}</td>

                                                                            <td>{user?.Number}</td>
                                                                            <td>
                                                                                <img
                                                                                    src={`${img_base_url}${user?.docs}`}
                                                                                    className='img-fluid thumbnail_img'
                                                                                    onClick={() => handleImageClick(`${img_base_url}${docs}`)}
                                                                                />
                                                                            </td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>

                                    </div>



                                </div>
                            </div>


                        </section>
                    )}

                    {/* today data */}
                    {!showTodayData && (
                        <section className='mt-5'>

                            <div className='row'>
                                <div className='col-12'>
                                    <div className="accordion" id="accordionExample">
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="todayheadingOne">
                                                <button className="accordion-button accordion_flex_btns" type="button" data-bs-toggle="collapse" data-bs-target="#todaycollapseOne" aria-expanded="true" aria-controls="todaycollapseOne">
                                                    <span>Today Clear Table : {todaygameData?.length} ||</span>    <span className='text-danger '> Total Canceled Table :   {todayCanceledGames?.length} || </span> <span className='text-success '>Total Completed Table :{todayCompletedGames?.length} </span>
                                                </button>
                                            </h2>
                                            <div id="todaycollapseOne" className="accordion-collapse collapse show" aria-labelledby="todayheadingOne" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">

                                                    <div className="table-responsive">
                                                        {todaygameData?.length === 0 ? (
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
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {todaygameData && todaygameData.map((game, index) => (
                                                                        <tr key={game._id}>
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
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="todayheadingTwo">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#todaycollapseTwo" aria-expanded="false" aria-controls="todaycollapseTwo">
                                                    Today Clear Transaction : {todaytransactionData?.length}
                                                </button>
                                            </h2>
                                            <div id="todaycollapseTwo" className="accordion-collapse collapse" aria-labelledby="todayheadingTwo" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {todaytransactionData?.length === 1 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">Id</th>
                                                                        <th scope="col">User Name</th>
                                                                        <th scope="col">Mobile</th>
                                                                        <th scope="col">Type</th>
                                                                        <th scope="col">UPI ID</th>
                                                                        <th scope="col">Amount</th>
                                                                        <th scope="col">Status</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {todaytransactionData && todaytransactionData?.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User_id?._id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User_id?.id}`}> {user?.User_id?.Name}</Link></td>
                                                                            <td>{user?.amount}</td>
                                                                            <td>{user?.Withdraw_type}</td>
                                                                            <td>{user?.upi_id}</td>
                                                                            <td>{user?.amount}</td>

                                                                            <td>{user?.status}</td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="todayheadingThree">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#todaycollapseThree" aria-expanded="false" aria-controls="todaycollapseThree">
                                                    Today KYC Approve :- {todayaadharData?.length}
                                                </button>
                                            </h2>
                                            <div id="todaycollapseThree" className="accordion-collapse collapse" aria-labelledby="todayheadingThree" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {todayaadharData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">Profile Name</th>
                                                                        <th scope="col">Doc Name</th>
                                                                        <th scope="col">Mobile No</th>
                                                                        <th scope="col">Aadhar No</th>
                                                                        <th scope="col">Doc Front Image</th>
                                                                        <th scope="col">Doc Back Image</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {todayaadharData && todayaadharData.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User?.id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User?.id}`}> {user?.User?.Name}</Link></td>
                                                                            <td>{user?.Name}</td>
                                                                            <td>{user?.User?.Phone}</td>
                                                                            <td>{user?.Number}</td>
                                                                            <td>
                                                                                <img
                                                                                    src={`${img_base_url}${user?.front}`}
                                                                                    className='img-fluid thumbnail_img'
                                                                                    onClick={() => handleImageClick(`${img_base_url}${user?.front}`)}
                                                                                />
                                                                            </td>
                                                                            <td>
                                                                                <img
                                                                                    src={`${img_base_url}${user?.back}`}
                                                                                    className='img-fluid thumbnail_img'
                                                                                    onClick={() => handleImageClick(`${img_base_url}${user?.back}`)}
                                                                                />
                                                                            </td>
                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>

                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="todayheadingFour">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#todaycollapseFour" aria-expanded="false" aria-controls="todaycollapseFour">
                                                    Today Bonus Users :- {todaybonusData?.length}
                                                </button>
                                            </h2>
                                            <div id="todaycollapseFour" className="accordion-collapse collapse" aria-labelledby="todayheadingFour" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {todaybonusData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">User Name</th>
                                                                        <th scope="col">Amount</th>
                                                                        <th scope="col">Reason</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {todaybonusData && todaybonusData.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User_id?._id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User_id?.id}`}> {user?.User_id?.Name}</Link></td>
                                                                            <td>{user?.amount}</td>
                                                                            <td>{user?.txn_msg}</td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>

                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="todayheadingFive">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#todaycollapseFive" aria-expanded="false" aria-controls="todaycollapseFive">
                                                    Today Penalty Users :- {todaypelantyData?.length}
                                                </button>
                                            </h2>
                                            <div id="todaycollapseFive" className="accordion-collapse collapse" aria-labelledby="todayheadingFive" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {todaypelantyData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">User Name</th>
                                                                        <th scope="col">Amount</th>
                                                                        <th scope="col">Reason</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {todaypelantyData && todaypelantyData.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User_id?._id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User_id?._id}`}> {user?.User_id?.Name}</Link></td>
                                                                            <td>{user?.amount}</td>
                                                                            <td>{user?.txn_msg}</td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>



                                        <div className="accordion-item">
                                            <h2 className="accordion-header" id="todayheadingSix">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#todaycollapseSix" aria-expanded="false" aria-controls="todaycollapseSix">
                                                    Today PAN KYC Approve :- {todayPanKYCData?.length}
                                                </button>
                                            </h2>
                                            <div id="todaycollapseSix" className="accordion-collapse collapse" aria-labelledby="todayheadingSix" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="table-responsive">
                                                        {todayPanKYCData?.length === 0 ? (
                                                            <div className='no_data_found'>
                                                                <p>No data found</p>
                                                            </div>
                                                        ) : (
                                                            <table className="common_table">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">#</th>
                                                                        <th scope="col">User Id</th>
                                                                        <th scope="col">Profile Name</th>
                                                                        <th scope="col">Doc Name</th>
                                                                        <th scope="col">Father Name</th>

                                                                        <th scope="col">Mobile No</th>
                                                                        <th scope="col">PAN No</th>
                                                                        <th scope="col">Doc Image</th>
                                                                        <th scope="col">Date</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {todayPanKYCData && todayPanKYCData?.map((user, index) => (
                                                                        <tr key={index}>
                                                                            <th scope="row">{index + 1}</th>
                                                                            <td>{user?.User?.id}</td>
                                                                            <td> <Link to={`/user-details/${user?.User?.id}`}> {user?.User?.Name}</Link></td>
                                                                            <td>{user?.Name}</td>
                                                                            <td>{user?.FatherName}</td>

                                                                            <td>{user?.User?.Phone}</td>

                                                                            <td>{user?.Number}</td>
                                                                            <td>
                                                                                <img
                                                                                    src={`${img_base_url}${user?.docs}`}
                                                                                    className='img-fluid thumbnail_img'
                                                                                    onClick={() => handleImageClick(`${img_base_url}${docs}`)}
                                                                                />
                                                                            </td>

                                                                            <td style={{ minWidth: "120px" }}>  {dayjs(user?.updatedAt).format(
                                                                                'hh:mm a, MMM DD, YYYY'
                                                                            )}</td>

                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>
                                    </div>



                                </div>
                            </div>


                        </section>
                    )}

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

export default AgentDetailsComponent
