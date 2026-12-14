import dayjs from 'dayjs'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const TDSReportComponents = ({ socket, size }) => {
    const [tdsReport, setTdsReport] = useState([])
    const adminId = localStorage.getItem("userId")


    // =============PAN KYC List============= 
    useEffect(() => {
        socket.emit("adminTdsReport", { adminId });
    }, [adminId, size]);

    useEffect(() => {
        socket.on("setadminTdsReport", (res) => {
            setTdsReport(res.data);
        });
        return () => {
            socket.off("setadminTdsReport");
        };
    }, [socket, adminId]);



    //============= Filtered by date ==============

    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [filteredData, setFilteredData] = useState([])
    const [searchInput, setSearchInput] = useState('');
    const handleStartDateChange = (event) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (event) => {
        setEndDate(event.target.value);
    };

    useEffect(() => {
        const filteredData = tdsReport?.filter(item => {
            const createdAt = dayjs(item.createdAt);
            if (startDate && endDate) {
                return createdAt?.isAfter(startDate) && createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
            } else if (startDate) {
                return createdAt?.isAfter(startDate);
            } else if (endDate) {
                return createdAt.isBefore(endDate) || createdAt.isSame(endDate, 'day');
            }
            return true;
        });

        setFilteredData(filteredData);

    }, [tdsReport, startDate, endDate])

    // ========= FILTER DATA  INPUT SEARCH================/

    let timed
    const handleSearchChange = (e) => {
        clearTimeout(timed)

        timed = setTimeout((e) => {
            let val = e.target.value
            setSearchInput(e.target.value);
        }, 400, e);
    }
    useEffect(() => {
        const filteredBonus = tdsReport?.filter(user =>
            user?.User_id?.Name?.toLowerCase().includes(searchInput.toLowerCase()) ||
            user?.User_id?.Phone?.toString().includes(searchInput.toLowerCase()) ||
            user?.amount?.toString().includes(searchInput.toLowerCase()) ||
            (typeof user?.User_id?.Phone === 'string' && user?.Number.includes(searchInput))

        );
        setFilteredData(filteredBonus);
    }, [tdsReport, searchInput]);



    // ============= EXPORT DATA IN PDF ==============
    const exportDataAsPDF = () => {
        const doc = new jsPDF();

        // Add table header
        doc.text('Referal Report', 10, 10);
        doc.autoTable({
            head: [['#', 'User Id ', 'Name ', ' TDS Amount', 'Date']],
            body: filteredData.map((item, index) => [
                index + 1,
                item?.referralUserName,
                item?.referral_code,
                item?.battleId,
                `${item?.amount}`,
                dayjs(item.createdAt).format('hh:mm a, MMM DD, YYYY')
            ]),

        });

        // Save the PDF
        doc.save('Referal_report.pdf');
    };

    return (
        <>
            <>
                <div className="main_content">
                    <div className="container-fluid">
                        <div className="page-header">
                            <div className="page-block">
                                <div className="row align-items-center">
                                    <div className="col-md-12">
                                        <div className="page-header-title">
                                            <h2 className="mb-0">  TDS Report</h2>
                                            <div className='search_main_div'>
                                                <div className='form-group'>
                                                    <input type="text" className='form-control' placeholder='Search here' onChange={(e) => handleSearchChange(e)} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <section>

                            <div className='page_filter_box_main'>
                                <div className='row'>
                                    <div className='col-lg-4 col-md-6 col-sm-12'>
                                        <label className="form-label">Start Date</label>
                                        <div className='form-group'>
                                            <input type="date" className='form-control' onChange={handleStartDateChange} />
                                        </div>
                                    </div>
                                    <div className='col-lg-4 col-md-6 col-sm-12'>
                                        <label className="form-label">End Date</label>
                                        <div className='form-group'>
                                            <input type="date" className='form-control' onChange={handleEndDateChange} />
                                        </div>
                                    </div>
                                    <div className='col-lg-4 col-md-6 col-sm-12'>
                                        <button className='overview_all_btn mt-4'>Export Data</button>
                                    </div>
                                </div>
                            </div>

                            <div className="table-responsive">
                                {!filteredData || filteredData?.length === 0 ? (
                                    <div className='no_data_found'>
                                        <p>No data found</p>
                                    </div>
                                ) : (
                                    <table className="common_table">
                                        <thead>
                                            <tr>
                                                <th scope="col">#</th>
                                                <th scope="col">User Id</th>
                                                <th scope="col"> Name</th>
                                                <th scope="col">TDS Amount</th>

                                                <th scope="col">Date</th>

                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredData && filteredData.map((data, index) => (
                                                <tr >
                                                    <th scope="row">{index + 1}</th>
                                                    <td>{data?.Earned_Form?._id}</td>
                                                    <td> <Link to={`/user-details/${data?.Earned_Form?._id}`}> {data?.Earned_Form?.Name}</Link></td>
                                                    <td>₹ {data?.deduction}</td>
                                                    <td style={{ minWidth: "120px" }}>  {dayjs(data?.updatedAt).format(
                                                        'hh:mm a, MMM DD, YYYY'
                                                    )}</td>

                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                        </section>
                    </div>
                </div>


            </>
        </>
    )
}

export default TDSReportComponents
