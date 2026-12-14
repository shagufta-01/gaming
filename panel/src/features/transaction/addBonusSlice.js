import { createSlice } from '@reduxjs/toolkit';
import { fetchAddBonus, fetchAddPenalty, fetchUserBonusHistory, fetchUserPenaltyHistory } from './addBonusAPI';


const initialState = {
    contents: [],
    UserBonusContents:[],
    addPenaltyContents:[],
    userPenaltyContents:[],
    isLoading: false,
    error: null,
}

export const addBonusSlice = createSlice({
    name: 'addBonusContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        // =========== Add Bonus and Reasone ===============
        builder.addCase(fetchAddBonus.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchAddBonus.fulfilled, (state, action) => {
            state.isLoading = false
            state.contents = action.payload
        })
        builder.addCase(fetchAddBonus.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
        // ============User Bonus Details  =================
        builder.addCase(fetchUserBonusHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserBonusHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.UserBonusContents = action.payload
        })
        builder.addCase(fetchUserBonusHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========= Add Penalty and Reasone ========================

        builder.addCase(fetchAddPenalty.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchAddPenalty.fulfilled, (state, action) => {
            state.isLoading = false
            state.addPenaltyContents = action.payload
        })
        builder.addCase(fetchAddPenalty.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ========== User Penalty Detail ==========
        builder.addCase(fetchUserPenaltyHistory.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUserPenaltyHistory.fulfilled, (state, action) => {
            state.isLoading = false
            state.userPenaltyContents = action.payload
        })
        builder.addCase(fetchUserPenaltyHistory.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
    },
})

export default addBonusSlice.reducer