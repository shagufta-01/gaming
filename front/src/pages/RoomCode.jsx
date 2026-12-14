import React from 'react'
import RoomCodeComponent from '../features/roomCode/RoomCodeComponent'

const RoomCode = ({socket}) => {
    return (
        <>
            <RoomCodeComponent socket={socket} />
        </>
    )
}

export default RoomCode
