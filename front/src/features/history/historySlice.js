import { createSlice } from "@reduxjs/toolkit";
import { fetchGameHistory,fetchUserTransaction } from "../history/historyApi";

const initialState = {
    gameHistoryContent: [],
    isLoading: false,
    error: null,
    userTransactionContent: [],
    userTransLoading: false,
    userTransError: null,
};

export const userHistorySlice = createSlice({
    name: "historyContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchGameHistory.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchGameHistory.fulfilled, (state, action) => {
            state.isLoading = false;
            state.gameHistoryContent = action.payload;
        });
        builder.addCase(fetchGameHistory.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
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

export default userHistorySlice.reducer;
