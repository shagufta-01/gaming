import React from 'react'
import { Link } from 'react-router-dom'

const PageNotFound = () => {
    return (
        <>
            <div className='network_issue_card'>
                <img src='/images/opps.png' className='img-fluid' alt='' />
                <h1>Page Not Found</h1>
                <p>Opps !! Something went Wrong. </p>
                <Link className='/'>Go Home</Link>
            </div>
        </>
    )
}

export default PageNotFound
