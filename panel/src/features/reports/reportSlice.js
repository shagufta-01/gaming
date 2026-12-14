import { createSlice } from '@reduxjs/toolkit';
import { getAdminReport, getBlockedUserReport, getBonusReport, getDepositReport, getEmegencyChargesReport, getPenaltyReport, getUnBlockedUserReport, getWithdrawReport, getWithdrawaChargesReport, perDayReferalEarning } from './reportAPI';


const initialState = {
    contents: [],
    penaltyContents: [],
    depositContents: [],
    withdrawContents: [],
    reportLoading: false,
    error: null,

    adminAllEarningContent: [],
    isLoadingAdminAllEarning: false,
    errorAdminAllEarning: null,

    blockedUserReportContent: [],
    isLoadingblockedUserReport: false,
    errorblockedUserReport: null,

    unBlockedUserReportContent: [],
    isLoadingunBlockedUserReport: false,
    errorunBlockedUserReport: null,

    withdrawalChargesContent:[],
    isLoadingWithChargesReport:false,
    errorWithdrawalChargesReport:null,

    emergencyChargesContent:[],
    isLoadingEmerChargesReport:false,
    errorEmergencyChargesReport:null,

    perDayReferalEarningContent: [],
    isLoadingPerDayReferalEarning: false,
    errorPerDayReferalEarning: null
}

export const reportSlice = createSlice({
    name: 'reportContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        // =========== BONUS REPORT ===============
        builder.addCase(getBonusReport.pending, (state) => {
            state.reportLoading = true
        })
        builder.addCase(getBonusReport.fulfilled, (state, action) => {
            state.reportLoading = false
            state.contents = action.payload
        })
        builder.addCase(getBonusReport.rejected, (state, action) => {
            state.reportLoading = false
            state.error = action.error.message
        })
        // =========== PENALTY REPORT ===============
        builder.addCase(getPenaltyReport.pending, (state) => {
            state.reportLoading = true
        })
        builder.addCase(getPenaltyReport.fulfilled, (state, action) => {
            state.reportLoading = false
            state.penaltyContents = action.payload
        })
        builder.addCase(getPenaltyReport.rejected, (state, action) => {
            state.reportLoading = false
            state.error = action.error.message
        })
        // =========== DEPOSIT REPORT ===============
        builder.addCase(getDepositReport.pending, (state) => {
            state.reportLoading = true
        })
        builder.addCase(getDepositReport.fulfilled, (state, action) => {
            state.reportLoading = false
            state.depositContents = action.payload
        })
        builder.addCase(getDepositReport.rejected, (state, action) => {
            state.reportLoading = false
            state.error = action.error.message
        })


        // =========== WITHDRAW REPORT ===============
        builder.addCase(getWithdrawReport.pending, (state) => {
            state.reportLoading = true
        })
        builder.addCase(getWithdrawReport.fulfilled, (state, action) => {
            state.reportLoading = false
            state.withdrawContents = action.payload
        })
        builder.addCase(getWithdrawReport.rejected, (state, action) => {
            state.reportLoading = false
            state.error = action.error.message
        })


        // =========== admin earning REPORT ===============
        builder.addCase(getAdminReport.pending, (state) => {
            state.isLoadingAdminAllEarning = true
        })
        builder.addCase(getAdminReport.fulfilled, (state, action) => {
            state.isLoadingAdminAllEarning = false
            state.adminAllEarningContent = action.payload
        })
        builder.addCase(getAdminReport.rejected, (state, action) => {
            state.isLoadingAdminAllEarning = false
            state.errorAdminAllEarning = action.errorAdminAllEarning.message
        })

        // ==========PERDAY REFERAL EARNING =========
        builder.addCase(perDayReferalEarning.pending, (state) => {
            state.isLoadingPerDayReferalEarning = true
        })
        builder.addCase(perDayReferalEarning.fulfilled, (state, action) => {
            state.isLoadingPerDayReferalEarning = false
            state.perDayReferalEarningContent = action.payload
        })
        builder.addCase(perDayReferalEarning.rejected, (state, action) => {
            state.isLoadingPerDayReferalEarning = false
            state.errorPerDayReferalEarning = action.errorPerDayReferalEarning.message
        })

        // =========== Blocked user REPORT ===============
        builder.addCase(getBlockedUserReport.pending, (state) => {
            state.isLoadingblockedUserReport = true
        })
        builder.addCase(getBlockedUserReport.fulfilled, (state, action) => {
            state.isLoadingblockedUserReport = false
            state.blockedUserReportContent = action.payload
        })
        builder.addCase(getBlockedUserReport.rejected, (state, action) => {
            state.isLoadingblockedUserReport = false
            state.errorblockedUserReport = action.errorblockedUserReport.message
        })

        // =========== UnBlocked user REPORT ===============
        builder.addCase(getUnBlockedUserReport.pending, (state) => {
            state.isLoadingunBlockedUserReport = true
        })
        builder.addCase(getUnBlockedUserReport.fulfilled, (state, action) => {
            state.isLoadingunBlockedUserReport = false
            state.unBlockedUserReportContent = action.payload
        })
        builder.addCase(getUnBlockedUserReport.rejected, (state, action) => {
            state.isLoadingunBlockedUserReport = false
            state.errorunBlockedUserReport = action.errorunBlockedUserReport.message
        })
        // =========== WITHDRAWAL CHARGES REPORT ===============
        builder.addCase(getWithdrawaChargesReport.pending, (state) => {
            state.isLoadingWithChargesReport = true
        })
        builder.addCase(getWithdrawaChargesReport.fulfilled, (state, action) => {
            state.isLoadingWithChargesReport = false
            state.withdrawalChargesContent = action.payload
        })
        builder.addCase(getWithdrawaChargesReport.rejected, (state, action) => {
            state.isLoadingWithChargesReport = false
            state.errorWithdrawalChargesReport = action.errorWithdrawalChargesReport.message
        })
        // =========== Emegency CHARGES REPORT ===============
        builder.addCase(getEmegencyChargesReport.pending, (state) => {
            state.isLoadingEmerChargesReport = true
        })
        builder.addCase(getEmegencyChargesReport.fulfilled, (state, action) => {
            state.isLoadingEmerChargesReport = false
            state.emergencyChargesContent = action.payload
        })
        builder.addCase(getEmegencyChargesReport.rejected, (state, action) => {
            state.isLoadingEmerChargesReport = false
            state.errorEmergencyChargesReport = action.errorEmergencyChargesReport.message
        })


    },
})

export default reportSlice.reducer