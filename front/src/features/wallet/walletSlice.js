import { createSlice } from "@reduxjs/toolkit";
import {fetchRazWithdrawReq} from './walletApi'
const initialState = {
    reqWithdrawContent: [],
    withdrawLoading: false,
    withdrawError: null,
};

export const walletSlice = createSlice({
    name: "walletApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchRazWithdrawReq.pending, (state) => {
            state.withdrawLoading = true;
        });
        builder.addCase(fetchRazWithdrawReq.fulfilled, (state, action) => {
            state.withdrawLoading = false;
            state.reqWithdrawContent = action.payload;
        });
        builder.addCase(fetchRazWithdrawReq.rejected, (state, action) => {
            state.withdrawLoading = false;
            state.withdrawError = action.error.message;
        });
    },
});

export default walletSlice.reducer;
