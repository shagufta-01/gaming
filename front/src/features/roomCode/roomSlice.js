import { createSlice } from "@reduxjs/toolkit";
import { fetchGanerateRoomCode, fetchUserBattle, fetchBattleResult } from './roomApi'
const initialState = {
    userBattleContent: [],
    roomCodeContent: [],
    battleResultContent: [],
    isLoading: false,
    battleResultLoading: false,
    roomCodeLoading: false,
    error: null,
};

export const roomCodeSlice = createSlice({
    name: "addCaseApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchUserBattle.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchUserBattle.fulfilled, (state, action) => {
            state.isLoading = false;
            state.userBattleContent = action.payload;
        });
        builder.addCase(fetchUserBattle.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        builder.addCase(fetchGanerateRoomCode.pending, (state) => {
            state.roomCodeLoading = true;
        });
        builder.addCase(fetchGanerateRoomCode.fulfilled, (state, action) => {
            state.roomCodeLoading = false;
            state.roomCodeContent = action.payload;
        });
        builder.addCase(fetchGanerateRoomCode.rejected, (state, action) => {
            state.roomCodeLoading = false;
            state.error = action.error.message;
        });
        builder.addCase(fetchBattleResult.pending, (state) => {
            state.battleResultLoading = true;
        });
        builder.addCase(fetchBattleResult.fulfilled, (state, action) => {
            state.battleResultLoading = false;
            state.battleResultContent = action.payload;
        });
        builder.addCase(fetchBattleResult.rejected, (state, action) => {
            state.battleResultLoading = false;
            state.error = action.error.message;
        });
    },
});

export default roomCodeSlice.reducer;
