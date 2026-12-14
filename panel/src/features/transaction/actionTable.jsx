import React from 'react';

const ActionTable = ({ data }) => {
//   const { deposit, withdraw, bonus, penalty } = data;

  const uniqueDates = data && Array.from(new Set([
    ...data?.deposit?.map(item => item._id.date),
    ...data?.withdraw?.map(item => item._id.date),
    ...data?.bonus?.map(item => item._id.date),
    ...data?.penalty?.map(item => item._id.date)
  ])).sort((a, b) => new Date(b) - new Date(a));

  const tableData = uniqueDates?.map((date, index) => {
    const depositData = data?.deposit.find(item => item._id.date === date) || { total: 0, count: 0 };
    const withdrawData = data?.withdraw.find(item => item._id.date === date) || { total: 0, count: 0 };
    const bonusData = data?.bonus.find(item => item._id.date === date) || { total: 0, count: 0 };
    const penaltyData = data?.penalty.find(item => item._id.date === date) || { total: 0, count: 0 };

    return {
      srNo: index + 1,
      date,
      deposit: depositData,
      withdraw: withdrawData,
      bonus: bonusData,
      penalty: penaltyData,
    };
  });

  return (
    <table className="common_table" border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col" colSpan="2">Deposit</th>
          <th scope="col" colSpan="2">Withdrawal</th>
          <th scope="col" colSpan="2">Bonus</th>
          <th scope="col" colSpan="2">Penalty</th>
        </tr>
      </thead>
      <tbody>
        {tableData?.map((row, index) => (
          <tr key={index}>
            <td>{new Date(row.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
            <td>Total : {row.deposit.count}</td>
            <td>Amount : {row.deposit.total}</td>
            <td>Total : {row.withdraw.count}</td>
            <td>Amount : {row.withdraw.total}</td>
            <td>Total : {row.bonus.count}</td>
            <td>Amount : {row.bonus.total}</td>
            <td>Total : {row.penalty.count}</td>
            <td>Amount : {row.penalty.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default ActionTable;
