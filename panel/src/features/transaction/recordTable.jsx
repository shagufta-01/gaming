import React from 'react';

const RecordTable = ({ data, startDate, endDate }) => {
  // collect all dates from all buckets
  const allDates =
    data &&
    [
      ...(data[0]?.deposit || []).map(item => item._id.date),
      ...(data[0]?.depositGateway || []).map(item => item._id.date),
      ...(data[0]?.withdraw || []).map(item => item._id.date),
      ...(data[0]?.bonus || []).map(item => item._id.date),
      ...(data[0]?.penalty || []).map(item => item._id.date),
      ...(data[0]?.transfer || []).map(item => item._id.date),
      ...(data[0]?.exchange || []).map(item => item._id.date),
      ...(data[1]?.commission || []).map(item => item._id.date),
      ...(data[2]?.referalEarnings || []).map(item => item._id.date),
      ...(data[3]?.gameHoldBalance || []).map(item => item._id.date),
    ];

  // unique + filter by start/end (string compare works for "YYYY-MM-DD")
  let uniqueDates =
    allDates && Array.from(new Set(allDates));

  uniqueDates =
    uniqueDates &&
    uniqueDates
      .filter(date => {
        if (startDate && date < startDate) return false;
        if (endDate && date > endDate) return false;
        return true;
      })
      .sort((a, b) => (a > b ? -1 : 1)); // descending

  const tableData = uniqueDates?.map((date, index) => {
    const depositData =
      data[0]?.deposit.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const depositDataGateway =
      data[0]?.depositGateway.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const withdrawData =
      data[0]?.withdraw.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const bonusData =
      data[0]?.bonus.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const penaltyData =
      data[0]?.penalty.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const transferData =
      data[0]?.transfer.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const exChangeData =
      data[0]?.exchange.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const commissionData =
      data[1]?.commission.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const referalEarningsData =
      data[2]?.referalEarnings.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };
    const gameHoldBalanceData =
      data[3]?.gameHoldBalance.find(item => item._id.date === date) || {
        total: 0,
        count: 0,
      };

    return {
      srNo: index + 1,
      date,
      deposit: depositData,
      depositGateway: depositDataGateway,
      withdraw: withdrawData,
      bonus: bonusData,
      penalty: penaltyData,
      gameHoldBalance: gameHoldBalanceData,
      transfer: transferData,
      exchange: exChangeData,
      commission: commissionData,
      referalEarnings: referalEarningsData,
    };
  });

  return (
    <table
      className="common_table"
      border="1"
      style={{ width: '100%', borderCollapse: 'collapse' }}
    >
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col" colSpan="2">
            Manual Deposit
          </th>
          <th scope="col" colSpan="2">
            Gateway Deposit
          </th>
          <th scope="col" colSpan="2">
            Withdrawal
          </th>
          <th scope="col" colSpan="2">
            Bonus
          </th>
          <th scope="col" colSpan="2">
            Penalty
          </th>
          <th scope="col" colSpan="2">
            Game Hold Balance
          </th>
          <th scope="col" colSpan="2">
            Transfer
          </th>
          <th scope="col" colSpan="2">
            Exchange
          </th>
          <th scope="col" colSpan="2">
            Commission
          </th>
          <th scope="col" colSpan="2">
            Referral
          </th>
        </tr>
      </thead>
      <tbody>
        {tableData?.map((row, index) => (
          <tr key={index}>
            <td>
              {new Date(row.date).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </td>
            <td>Total : {row.deposit.count}</td>
            <td>Amount : {row.deposit.total}</td>
            <td>Total : {row.depositGateway.count}</td>
            <td>Amount : {row.depositGateway.total}</td>
            <td>Total : {row.withdraw.count}</td>
            <td>Amount : {row.withdraw.total}</td>
            <td>Total : {row.bonus.count}</td>
            <td>Amount : {row.bonus.total}</td>
            <td>Total : {row.penalty.count}</td>
            <td>Amount : {row.penalty.total}</td>
            <td>Total : {row.gameHoldBalance.count}</td>
            <td>Amount : {row.gameHoldBalance.total}</td>
            <td>Total : {row.transfer.count}</td>
            <td>Amount : {row.transfer.total}</td>
            <td>Total : {row.exchange.count}</td>
            <td>Amount : {row.exchange.total}</td>
            <td>Total : {row.commission.count}</td>
            <td>Amount : {row.commission.total}</td>
            <td>Total : {row.referalEarnings.count}</td>
            <td>Amount : {row.referalEarnings.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default RecordTable;
