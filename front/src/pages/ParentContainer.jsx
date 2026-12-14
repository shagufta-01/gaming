import React from 'react'
import RightConntainer from '../components/RightConntainer'
import LeftContainer from '../components/LeftContainer'

const ParentContainer = () => {
    return (
        <>
            <div className='main_parent '>
                <div className='left_right_main_container'>
                    <LeftContainer />

                </div>

            </div>
        </>
    )
}

export default ParentContainer
