import React from 'react'
import AddNewGameComponent from '../features/gamesList/AddNewGameComponent'
import UpdateGames from '../features/gamesList/UpdateGameComponent'
import UpdateGameComponent from '../features/gamesList/UpdateGameComponent'

const UpdateGame = (props) => {
    return (
        <>
            <UpdateGameComponent {...props} />
        </>
    )
}

export default UpdateGame
