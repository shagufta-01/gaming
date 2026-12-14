import React from 'react'
import { Link } from 'react-router-dom'

const NetworkIssue = () => {
    return (
        <>
            <div className='network_issue_card'>
                <img src='/images/opps.png' className='img-fluid' alt='' />
                <h1>No Internet Connection</h1>
                <p>Please check your internet connectivity and try again</p>
                <Link className='' onClick={()=>window.localStorage.reload()}>Retry</Link>
            </div>
        </>
    )
}

export default NetworkIssue
