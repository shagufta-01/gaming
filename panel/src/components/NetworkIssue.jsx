import React from 'react'
import { Link } from 'react-router-dom'

const NetworkIssue = () => {
    return (
        <>
          <div className='contact_admin_page_main'>
            <div className='contact_admin_page_inner'>
            <img src='/images/No-connection.png' className='img-fluid' alt='' />
                    <h1>No Internet Connection</h1>
                    <p className='mb-4'>Please check your internet connectivity and try again</p>
                    <Link className='' onClick={() => window.localStorage.reload()}>Retry</Link>
            </div>
        </div>
           
        </>
    )
}

export default NetworkIssue
