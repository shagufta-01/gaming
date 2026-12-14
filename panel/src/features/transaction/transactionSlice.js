import { createSlice } from '@reduxjs/toolkit';
import { fetchAllDepositeHistory, fetchAllWithdrawHistory, fetchAllWithdrawReqApprove, fetchAllWithdrawRequest, fetchWithdrawalReject, fetchDepositManRequest, fetchDepositAprrove, fetchWithdrawalManualAprrove,agentAdminListApi, agentWiseDataApi, perDayRecordApi } from './transactionAPI';


const initialState = {
    contents: [],
    allDepositHistoryContent: [],
    isLoadingDeposit: false,
    errorDeposit: null,

    manualDepositAproved: [],
    isLoadingManualDepsit: false,
    errorDepositManual: null,

    manualWithdrawalAproved: [],
    isLoadingManualWithdrawal: false,
    errorWithdrawalManual: null,

    allWithdrawHistoryContent: [],
    isLoadingWithdraw: false,
    errorWithdraw: null,

    allWithdrawRequestContent: [],
    isLoadingWithdrawReq: false,
    errorWithdrawReq: null,

    allWithdrawReqApproveContent: [],
    isLoadingWithdrawReqApprove: false,
    errorWithdrawReqApprove: null,

    withdrawReqCancelContent: [],
    isLoadingWithdrawCancel: false,
    errorWithdrawCancel: null,

    depositMannualReqContent: [],
    isLoadingDepositMannualReq: false,
    errorDepositMannualReq: null,

    agentAdminListContent: [],
    isLoading: false,
    error: null,

    agentWiseDataContent: [],
    isLoading: false,
    error: null,

    perDayRecordContent: [],
    isLoading: false,
    error: null,

    isSound: false,

}

export const allTransactionSlice = createSlice({
    name: 'AllTxnContent',
    initialState,
    reducers: {},
    reducers: {
        isAlert: (state, action) => {
          state.isSound = action.payload
        },
      },
    extraReducers: (builder) => {


        // ================all deposit History================
        builder.addCase(fetchAllDepositeHistory.pending, (state) => {
            state.isLoadingDeposit = true
        })
        builder.addCase(fetchAllDepositeHistory.fulfilled, (state, action) => {
            state.isLoadingDeposit = false
            state.allDepositHistoryContent = action.payload
        })
        builder.addCase(fetchAllDepositeHistory.rejected, (state, action) => {
            state.isLoadingDeposit = false
            state.errorDeposit = action.error.message
        })

        // =========== manual deposit Aprovved ==========
        builder.addCase(fetchDepositAprrove.pending, (state) => {
            state.isLoadingManualDepsit = true
        })
        builder.addCase(fetchDepositAprrove.fulfilled, (state, action) => {
            state.isLoadingManualDepsit = false
            state.manualDepositAproved = action.payload
        })
        builder.addCase(fetchDepositAprrove.rejected, (state, action) => {
            state.isLoadingManualDepsit = false
            state.errorDepositManual = action.error.message
        })
        // =========== manual withdrawal Aprovved ==========
        builder.addCase(fetchWithdrawalManualAprrove.pending, (state) => {
            state.isLoadingManualWithdrawal = true
        })
        builder.addCase(fetchWithdrawalManualAprrove.fulfilled, (state, action) => {
            state.isLoadingManualWithdrawal = false
            state.manualWithdrawalAproved = action.payload
        })
        builder.addCase(fetchWithdrawalManualAprrove.rejected, (state, action) => {
            state.isLoadingManualWithdrawal = false
            state.errorWithdrawalManual = action.error.message
        })

        // ================all withdraw History================
        builder.addCase(fetchAllWithdrawHistory.pending, (state) => {
            state.isLoadingWithdraw = true
        })
        builder.addCase(fetchAllWithdrawHistory.fulfilled, (state, action) => {
            state.isLoadingWithdraw = false
            state.allWithdrawHistoryContent = action.payload
        })
        builder.addCase(fetchAllWithdrawHistory.rejected, (state, action) => {
            state.isLoadingWithdraw = false
            state.errorWithdraw = action.error.message
        })

        // ================all withdraw Request ================
        builder.addCase(fetchAllWithdrawRequest.pending, (state) => {
            state.isLoadingWithdrawReq = true
        })
        builder.addCase(fetchAllWithdrawRequest.fulfilled, (state, action) => {
            state.isLoadingWithdrawReq = false
            state.allWithdrawRequestContent = action.payload
        })
        builder.addCase(fetchAllWithdrawRequest.rejected, (state, action) => {
            state.isLoadingWithdrawReq = false
            state.errorWithdrawReq = action.error.message
        })

        // ================all withdraw Request Approve================
        builder.addCase(fetchAllWithdrawReqApprove.pending, (state) => {
            state.isLoadingWithdrawReqApprove = true
        })
        builder.addCase(fetchAllWithdrawReqApprove.fulfilled, (state, action) => {
            state.isLoadingWithdrawReqApprove = false
            state.allWithdrawReqApproveContent = action.payload
        })
        builder.addCase(fetchAllWithdrawReqApprove.rejected, (state, action) => {
            state.isLoadingWithdrawReqApprove = false
            state.errorWithdrawReqApprove = action.error.message
        })
        // ================all withdraw Request Cancel================
        builder.addCase(fetchWithdrawalReject.pending, (state) => {
            state.isLoadingWithdrawCancel = true
        })
        builder.addCase(fetchWithdrawalReject.fulfilled, (state, action) => {
            state.isLoadingWithdrawReqApprove = false
            state.withdrawReqCancelContent = action.payload
        })
        builder.addCase(fetchWithdrawalReject.rejected, (state, action) => {
            state.isLoadingWithdrawReqApprove = false
            state.errorWithdrawCancel = action.error.message
        })

        // deposit mannual
        builder.addCase(fetchDepositManRequest.pending, (state) => {
            state.isLoadingDepositMannualReq = true
        })
        builder.addCase(fetchDepositManRequest.fulfilled, (state, action) => {
            state.isLoadingDepositMannualReq = false
            state.withdrawReqCancelContent = action.payload
        })
        builder.addCase(fetchDepositManRequest.rejected, (state, action) => {
            state.isLoadingDepositMannualReq = false
            state.errorDepositMannualReq = action.error.message
        })

        builder.addCase(agentAdminListApi.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(agentAdminListApi.fulfilled, (state, action) => {
            state.isLoading = false
            state.agentAdminListContent = action.payload
        })
        builder.addCase(agentAdminListApi.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        builder.addCase(agentWiseDataApi.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(agentWiseDataApi.fulfilled, (state, action) => {
            state.isLoading = false
            state.agentWiseDataContent = action.payload
        })
        builder.addCase(agentWiseDataApi.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        builder.addCase(perDayRecordApi.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(perDayRecordApi.fulfilled, (state, action) => {
            state.isLoading = false
            state.perDayRecordContent = action.payload
        })
        builder.addCase(perDayRecordApi.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
    },
})
export const { isAlert } = allTransactionSlice.actions
export default allTransactionSlice.reducer