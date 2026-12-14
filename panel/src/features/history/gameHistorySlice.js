import { createSlice } from '@reduxjs/toolkit';
import { fetchUserGameHistory, fetchUserDepositHistory, fetchUserWithdrawHistory, fetchUserKycDetail, fetchUserReferalDetail, fetchManualWithdrawHistory, fetchDeposiManualHistory, fetchUserWalletToWalletHistory } from './gameHistoryAPI';

const initialState = {
    userGameHistorycontents: [],
    userDepositHistorycontents: [],
    userWithdrawHistorycontents: [],
    manualWithdrawHistorycontents: [],
    depositWithdrawHistorycontents: [],
    userKycDetailContent: [],
    userReferalDetailContent: [],
    userWalletHistorycontents: [],
    isLoading: false,
    error: null,
}

export const userGameHistory = createSlice({
    name: 'UserGameHistorycontent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        // ========Game History=============
        builder.addCase(fetchUserGameHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserGameHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.userGameHistorycontents = action.payload
        })
        builder.addCase(fetchUserGameHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========Game History=============
        builder.addCase(fetchUserWalletToWalletHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserWalletToWalletHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.userWalletHistorycontents = action.payload
        })
        builder.addCase(fetchUserWalletToWalletHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========deposit History=============
        builder.addCase(fetchUserDepositHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserDepositHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.userDepositHistorycontents = action.payload
        })
        builder.addCase(fetchUserDepositHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========withdraw History=============
        builder.addCase(fetchUserWithdrawHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserWithdrawHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.userWithdrawHistorycontents = action.payload
        })
        builder.addCase(fetchUserWithdrawHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========Manual withdraw History=============
        builder.addCase(fetchManualWithdrawHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchManualWithdrawHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.manualWithdrawHistorycontents = action.payload
        })
        builder.addCase(fetchManualWithdrawHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
        // ========Manual Deposit History=============
        builder.addCase(fetchDeposiManualHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchDeposiManualHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.depositWithdrawHistorycontents = action.payload
        })
        builder.addCase(fetchDeposiManualHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========User Kyc Detail=============
        builder.addCase(fetchUserKycDetail.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserKycDetail.fulfilled, (state, action) => {
            state.isLoading = false
            state.userKycDetailContent = action.payload
        })
        builder.addCase(fetchUserKycDetail.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ==========User Referal Detail Histroy ===========
        builder.addCase(fetchUserReferalDetail.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserReferalDetail.fulfilled, (state, action) => {
            state.isLoading = false
            state.userReferalDetailContent = action.payload
        })
        builder.addCase(fetchUserReferalDetail.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
    },
})

export default userGameHistory.reducer