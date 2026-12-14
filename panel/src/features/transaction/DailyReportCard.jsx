import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { dailyReportCardApi } from './transactionAPI'

export default function DailyReportCard() {
  const dispatch = useDispatch()
  const [rows, setRows] = useState([])
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 })
  const [loading, setLoading] = useState(false)

  // modal & comparison state
  const [showModal, setShowModal] = useState(false)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [compareResult, setCompareResult] = useState(null)

  // compute per-row values
  const computeValues = (r) => {
    const {
      wonAmount,
      loseAmount,
      totalDeposit,
      totalReferralEarning,
      totalBonus,
      totalCashBack = 0,
      totalWithdrawl,
      totalReferralWalletBalance,
      withdraw_holdbalance,
      hold_balance,
      totalPenalty,
      totalWalletBalance,
    } = r

    const expected =
      (wonAmount - loseAmount) +
      totalDeposit +
      totalReferralEarning +
      totalBonus +
      totalCashBack -
      (totalWithdrawl +
        totalReferralWalletBalance +
        withdraw_holdbalance +
        hold_balance +
        totalPenalty)

    const mismatch = totalWalletBalance - expected
    const adminCommission = loseAmount - wonAmount - totalReferralEarning

    return { mismatch, expected, adminCommission, totalWalletBalance }
  }

  // fetch with current page + limit
  const fetchPage = (page, limit = meta.limit) => {
    setLoading(true)
    dispatch(dailyReportCardApi({ page, limit }))
      .then(res => {
        if (res?.payload?.status) {
          const sorted = [...res.payload.data].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
          )
          setRows(sorted)
          setMeta(res.payload.meta)
          if (sorted.length >= 2) {
            setFromDate(sorted[sorted.length - 1].date)
            setToDate(sorted[0].date)
          }
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPage(meta.page)
    // eslint-disable-next-line
  }, [])

  const { page, limit, totalPages } = meta

  // compare “from” vs “to”
  const handleCompare = () => {
    const rFrom = rows.find(r => r.date === fromDate)
    const rTo = rows.find(r => r.date === toDate)
    if (!rFrom || !rTo) return

    const vFrom = computeValues(rFrom)
    const vTo = computeValues(rTo)

    setCompareResult({
      mismatchDelta: (vTo.mismatch - vFrom.mismatch).toFixed(2),
      adminCommissionDelta: (vTo.adminCommission - vFrom.adminCommission).toFixed(2),
      walletDelta: (vTo.totalWalletBalance - vFrom.totalWalletBalance).toFixed(2)
    })
  }

  return (
    <div className="daily_report_container">
      <h2 className="daily_report_title">Daily Wallet Snapshots</h2>

      <button
        className="daily_report_button"
        onClick={() => setShowModal(true)}
      >
        Compare
      </button>

      {loading ? (
        <div>Loading…</div>
      ) : (
        <>
          <div className="daily_report_table-wrapper">
            <table className="daily_report_table">
              <thead>
                <tr>
                  <th className="daily_report_th">Date</th>
                  <th className="daily_report_th">Wallet Bal.</th>
                  <th className="daily_report_th">Won</th>
                  <th className="daily_report_th">Lost</th>
                  <th className="daily_report_th">Deposit</th>
                  <th className="daily_report_th">Withdraw</th>
                  <th className="daily_report_th">Referral Earn</th>
                  <th className="daily_report_th">Referral Bal.</th>
                  <th className="daily_report_th">Bonus</th>
                  <th className="daily_report_th">Penalty</th>
                  <th className="daily_report_th">Hold</th>
                  <th className="daily_report_th">W/Hold</th>
                  <th className="daily_report_th">Admin Earning</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r._id}>
                    <td className="daily_report_td">
                      {new Date(r.date).toLocaleString()}
                    </td>
                    <td className="daily_report_td">{r.totalWalletBalance.toFixed(2)}</td>
                    <td className="daily_report_td">{r.wonAmount.toLocaleString()}</td>
                    <td className="daily_report_td">{r.loseAmount.toLocaleString()}</td>
                    <td className="daily_report_td">{r.totalDeposit.toLocaleString()}</td>
                    <td className="daily_report_td">{r.totalWithdrawl.toLocaleString()}</td>
                    <td className="daily_report_td">{r.totalReferralEarning.toLocaleString()}</td>
                    <td className="daily_report_td">{r.totalReferralWalletBalance.toLocaleString()}</td>
                    <td className="daily_report_td">{r.totalBonus.toLocaleString()}</td>
                    <td className="daily_report_td">{r.totalPenalty.toLocaleString()}</td>
                    <td className="daily_report_td">{r.hold_balance.toLocaleString()}</td>
                    <td className="daily_report_td">{r.withdraw_holdbalance.toLocaleString()}</td>
                    <td className="daily_report_td">
                      {r.totalAdminEarning.toFixed(2)}
                      <br/>
                      <small>
                        (= {r.loseAmount.toLocaleString()} − {r.wonAmount.toLocaleString()} − {r.totalReferralEarning.toLocaleString()})
                      </small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* records-per-page selector */}
          <div className="daily_report_limit-selector">
            <label>
              Records per page:{' '}
              <select
                className="daily_report_select"
                value={limit}
                onChange={e => fetchPage(1, Number(e.target.value))}
              >
                {[10, 20, 50, 100].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>

          {/* pagination */}
          <div className="daily_report_pagination">
            <button
              className="daily_report_pagination-button"
              disabled={page <= 1}
              onClick={() => fetchPage(page - 1)}
            >
              ◀ Prev
            </button>
            <span>Page {page} of {totalPages}</span>
            <button
              className="daily_report_pagination-button"
              disabled={page >= totalPages}
              onClick={() => fetchPage(page + 1)}
            >
              Next ▶
            </button>
          </div>

          {/* formulas below table */}
          <div className="daily_report_formulas-below">
            <p>
              <strong>Mismatch formula:</strong><br/>
              <code>
                WalletBalance − [ (Won − Lost) + Deposit + ReferralEarning + Bonus + CashBack  
                − (Withdraw + ReferralWallet + WithdrawHoldBalance + HoldBalance + Penalty) ]
              </code>
            </p>
            <p>
              <strong>Admin Commission formula:</strong><br/>
              <code>
                LoseAmount − WonAmount − TotalReferralEarning
              </code>
            </p>
            <p>
              <strong>Wallet Balance check formula:</strong><br/>
              <code>
                (Won − Lost) + Deposit + ReferralEarning + Bonus + CashBack  
                − (Withdraw + ReferralWallet + WithdrawHoldBalance + HoldBalance + Penalty)
              </code>
            </p>
          </div>
        </>
      )}

      {/* Compare modal */}
      {showModal && (
        <div className="daily_report_modal-overlay">
          <div className="daily_report_modal">
            <h3>Compare Snapshots</h3>

            <label>
              From:
              <select
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
              >
                {rows.map(r => (
                  <option key={r._id} value={r.date}>
                    {new Date(r.date).toLocaleString()}
                  </option>
                ))}
              </select>
            </label>

            <label>
              To:
              <select
                value={toDate}
                onChange={e => setToDate(e.target.value)}
              >
                {rows.map(r => (
                  <option key={r._id} value={r.date}>
                    {new Date(r.date).toLocaleString()}
                  </option>
                ))}
              </select>
            </label>

            <div className="daily_report_modal-actions">
              <button className="daily_report_button" onClick={handleCompare}>
                Compare
              </button>
              <button
                className="daily_report_button"
                onClick={() => {
                  setShowModal(false)
                  setCompareResult(null)
                }}
              >
                Close
              </button>
            </div>

            {compareResult && (
              <div className="daily_report_compare-results">
                <p><strong>Δ Mismatch:</strong> {compareResult.mismatchDelta}</p>
                <p><strong>Δ Admin Comm.:</strong> {compareResult.adminCommissionDelta}</p>
                <p><strong>Δ Wallet:</strong> {compareResult.walletDelta}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
