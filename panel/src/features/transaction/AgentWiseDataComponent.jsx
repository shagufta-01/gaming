// import React, { useEffect, useState } from 'react';
// import { useDispatch } from 'react-redux';
// import { agentAdminListApi, agentWiseDataApi } from './transactionAPI';
// import ActionTable from './actionTable';
// import { CSVLink } from 'react-csv';

// const AgentWiseDataComponent = () => {
//     const dispatch = useDispatch();
//     const [agent, setAgent] = useState([])
//     const [agentId, setAgentId] = useState(null);
//     const [agentData, setAgentData] = useState(null);
// const [startDate, setStartDate] = useState('');
// const [endDate, setEndDate] = useState('');

//  const handleStartDateChange = (event) => {
//         setStartDate(event.target.value);
//     };

//     const handleEndDateChange = (event) => {
//         setEndDate(event.target.value);
//     };

//     useEffect(() => {
//         dispatch(agentAdminListApi()).then((res) => {
//             setAgent(res.payload?.data)
//             setAgentId(res.payload?.data[0]?.id)
//         })
//     }, []);

//     const handleAgent = (e) => {
//         setAgentId(e.target.value)
//     }

//     useEffect(() => {
//         if (agentId) {
//             dispatch(agentWiseDataApi(agentId)).then((res) => {
//                 console.log(res?.payload);
//                 setAgentData(res?.payload?.data)
//             })
//         }
//     }, [agentId])

//       const exportDataAsCSV = () => {

//         };

//     return (

//         <div className="main_content">
//             <div className="container-fluid">
//                 <div className="page-header">
//                     <div className="page-block">
//                         <div className="row align-items-center">
//                             <div className="col-md-12">
//                                 <div className="page-header-title">
//                                     <h2 className="mb-0">Agent Wise Data</h2>
//                                     <div className='report_flex_div'>
//                                           <div className='page_filter_box_main'>
//                                                                     <div className='row'>
//                                                                         <div className='col-6 col-lg-4 col-md-6 col-sm-4'>
//                                                                             <label className="form-label">Start Date</label>
//                                                                             <div className='form-group'>
//                                                                                 <input type="datetime-local" className='form-control' onChange={handleStartDateChange} />
//                                                                             </div>
//                                                                         </div>
//                                                                         <div className='col-6 col-lg-4 col-md-6 col-sm-4'>
//                                                                             <label className="form-label">End Date</label>
//                                                                             <div className='form-group'>
//                                                                                 <input type="datetime-local" className='form-control' onChange={handleEndDateChange} />
//                                                                             </div>
//                                                                         </div>
//                                                                         <div className='col-lg-4 col-md-6 col-sm-12 mt-4'>
//                                                                             <CSVLink
//                                                                                 filename="admin_earning_report.csv"
//                                                                                 data={exportDataAsCSV()}
//                                                                                 className='overview_all_btn'
//                                                                             >
//                                                                                 Export CSV
//                                                                             </CSVLink>
//                                                                         </div>
//                                                                     </div>
//                                                                 </div>
//                                         <div style={{ marginRight: "10px" }}>
//                                             <select
//                                                 className="form-select"
//                                                 value={agentId} // ✅ controlled value
//                                                 onChange={(e) => handleAgent(e)}
//                                             >
//                                                 <option value="">Select Name</option>
//                                                 {agent?.map((res) => (
//                                                     <option key={res?._id} value={res?._id}>
//                                                         {res?.Name}
//                                                     </option>
//                                                 ))}
//                                             </select>
//                                         </div>

//                                     </div>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//                 <section>

//                     <div className="table-responsive Diff_table">

//                         <ActionTable data={agentData} />
//                     </div>
//                 </section>
//             </div>
//         </div>
//     )
// }

// export default AgentWiseDataComponent

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { agentAdminListApi, agentWiseDataApi } from "./transactionAPI";
import ActionTable from "./actionTable";
import { CSVLink } from "react-csv";
import { useLocation } from "react-router-dom";

