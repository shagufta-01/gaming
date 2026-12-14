import React from 'react'

const AllRecord = () => {
    return (
        <>
            <div className='table-responsive recod_tables_main'>
                <table className="table ">
                    <thead>
                        <tr>
                            <th scope="col">Peroid</th>
                            <th scope="col">Price</th>
                            <th scope="col">Number</th>
                            <th scope="col">Color</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>20240124218</td>
                            <td>₹ 100</td>
                            <td>5</td>
                            <td> <div className='table_color red_bg'></div> </td>
                        </tr>

                        <tr>
                            <td>20240124217</td>
                            <td>₹ 4500</td>
                            <td>4</td>
                            <td> <div className='table_color red_bg'></div> </td>
                        </tr>

                        <tr>
                            <td>20240124216</td>
                            <td>₹ 5000</td>
                            <td>9</td>
                            <td> <div className='table_color green_bg'></div> </td>
                        </tr>

                        <tr>
                            <td>20240124215</td>
                            <td>₹ 700</td>
                            <td>0</td>
                            <td> <div className='table_color green_bg'></div> </td>
                        </tr>

                    </tbody>
                </table>
            </div>
        </>
    )
}

export default AllRecord
