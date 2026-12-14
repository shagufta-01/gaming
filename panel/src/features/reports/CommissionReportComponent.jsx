import React from 'react'
import { Link } from 'react-router-dom'

const CommissionReportComponent = () => {
    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Commission Report</h2>
                                        <div className=''>
                                            <div className='form-group'>
                                                <input type="text" className='form-control' placeholder='search' />
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className="table-responsive">
                            <table className="common_table">
                                <thead>
                                    <tr>
                                        <th scope="col">#</th>
                                        <th scope="col">Name</th>
                                        <th scope="col">Mobile</th>
                                        <th scope="col">Amonut</th>
                                        <th scope="col">Reason</th>
                                        <th scope="col">Status (Bonus By)</th>
                                        <th scope="col">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <th scope="row">1</th>
                                        <td><Link to="/user-details">Akash</Link> </td>
                                        <td>8290352791</td>
                                        <td>100</td>
                                        <td> Wrong SS </td>
                                        <td><span className='color_blue'> Bonus by Admin (Manish)</span></td>
                                        <td> 23 Mar 2023</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </>
    )
}

export default CommissionReportComponent
