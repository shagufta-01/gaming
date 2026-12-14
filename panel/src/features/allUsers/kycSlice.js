import { createSlice } from '@reduxjs/toolkit';

import { kycList, approveKyc, rejectKyc } from './kycAPI';

const initialState = {
    contents: [],
    approveKycContent: null,
    rejectKycContent: null,
    isLoading: false,
    error: null,
}

export const kycSlice = createSlice({
    name: 'AllUsersContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        builder.addCase(kycList.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(kycList.fulfilled, (state, action) => {
            state.isLoading = false
            state.contents = action.payload
        })
        builder.addCase(kycList.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // approve kyc
        builder.addCase(approveKyc.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(approveKyc.fulfilled, (state, action) => {
            state.isLoading = false
            state.approveKycContent = action.payload
        })
        builder.addCase(approveKyc.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // reject kyc
        builder.addCase(rejectKyc.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(rejectKyc.fulfilled, (state, action) => {
            state.isLoading = false
            state.rejectKycContent = action.payload
        })
        builder.addCase(rejectKyc.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
    },
})

export default kycSlice.reducer