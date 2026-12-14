import React from 'react'
import './assets/colorgame.css'
import AllRecord from './AllRecord'
import MyRecord from './MyRecord'
const ColorGameMain = () => {
    return (
        <>
            <div className='landing_page_main'>
                <div className='period_count_down_main'>
                    <div className='period_count_down_inner'>
                        <h4>Peroid</h4>
                        <h3>20240124223</h3>
                    </div>
                    <div className='period_count_down_inner'>
                        <h4>Count Down</h4>
                        <h3>01:15</h3>
                    </div>
                </div>

                <div className='color_buttons_main'>
                    <button className='red_bg'>Join Red</button>
                    <button className='green_bg'>Join Green</button>
                </div>

                <div className='color_buttons_main_bottom'>
                    <button className='red_bg'>0</button>
                    <button className='green_bg'>1</button>
                    <button className='red_bg'>2</button>
                    <button className='green_bg'>3</button>
                    <button className='red_bg'>4</button>
                    <button className='green_bg'>5</button>
                    <button className='red_bg'>6</button>
                    <button className='green_bg'>7</button>
                    <button className='red_bg'>8</button>
                    <button className='green_bg'>9</button>
                </div>


                {/* history */}

                <div className='history_main_tabs_div color_game_history_tabs'>
                    <div className='games_main_tabs'>
                        <ul className="nav nav-tabs" id="myTab" role="tablist">
                            <li className="nav-item" role="presentation">
                                <button className="nav-link active" id="Transaction-tab" data-bs-toggle="tab" data-bs-target="#Transaction" type="button" role="tab" aria-controls="Transaction" aria-selected="false">All Record</button>
                            </li>
                            <li className="nav-item" role="presentation">
                                <button className="nav-link " id="refer-tab" data-bs-toggle="tab" data-bs-target="#refer" type="button" role="tab" aria-controls="refer" aria-selected="true">My Record</button>
                            </li>

                        </ul>
                        <div className="tab-content" id="myTabContent">
                            <div className="tab-pane fade show active" id="Transaction" role="tabpanel" aria-labelledby="Transaction-tab">
                                <AllRecord />
                            </div>
                            <div className="tab-pane fade show" id="refer" role="tabpanel" aria-labelledby="refer-tab">
                                <MyRecord />
                            </div>

                        </div>
                    </div>
                </div>

            </div>
        </>
    )
}

export default ColorGameMain
