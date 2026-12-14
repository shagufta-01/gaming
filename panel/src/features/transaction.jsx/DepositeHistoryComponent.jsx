import React, { useState } from 'react';
import { Link } from 'react-router-dom';
const DepositeHistoryComponent = () => {

    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">Deposit History</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>
                        <div className='page_filter_box_main'>
                            <div className='row'>
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-3'>
                                    <label className="form-label">Select Search by</label>
                                    <select className="form-select">
                                        <option value="">Select Search Type</option>
                                        <option value="Name">Name</option>
                                        <option value="Phone">Phone</option>
                                        <option value="Transactionid">Transaction Id</option>
                                        <option value="referenceid">Reference Id</option>
                                        <option value="orderid">Order Id</option>
                                    </select>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-3'>
                                    <label className="form-label">Search</label>
                                    <div className='form-group'>
                                        <input type="text" className='form-control' />
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-3'>
                                    <label className="form-label">Search by status</label>
                                    <select className="form-select">
                                        <option value="">Select Search Type</option>
                                        <option value="Failed">Failed</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Paid">Paid</option>
                                        <option value="CheckIn">CheckIn</option>
                                    </select>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-3'>
                                    <label className="form-label">Search by UTR</label>
                                    <div className='form-group'>
                                        <div className='input_btn_main'>
                                            <input type="text" className='form-control' />
                                            <button className='input_btn'>Search</button>
                                        </div>
                                    </div>
                                </div>
                                <div className='col-lg-4 col-md-6 col-sm-12 mt-3'>
                                    <label className="form-label">Set Limit</label>
                                    <select className="form-select">
                                        <option value="">Set Limit</option>
                                        <option value="10">10</option>
                                        <option value="20">20</option>
                                        <option value="50">50</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="common_table">
                                <thead>
                                    <tr>
                                        <th scope="col">#</th>
                                        <th scope="col">Id</th>
                                        <th scope="col">Order Id</th>
                                        <th scope="col">Mobile</th>
                                        <th scope="col">User Name</th>
                                        <th scope="col">Ref Order ID</th>
                                        <th scope="col">Amount</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Check</th>
                                        <th scope="col">Date</th>
                                        <th scope="col">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <th scope="row">01</th>
                                        <td>66028edc</td>
                                        <td> <span className='color_blue'> 66028edckjgkhjlkj</span></td>
                                        <td>7894456212</td>
                                        <td> <Link to="#"> Akash</Link></td>
                                        <td> <span className='color_blue'> 66028edckjgkhjlkj</span></td>
                                        <td>₹ 100</td>
                                        <td> <span className='bg_blue'>Pending</span></td>
                                        <td>
                                            <span className='bg_green' style={{ whiteSpace: "nowrap" }}>Check Subpaisa</span>
                                        </td>
                                        <td> 24 Mar 2024, 04:58PM</td>
                                        <td> <Link to="/user-invoice" className='bg_green'>View</Link> </td>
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

export default DepositeHistoryComponent