const AgentWiseDataComponent = () => {
  const dispatch = useDispatch();
  const [agent, setAgent] = useState([]);
  const [agentId, setAgentId] = useState(null);
  const [agentData, setAgentData] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [totalForSelectedType, setTotalForSelectedType] = useState(0);
  const location = useLocation()
  console.log(location?.search?.split("=")[1]);
  const formattedStartDate = startDate
    ? new Date(startDate).toISOString()
    : null;
  const formattedEndDate = endDate ? new Date(endDate).toISOString() : null;
  const handleStartDateChange = (event) => {
    setStartDate(event.target.value);
  };

  const handleEndDateChange = (event) => {
    setEndDate(event.target.value);
  };

  useEffect(() => {
    dispatch(agentAdminListApi()).then((res) => {
      setAgent(res.payload?.data);
      setAgentId(res.payload?.data[0]?.id);
    });
  }, []);

  const handleAgent = (e) => {
    setAgentId(e.target.value);
  };

  // useEffect(() => {
  //   if (agentId) {
  //     dispatch(
  //       agentWiseDataApi({
  //         id: agentId,
  //         FROM_DATE: formattedStartDate,
  //         TO_DATE: formattedEndDate,
  //       })
  //     ).then((res) => {
  //       setAgentData(res?.payload?.data);
  //     });
  //   }
  // }, [agentId, startDate, endDate]);

  useEffect(() => {
    if (agentId) {
      dispatch(
        agentWiseDataApi({
          id: agentId,
          FROM_DATE: formattedStartDate,
          TO_DATE: formattedEndDate,
        })
      ).then((res) => {
        const data = res?.payload?.data;
        setAgentData(data);
console.log(data?.[selectedType],'data?.[selectedType]');
        // Calculate total for selected type
        if (selectedType && Array.isArray(data?.[selectedType])) {
          const total = data[selectedType].reduce(
            (sum, item) => sum + (item?.total || 0),
            0
          );
          setTotalForSelectedType(total);
        } else {
          setTotalForSelectedType(0);
        }
      });
    }
  }, [agentId, startDate, endDate, selectedType]);

  const exportDataAsCSV = () => {
    if (!agentData || typeof agentData !== "object") return [];

    const { deposit = [], withdraw = [], bonus = [], penalty = [] } = agentData;

    const depositData = deposit.map((item) => ({
      Type: "Deposit",
      Date: item?._id?.date || "N/A",
      TotalAmount: item?.total || 0,
      Count: item?.count || 0,
    }));

    const withdrawData = withdraw.map((item) => ({
      Type: "Withdraw",
      Date: item?._id?.date || "N/A",
      TotalAmount: item?.total || 0,
      Count: item?.count || 0,
    }));

    const bonusData = bonus.map((item) => ({
      Type: "Bonus",
      Date: item?._id?.date || "N/A",
      TotalAmount: item?.total || 0,
      Count: item?.count || 0,
    }));

    const penaltyData = penalty.map((item) => ({
      Type: "Penalty",
      Date: item?._id?.date || "N/A",
      TotalAmount: item?.total || 0,
      Count: item?.count || 0,
    }));

    // Combine all types
    return [...depositData, ...withdrawData, ...bonusData, ...penaltyData];
  };

  return (
    <div className="main_content">
      <div className="container-fluid">
        <div className="page-header">
          <div className="page-block">
            <div className="row align-items-center">
              <div className="col-md-12">
                <div className="page-header-title">
                  <h2 className="mb-0">Agent Wise Data</h2>
                  <div className="report_flex_div">
{/* location?.search?.split("=")[1] */}
                    {/* agent dropdown */}
                    <div style={{ marginRight: "10px" }}>
                      <select
                        className="form-select"
                        value={agentId}
                        onChange={(e) => handleAgent(e)}
                      >
                        <option value="">Select Name</option>
                        {agent?.map((res) => {
                          console.log(res?._id ,location?.search?.split("=")[1]);
                          if(res?._id === location?.search?.split("=")[1]){
return <option key={location?.search?.split("=")[1]} value={location?.search?.split("=")[1]}>
                            {location?.search?.split("=")[1]}
                          </option>
                          }else{
                            return <option key={res?._id} value={res?._id}>
                            {res?.Name}
                          </option>
                          }
                         
})}
                      </select>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 col-md-6">
                <div className="page_filter_box_main">
                  {/* date row */}
                  <div className="row">
                    <div className="col-6 col-lg-4 col-md-6 col-sm-4">
                      <label className="form-label">Start Date</label>
                      <div className="form-group">
                        <input
                          type="date"
                          className="form-control"
                          onChange={handleStartDateChange}
                        />
                      </div>
                    </div>
                    <div className="col-6 col-lg-4 col-md-6 col-sm-4">
                      <label className="form-label">End Date</label>
                      <div className="form-group">
                        <input
                          type="date"
                          className="form-control"
                          onChange={handleEndDateChange}
                        />
                      </div>
                    </div>
                    <div className="col-lg-4 col-md-6 col-sm-12 mt-4">
                      <CSVLink
                        filename="admin_earning_report.csv"
                        data={exportDataAsCSV()}
                        headers={[
                          { label: "Type", key: "Type" },
                          { label: "Date", key: "Date" },
                          { label: "Total Amount", key: "TotalAmount" },
                          { label: "Count", key: "Count" },
                        ]}
                        className="overview_all_btn"
                      >
                        Export CSV
                      </CSVLink>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6 col-md-6">
                {/* filter */}
                <div style={{ marginRight: "10px" }}>
                  <select
                    className="form-select"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                  >
                    <option value="">Select Type</option>
                    <option value="deposit">Deposit</option>
                    <option value="withdraw">Withdraw</option>
                    <option value="bonus">Bonus</option>
                    <option value="penalty">Penalty</option>
                  </select>
                </div>
                {selectedType && (
                  <div className="alert alert-info mt-3">
                    Total{" "}
                    {selectedType.charAt(0).toUpperCase() +
                      selectedType.slice(1)}{" "}
                    Amount: ₹{totalForSelectedType}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <section>
          <div className="table-responsive Diff_table">
            <ActionTable data={agentData} />
          </div>
        </section>
      </div>
    </div>
  );
};

export default AgentWiseDataComponent;
