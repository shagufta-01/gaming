import { createSlice } from "@reduxjs/toolkit";
import {fetchUserTransaction} from './transactionApi'
const initialState = {
    userTransactionContent: [],
    userTransLoading: false,
    userTransError: null,
};

export const transactionSlice = createSlice({
    name: "addCaseApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchUserTransaction.pending, (state) => {
            state.userTransLoading = true;
        });
        builder.addCase(fetchUserTransaction.fulfilled, (state, action) => {
            state.userTransLoading = false;
            state.userTransactionContent = action.payload;
        });
        builder.addCase(fetchUserTransaction.rejected, (state, action) => {
            state.userTransLoading = false;
            state.userTransError = action.error.message;
        });
    },
});

export default transactionSlice.reducer;
