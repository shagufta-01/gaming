import React, { useEffect, useState } from 'react'
import { MdOutlineKeyboardBackspace } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

const GameRules = ({ socket, liveSize }) => {
    const adminId = localStorage.getItem('udata');
    const [data, setData] = useState([])
    const navigate = useNavigate();


    useEffect(() => {
        socket.emit("updatePageSetting", { adminId })

    }, [adminId, liveSize])

    useEffect(() => {


        socket.on("setupdatePageSetting", (res) => {
            setData(res?.data)
        });
        return () => {
            socket.off("setupdatePageSetting");
        };
    }, [adminId, socket, liveSize])

    return (
        <>
            <div
                className="pages_back_btn_div"
                onClick={() => navigate(-1)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(-1)}
            >
                <MdOutlineKeyboardBackspace className='icon' />  <h2> Game Rules</h2>
            </div>
            <div className='landing_page_main other_page_main'>



                <div className='game_rules_main'>
                    <h3 className='heading' style={{color:"black"}}>Game Rules</h3>
                    <p className='small_para' style={{color:"black"}}>Read all the rules carefully before playing the games.</p>
                    <ul class="nav nav-tabs" id="myTab" role="tablist">
                        <li class="nav-item" role="presentation">
                            <button class="nav-link active" id="game-tab" data-bs-toggle="tab" data-bs-target="#game" type="button" role="tab" aria-controls="game" aria-selected="true">Game</button>
                        </li>
                        {/* <li class="nav-item" role="presentation">
                            <button class="nav-link" id="deposit-tab" data-bs-toggle="tab" data-bs-target="#deposit" type="button" role="tab" aria-controls="deposit" aria-selected="false">Deposit</button>
                        </li>
                        <li class="nav-item" role="presentation">
                            <button class="nav-link" id="withdrawal-tab" data-bs-toggle="tab" data-bs-target="#withdrawal" type="button" role="tab" aria-controls="withdrawal" aria-selected="false">Withdrawal</button>
                        </li>
                        <li class="nav-item" role="presentation">
                            <button class="nav-link" id="refer-tab" data-bs-toggle="tab" data-bs-target="#refer" type="button" role="tab" aria-controls="refer" aria-selected="false">Refer</button>
                        </li> */}


                    </ul>
                    <div class="tab-content" id="myTabContent">
                        <div class="tab-pane fade show active" id="game" role="tabpanel" aria-labelledby="game-tab">
                            <div className='rules_para_main'>
                                <h4 style={{color:"black"}}>Game Rule</h4>
                                <p className='small_para' style={{color:"black"}}
                                    dangerouslySetInnerHTML={{
                                        __html: data?.gameRulesDesc,
                                    }}
                                />
                            </div>
                        </div>
                        <div class="tab-pane fade" id="deposit" role="tabpanel" aria-labelledby="deposit-tab">
                            <div className='rules_para_main'>
                                <h4>Deposit Rule</h4>
                                <p className='small_para'
                                    dangerouslySetInnerHTML={{
                                        __html: data?.depositDesc,
                                    }}
                                />

                            </div>
                        </div>
                        <div class="tab-pane fade" id="withdrawal" role="tabpanel" aria-labelledby="withdrawal-tab">
                            <div className='rules_para_main'>
                                <h4>Withdrawal Rule</h4>
                                <p className='small_para'
                                    dangerouslySetInnerHTML={{
                                        __html: data?.withdrawDesc,
                                    }}
                                />

                            </div>
                        </div>
                        <div class="tab-pane fade" id="refer" role="tabpanel" aria-labelledby="refer-tab">
                            <div className='rules_para_main'>
                                <h4>Refer Rule</h4>
                                <p className='small_para'
                                    dangerouslySetInnerHTML={{
                                        __html: data?.referDesc,
                                    }}
                                />

                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    )
}

export default GameRules
