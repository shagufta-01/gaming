import React, { useEffect, useState } from 'react'
import { MdOutlineKeyboardBackspace } from "react-icons/md";
import { Link, useNavigate } from 'react-router-dom';
import Transaction from '../../pages/Transaction';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';

const HistoryComponent = ({ socket, liveUsers }) => {

    const [historyType, setHistoryType] = useState('transaction');
    const [transHistorAllResponse, setTransHistorAllResponse] = useState();

    const [dataType, setDataType] = useState(null);
    const [PAGE_SIZE, setPAGE_SIZE] = useState(10);
    const [page, setPage] = useState(0);
    const [totalGameData, seTotalGameData] = useState([])
    const [totalTransactionData, seTotalTransactionData] = useState([])
    const [checkApiStatus, setCheckApiStatus] = useState(null)
      const [totalEntries, setTotalEntries] = useState(0);

    const userId = localStorage.getItem('udata');
    const apiData = useSelector(state => state.userHistorySlice);

    const token = localStorage.getItem("access_token");

    useEffect(() => {
        socket.emit('joinUser', token);
    }, [token])


    let payload = {
        id: userId,
        _limit: PAGE_SIZE,
        page,
        type: historyType
    }

    useEffect(() => {
        if (historyType === 'transaction') {
            socket.emit('userTxnHistory', userId, payload);
        }
        if (historyType === 'ludo') {
            socket.emit('userTxnHistory', userId, payload);
        }
        if (historyType === 'deposit') {
            socket.emit('userTxnHistory', userId, payload);
        }
        if (historyType === 'bonus') {
            socket.emit('userTxnHistory', userId, payload);
        }

    }, [historyType, page, liveUsers, checkApiStatus])
    useEffect(() => {
        setTimeout(() => {
            if (historyType === 'transaction') {
                socket.emit('userTxnHistory', userId, payload);
            }
        }, 200);
    }, [liveUsers])

    useEffect(() => {
        if (historyType === 'ludo') {
            socket.on('setUserGameHistory', (res) => {
                let data = res?.data;
                setTransHistorAllResponse(res)
                if (res?.data) {
                      setTotalEntries(res);
 
                    seTotalGameData(prev => [...prev, ...data]);
                }
            })
        }
        if (historyType === 'transaction') {
            socket.on('setUserTxnHistory', (res) => {
                let data = res?.data;
                setTransHistorAllResponse(res)
                if (res?.data) {
                     setTotalEntries(res);
                    seTotalTransactionData(prev => [...prev, ...data]);
                }
            })
        }
    }, [page, historyType]);


    const formatDate = (timestamp) => {
        const date = moment(timestamp);

        const formattedDate = date.format('DD MMM YYYY');

        const formattedTime = date.format('hh:mm A');

        return { formattedDate, formattedTime };
    };


    return (
        <>
            <div className='landing_page_main other_page_main'>
                {/* <div className='pages_back_btn_div' onClick={()=>navigate(-1)}>
                    <Link to="#"><MdOutlineKeyboardBackspace /></Link>
                </div> */}
                <div className='page_heading_div'>
                    <h2>History</h2>
                    <p>You can see your Transaction, Gaming and Referral History here. </p>
                </div>

                <div className='history_main_tabs_div'>
                    <div className='games_main_tabs'>
                        <ul className="nav nav-tabs" id="myTab" role="tablist">
                            <li className="nav-item" role="presentation">
                                <button className="nav-link active" id="Transaction-tab" data-bs-toggle="tab" data-bs-target="#Transaction" type="button" role="tab" aria-controls="Transaction" aria-selected="false" onClick={() => setHistoryType("transaction")}>All</button>
                            </li>
                            {/* <li className="nav-item" role="presentation">
                                <button className="nav-link " id="refer-tab" data-bs-toggle="tab" data-bs-target="#refer" type="button" role="tab" aria-controls="refer" aria-selected="true" onClick={()=>setHistoryType("refer")}>refer</button>
                            </li> */}
                            <li className="nav-item" role="presentation">
                                <button className="nav-link " id="ludo-tab" data-bs-toggle="tab" data-bs-target="#ludo" type="button" role="tab" aria-controls="ludo" aria-selected="true" onClick={() => setHistoryType("ludo")}>Ludo games</button>
                            </li>
                        
                        </ul>
                        <div className="tab-content" id="myTabContent">
                            <div className="tab-pane fade show active" id="Transaction" role="tabpanel" aria-labelledby="Transaction-tab">
                                <Transaction apiData={apiData} formatDate={formatDate} historyType={historyType} setDataType={setDataType} setCheckApiStatus={setCheckApiStatus} page={page} setPage={setPage} totalGameData={totalTransactionData} transHistorAllResponse={transHistorAllResponse} socket={socket}   totalEntries={totalEntries}
                  PAGE_SIZE={PAGE_SIZE} />
                            </div>
                         
                            <div className="tab-pane fade show" id="ludo" role="tabpanel" aria-labelledby="ludo-tab">
                                <Transaction apiData={apiData} formatDate={formatDate} historyType={historyType} setDataType={setDataType} setCheckApiStatus={setCheckApiStatus} page={page} setPage={setPage} totalGameData={totalGameData} transHistorAllResponse={transHistorAllResponse} socket={socket}    totalEntries={totalEntries}
                  PAGE_SIZE={PAGE_SIZE}/>
                            </div>
                          
                        </div>
                    </div>
                </div>


            </div>
        </>
    )
}

export default HistoryComponent
