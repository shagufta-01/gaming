import { createAsyncThunk } from "@reduxjs/toolkit"
import { getUserGameHistoryUrl, getUserdepositHistoryUrl, getUserWithdrawHistoryUrl, getUserKycDetailUrl, userReferDetailUrl, getManualWithdrawHistoryUrl, getManualDepositHistoryUrl, getUserWalletHistoryUrl } from "../../API"
import { apiSession } from "../../utils/commonApiService"

export const fetchUserGameHistory = createAsyncThunk(
    'content/fetchUserGameHistory',
    ({ id, limit, page }) => {
        return apiSession(getUserGameHistoryUrl(id, limit, page))
    }
)

export const fetchUserWalletToWalletHistory = createAsyncThunk(
    'content/fetchUserWalletToWalletHistory',
    ({ id, limit, page }) => {
        return apiSession(getUserWalletHistoryUrl(id, limit, page))
    }
)


export const fetchUserDepositHistory = createAsyncThunk(
    'content/fetchUserDepositHistory',
    ({ id, limit, page }) => {
        return apiSession(getUserdepositHistoryUrl(id, limit, page))
    }
)

export const fetchUserWithdrawHistory = createAsyncThunk(
    'content/fetchUserWithdrawHistory',
    ({ id, limit, page }) => {
        return apiSession(getUserWithdrawHistoryUrl(id, limit, page))
    }
)
export const fetchManualWithdrawHistory = createAsyncThunk(
    'content/fetchManualWithdrawHistory',
    ({ id, limit, page }) => {
        return apiSession(getManualWithdrawHistoryUrl(id, limit, page))
    }
)
export const fetchDeposiManualHistory = createAsyncThunk(
    'content/fetchDepositManualHistory',
    ({ id, limit, page }) => {
        return apiSession(getManualDepositHistoryUrl(id, limit, page))
    }
)

//  USER KYC DETAIL 
export const fetchUserKycDetail = createAsyncThunk(
    'content/fetchUserKycDetail',
    (id) => {
        return apiSession(getUserKycDetailUrl(id))
    }
)
export const fetchUserReferalDetail = createAsyncThunk(
    'content/fetchUserReferalDetail',
    (id) => {
        return apiSession(userReferDetailUrl(id))
    }
)