import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { imageBaseUrl } from '../../utils/helperFunction'


const CardGameList = ({gameList}) => {
    return (
        <>
         
              <div className='game_details_main'>
                <div className='row'>
                    {gameList && gameList.map((game, index) => (
                        <div className='col-12 col-lg-12 col-md-12 col-sm-12 single_main_game' key={index}>
                            <div className='row'>
                                {game.variant && game.variant.map((variant, variantIndex) => (
                                    !variant.lock && (
                                        <div key={variantIndex} className='col-6 col-lg-6 col-md-6 col-sm-12'>
                                            <div className='landing_page_game_card'>
                                                <h4 className='blinking_text'>{variant?.coming_soon === false ? "Comming Soon" : "Live"}</h4>
                                                <Link onClick={() => localStorage.setItem('gameR', variant.variant_type)} to={variant?.coming_soon ? `/battle/${variant.variant_type}` : "#"} key={variantIndex}>
                                                    <img src={`${imageBaseUrl}${variant.file}`} alt={variant.variant_type} className='img-fluid' />
                                                </Link>
                                            </div>
                                        </div>
                                    )
                                ))}


                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}

export default CardGameList
