import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession } from "../../utils/commonApiService"
import { getBonusReportUrl, getDepositReportUrl, getPenaltyReportUrl, getWithDrawReportUrl, adminAllEarningUrl, blockedUserReportUrl, unBlockedUserReportUrl, perDayReferalEarningUrl, withdrawalChargesReportUrl, emergencyChargesReportUrl } from "../../API"

export const getBonusReport = createAsyncThunk(
    'content/bonusReportUrl',
    (status) => {
        return apiSession(getBonusReportUrl(status))
    }
)
export const getPenaltyReport = createAsyncThunk(
    'content/penaltyReportUrl',
    (status) => {
        return apiSession(getPenaltyReportUrl(status))
    }
)
export const getDepositReport = createAsyncThunk(
    'content/depositReportUrl',
    (status) => {
        return apiSession(getDepositReportUrl(status))
    }
)

export const getWithdrawReport = createAsyncThunk(
    'content/withdrawReportUrl',
    (status) => {
        return apiSession(getWithDrawReportUrl(status))
    }
)
// admin earning report
export const getAdminReport = createAsyncThunk(
    'content/adminearningReport',
    () => {
        return apiSession(adminAllEarningUrl())
    }
)
export const perDayReferalEarning = createAsyncThunk(
    'content/perDayReferalEarning',
    () => {
        return apiSession(perDayReferalEarningUrl())
    }
)

// Blocked user report
export const getBlockedUserReport = createAsyncThunk(
    'content/blockedUserReportUrl',
    () => {
        return apiSession(blockedUserReportUrl())
    }
)


// UnBlocked user report
export const getUnBlockedUserReport = createAsyncThunk(
    'content/unBlockedUserReportUrl',
    () => {
        return apiSession(unBlockedUserReportUrl())
    }
)
// export const getWithdrawaChargesReport = createAsyncThunk(
//     'content/withdrawalChargesReportUrl',
//     () => {
//         return apiSession(withdrawalChargesReportUrl())
//     }
// )

export const getWithdrawaChargesReport = createAsyncThunk(
    'content/withdrawalChargesReport',
    async ({ page,status,_q, FROM_DATE, TO_DATE }) => {
        const url = withdrawalChargesReportUrl(page,status,_q, FROM_DATE, TO_DATE);
        const response = await apiSession(url);
        return response;
    }
);
export const getEmegencyChargesReport = createAsyncThunk(
    'content/emergencyReportUrl',
    async ({ page,status ,_q,FROM_DATE, TO_DATE}) => {
        const url = emergencyChargesReportUrl(page,status,_q,FROM_DATE, TO_DATE)
        const response = await apiSession(url)
        return response
    }
)