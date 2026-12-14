

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { perDayRecordApi } from "./transactionAPI";
import ActionTable from "./recordTable";

const PerDayRecordComponent = () => {
  const dispatch = useDispatch();
  const [agentData, setAgentData] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedType, setSelectedType] = useState(""); // 🆕 for dropdown selection

  const formattedStartDate = startDate
    ? new Date(startDate + "T00:00:00.000Z").toISOString()
    : null;
  const formattedEndDate = endDate
    ? new Date(endDate + "T23:59:59.999Z").toISOString()
    : null;
console.log(startDate);
  const calculateTotalForType = (data, type) => {
    let totalAmount = 0;
    let totalCount = 0;

    if (!Array.isArray(data)) return { totalAmount, totalCount };

    for (let section of data) {
      if (section[type]) {
        section[type].forEach((entry) => {
          totalAmount += entry.total || 0;
          totalCount += entry.count || 0;
        });
      }
    }

    return { totalAmount, totalCount };
  };

  const calculateDateWiseTotals = (data, startDate, endDate, type) => {
  if (!data || !startDate || !endDate || !type) return { totalAmount: 0, totalCount: 0 };

  const start = startDate;
  const end = endDate;

  let totalAmount = 0;
  let totalCount = 0;

  // All data sections (0=transactions, 1=commission, 2=referral, 3=game)
  for (let section of data) {
    if (!section[type]) continue;

    for (let row of section[type]) {
      const rowDate = row._id.date; // "2025-11-24"

      if (rowDate >= start && rowDate <= end) {
        totalAmount += row.total || 0;
        totalCount += row.count || 0;
      }
    }
  }

  return { totalAmount, totalCount };
};


useEffect(() => {
  dispatch(
    perDayRecordApi({
      FROM_DATE: formattedStartDate,
      TO_DATE: formattedEndDate,
    })
  ).then((res) => {
    setAgentData(res?.payload?.data);
  });
}, [formattedStartDate, formattedEndDate]);


  return (
    <div className="main_content">
      <div className="container-fluid">
        <section className="mb-3">
          <div className="row">
            <div className="col-md-4">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 col-md-6">
            <div style={{ marginRight: "10px" }}>
              <select
                className="form-select"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="">Select Data Type</option>
                <option value="deposit">Manual Deposit</option>
                <option value="depositGateway">Gateway Deposit</option>
                <option value="withdraw">Withdraw</option>
                <option value="bonus">Bonus</option>
                <option value="penalty">Penalty</option>
                <option value="gameHoldBalance">Game Hold Balance</option>
                <option value="commission">Admin Commission</option>
                <option value="referalEarnings">Referral Earnings</option>
              </select>
            </div>
            {selectedType && (
  <div className="alert alert-success mt-3">
    <h5>Date Range Summary ({startDate} → {endDate}):</h5>

    <div>
      Total Count:{" "}
      {calculateDateWiseTotals(agentData, startDate, endDate, selectedType)
        .totalCount}
    </div>

    <div>
      Total Amount: ₹
      {calculateDateWiseTotals(agentData, startDate, endDate, selectedType)
        .totalAmount.toFixed(2)}
    </div>
  </div>
)}

          </div>
        </section>

        <section>
          <div className="table-responsive Diff_table">
            <ActionTable data={agentData} startDate={startDate} endDate={endDate}  />
          </div>
        </section>
      </div>
    </div>
  );
};

export default PerDayRecordComponent;
