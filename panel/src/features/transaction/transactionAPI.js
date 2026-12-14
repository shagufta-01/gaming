import { createAsyncThunk } from "@reduxjs/toolkit"
import { allDepositHistoryUrl, allWithdrawHistoryUrl, allWithdrawRewuestUrl, allWithdrawReqApprovetUrl, withdrawReqRejectUrl, depositMannualRequest, depositAprroveUrl, withdrawManualAprroveUrl, FailedUTRURL, agentAdminList, agentWiseDataUrl, perDayRecordUrl, withdrawApprovePayWizeUrl, payoutStatusCheckMypayUrl, markAsPassedUrl, withdrawManualAprroveUrlManUrl, dailyReportCardUrl, checkImbStatusUrl, depositAprroveDirectUrl, editAmountDepositUrl } from "../../API"
import { apiSession, apiSessionAlt, apiSessionAlt2 } from "../../utils/commonApiService"


// ======all deposit=============
export const fetchAllDepositeHistory = createAsyncThunk(
  'content/getAllDepositeHistory',
  () => {
    return apiSession(allDepositHistoryUrl())
  }
)
export const fetchDepositAprrove = createAsyncThunk(
  'content/depositAprroved',
  (payload) => {
    return apiSession(depositAprroveUrl(), 'POST', payload)
  }
)

export const editAmountDepositApi = createAsyncThunk(
  'content/editAmountDepositApi',
  (payload) => {
    return apiSession(editAmountDepositUrl(), 'POST', payload)
  }
)
export const fetchDepositAprroveDirect = createAsyncThunk(
  'content/fetchDepositAprroveDirect',
  (payload) => {
    return apiSession(depositAprroveDirectUrl(), 'POST', payload)
  }
)
export const fetchWithdrawalManualAprrove = createAsyncThunk(
  'content/withdrawalAprroved',
  (payload) => {
    return apiSession(withdrawManualAprroveUrl(), 'POST', payload)
  }
)

export const fetchWithdrawalManualAprroveMan = createAsyncThunk(
  'content/fetchWithdrawalManualAprroveMan',
  (payload) => {
    return apiSession(withdrawManualAprroveUrlManUrl(), 'POST', payload)
  }
)


// ======all withdraw=============
export const fetchAllWithdrawHistory = createAsyncThunk(
  'content/getAllWithdrawHistory',
  () => {
    return apiSession(allWithdrawHistoryUrl())
  }
)


// ====== all withdraw request =============
export const fetchAllWithdrawRequest = createAsyncThunk(
  'content/getAllWithdrawRequest',
  (payload) => {
    return apiSession(depositMannualRequest(), payload, "POST")
  }
)

// ======all withdraw request approve=============
export const fetchAllWithdrawReqApprove = createAsyncThunk(
  'content/getAllWithdrawReqApprove',
  (payload) => {

    return apiSession(allWithdrawReqApprovetUrl(payload), 'POST', payload)
  }
)
export const fetchWithdrawalReject = createAsyncThunk(
  'content/fetchWithdrawalReject',
  (payload) => {
    return apiSessionAlt2(withdrawReqRejectUrl(payload), 'PATCH', payload)
  }
)
export const fetchDepositManRequest = createAsyncThunk(
  'content/fetchDepositManRequest',
  (payload) => {
    return apiSessionAlt2(withdrawReqRejectUrl(payload), 'PATCH', payload)
  }
)



export const failedUTRBonus = createAsyncThunk(
  'content/getFailedUTRBonus',
  (payload) => {
    console.log("p", payload)
    return apiSession(FailedUTRURL(payload), 'POST', payload)
  }
)

export const agentAdminListApi = createAsyncThunk(
  'content/agentAdminListApi',
  () => {
    return apiSession(agentAdminList())
  }
)

// export const agentWiseDataApi = createAsyncThunk(
//   'content/agentWiseDataApi',
//   (id) => {
//     return apiSession(agentWiseDataUrl(id))
//   }
// )
export const agentWiseDataApi = createAsyncThunk(
  'content/agentWiseDataApi',
  (params) => {
    return apiSession(agentWiseDataUrl(params));
  }
);


// export const perDayRecordApi = createAsyncThunk(
//   'content/perDayRecordApi',
//   () => {
//     return apiSession(perDayRecordUrl())
//   }
// )
export const perDayRecordApi = createAsyncThunk(
  'content/perDayRecordApi',
  (params) => {
    return apiSession(perDayRecordUrl(params));
  }
);


export const withdrawApprovePayWizeApi = createAsyncThunk(
  'content/withdrawApprovePayWizeApi',
  (payload) => {
    return apiSession(withdrawApprovePayWizeUrl(payload), 'POST', payload)
  }
)

export const payoutStatusCheckMypayApi = createAsyncThunk(
  'content/payoutStatusCheckMypayApi',
  (referenceId) => {
    return apiSession(payoutStatusCheckMypayUrl(referenceId))
  }
)
export const markAsPassedApi = createAsyncThunk(
  'content/markAsPassedApi',
  (referenceId) => {
    return apiSession(markAsPassedUrl(referenceId))
  }
)

export const dailyReportCardApi = createAsyncThunk(
  'content/dailyReportCardApi',
  (payload) => {
    return apiSession(dailyReportCardUrl(payload))
  }
)

export const checkImbStatusApi = createAsyncThunk(
  'transaction/checkImbStatus',
  (payload) => {
    return apiSession(checkImbStatusUrl(), 'POST', payload);
  }
);
