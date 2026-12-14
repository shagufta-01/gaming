import React from 'react'

const MyRecord = () => {
    return (
        <>
            <div className='table-responsive recod_tables_main'>
                <table className="table ">
                    <thead>
                        <tr>
                            <th scope="col">Peroid</th>
                            <th scope="col">Status</th>
                            <th scope="col">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>20240124218</td>
                            <td> <span className='red_text'> Fail</span></td>
                            <td> <span className='red_text'> - ₹100</span></td>
                        </tr>

                        <tr>
                            <td>20240124218</td>
                            <td> <span className='green_text'> Success</span></td>
                            <td> <span className='green_text'> + ₹100</span> </td>
                        </tr>
                        <tr>
                            <td>20240124218</td>
                            <td> <span className='green_text'> Success</span></td>
                            <td> <span className='green_text'> + ₹100</span></td>

                        </tr>

                    </tbody>
                </table>
            </div>
        </>
    )
}

export default MyRecord
