import { createSlice } from "@reduxjs/toolkit";
import { fetchGateWaySetting,fetchWbsiteSetting,fetchUserTotalBattle } from "./commonApi";

const initialState = {
    wenSettingContent: [],
    gatewaySettingContent:[],
    userTotalBattleContent:[],
    isLoading: false,
    error: null,
    withdrawlMethod:""
};

export const commonSlice = createSlice({
    name: "commonSlice",
    initialState,
    reducers: {
        withdrawlMethod: (state, action) => {
          state.withdrawlMethod = action.payload
        },
        settingWebsite: (state, action) => {
          state.wenSettingContent = action.payload
        },
      },
    extraReducers: (builder) => {
        builder.addCase(fetchWbsiteSetting.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchWbsiteSetting.fulfilled, (state, action) => {
            state.isLoading = false;
            state.wenSettingContent = action.payload;
        });
        builder.addCase(fetchWbsiteSetting.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        
        builder.addCase(fetchGateWaySetting.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchGateWaySetting.fulfilled, (state, action) => {
            state.isLoading = false;
            state.gatewaySettingContent = action.payload;
        });
        builder.addCase(fetchGateWaySetting.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        builder.addCase(fetchUserTotalBattle.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(fetchUserTotalBattle.fulfilled, (state, action) => {
            state.isLoading = false;
            state.userTotalBattleContent = action.payload;
        });
        builder.addCase(fetchUserTotalBattle.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });

    },
});

export const { withdrawlMethod,settingWebsite } = commonSlice.actions

export default commonSlice.reducer;
