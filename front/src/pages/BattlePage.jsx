import React from 'react'
import BattlePageComponent from '../features/battlepage/BattlePageComponent'

const BattlePage = ({socket}) => {
    return (
        <>
            <BattlePageComponent socket={socket} />
        </>
    )
}

export default BattlePage
