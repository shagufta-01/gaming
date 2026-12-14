import { createSlice } from "@reduxjs/toolkit";
import { battleApi, battleRunningAllApi, battleDelete, acceptBattle, rejectBattle, requestBattle, updateBattle, requestGameTypeBattle,openBattlesAll } from './battleApi';
const initialState = {
    isLoading: false,
    isCrateBattleLoading: false,
    runningBattleLoading: false,
    acceptBattleLoading: false,
    deleteBattleLoading: false,
    openBattleLoading: false,
    battleRequestGameTypeLoading: false,
    battleRequestLoading: false,
    battleRejectLoading: false,
    error: null,
    createBattleContent: [],
    battleRunninAllContent: [],
    battleDeleteContent: [],
    battleAcceptContent: [],
    battleRejectContent: [],
    battleRequestContent: [],
    battleOpenContent: [],
    battleGameTypeRequestContent: [],
    battleUpdateContent: [],
    runningBattleError: '',
    deleteBattleError: ''
};

export const battleSlice = createSlice({
    name: "loginApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // create battle
        builder.addCase(battleApi.pending, (state) => {
            state.isCrateBattleLoading = true;
        });
        builder.addCase(battleApi.fulfilled, (state, action) => {
            state.isCrateBattleLoading = false;
            state.createBattleContent = action.payload;
        });
        builder.addCase(battleApi.rejected, (state, action) => {
            state.isCrateBattleLoading = false;
            state.error = action.error.message;
        });
        //   running battle all
        builder.addCase(battleRunningAllApi.pending, (state) => {
            state.runningBattleLoading = true;
        });
        builder.addCase(battleRunningAllApi.fulfilled, (state, action) => {
            state.runningBattleLoading = false;
            state.battleRunninAllContent = action.payload;
        });
        builder.addCase(battleRunningAllApi.rejected, (state, action) => {
            state.runningBattleLoading = false;
            state.runningBattleError = action.error.message;
        });

        //open all
        builder.addCase(openBattlesAll.pending, (state) => {
            state.openBattleLoading = true;
        });
        builder.addCase(openBattlesAll.fulfilled, (state, action) => {
            state.openBattleLoading = false;
            state.battleOpenContent = action.payload;
        });
        builder.addCase(openBattlesAll.rejected, (state, action) => {
            state.openBattleLoading = false;
            state.runningBattleError = action.error.message;
        });
        // delete battle
        builder.addCase(battleDelete.pending, (state) => {
            state.deleteBattleLoading = true;
        });
        builder.addCase(battleDelete.fulfilled, (state, action) => {
            state.deleteBattleLoading = false;
            state.battleDeleteContent = action.payload;
        });
        builder.addCase(battleDelete.rejected, (state, action) => {
            state.deleteBattleLoading = false;
            state.deleteBattleError = action.error.message;
        });
        // acccept battle
        builder.addCase(acceptBattle.pending, (state) => {
            state.acceptBattleLoading = true;
        });
        builder.addCase(acceptBattle.fulfilled, (state, action) => {
            state.acceptBattleLoading = false;
            state.battleAcceptContent = action.payload;
        });
        builder.addCase(acceptBattle.rejected, (state, action) => {
            state.acceptBattleLoading = false;
            state.error = action.error.message;
        });
        // reject battle
        builder.addCase(rejectBattle.pending, (state) => {
            state.battleRejectLoading = true;
        });
        builder.addCase(rejectBattle.fulfilled, (state, action) => {
            state.battleRejectLoading = false;
            state.battleRejectContent = action.payload;
        });
        builder.addCase(rejectBattle.rejected, (state, action) => {
            state.battleRejectLoading = false;
            state.error = action.error.message;
        });
        // request battle
        builder.addCase(requestBattle.pending, (state) => {
            state.battleRequestLoading = true;
        });
        builder.addCase(requestBattle.fulfilled, (state, action) => {
            state.battleRequestLoading = false;
            state.battleRequestContent = action.payload;
        });
        builder.addCase(requestBattle.rejected, (state, action) => {
            state.battleRequestLoading = false;
            state.error = action.error.message;
        });
        // request battle gametype
        builder.addCase(requestGameTypeBattle.pending, (state) => {
            state.battleRequestGameTypeLoading = true;
        });
        builder.addCase(requestGameTypeBattle.fulfilled, (state, action) => {
            state.battleRequestGameTypeLoading = false;
            state.battleGameTypeRequestContent = action.payload;
        });
        builder.addCase(requestGameTypeBattle.rejected, (state, action) => {
            state.battleRequestGameTypeLoading = false;
            state.error = action.error.message;
        });
        // update battle
        builder.addCase(updateBattle.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(updateBattle.fulfilled, (state, action) => {
            state.isLoading = false;
            state.battleUpdateContent = action.payload;
        });
        builder.addCase(updateBattle.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
    },
});

export default battleSlice.reducer;
