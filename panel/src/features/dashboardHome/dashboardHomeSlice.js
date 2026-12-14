import { createSlice } from '@reduxjs/toolkit';

import { fetchGameOverviewData, fetchUsersOverviewData } from './dashboardHomeApi';

const initialState = {
    gameOverviewDataContent: [],
    userOverviewDataContent: [],
    isLoading: false,
    error: null,
}

export const gameOverviewData = createSlice({
    name: 'GameOverviewContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        //  Commission Overview and Games Overview both in this function
        builder.addCase(fetchGameOverviewData.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchGameOverviewData.fulfilled, (state, action) => {
            state.isLoading = false
            state.gameOverviewDataContent = action.payload
        })
        builder.addCase(fetchGameOverviewData.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ======users OverviewData===========
        builder.addCase(fetchUsersOverviewData.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUsersOverviewData.fulfilled, (state, action) => {
            state.isLoading = false
            state.userOverviewDataContent = action.payload
        })
        builder.addCase(fetchUsersOverviewData.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })


    },
})

export default gameOverviewData.reducer