import { createSlice } from '@reduxjs/toolkit';

import { fetchUsersDetails } from './userDetailsApi';

const initialState = {
    userDetailsContents: [],
    isLoading: false,
    error: null,
}

export const usersDetails = createSlice({
    name: 'AllUsersDetailsContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        builder.addCase(fetchUsersDetails.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUsersDetails.fulfilled, (state, action) => {
            state.isLoading = false
            state.userDetailsContents = action.payload
        })
        builder.addCase(fetchUsersDetails.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
    },
})

export default usersDetails.reducer