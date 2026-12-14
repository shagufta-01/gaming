import { createSlice } from '@reduxjs/toolkit';

import { fetchAllUsers, fetchUsersBlock, fetchUsersDetailsUpdate } from './allUserAPI';

const initialState = {
    contents: [],
    userDetailsUpdateContents: [],
  
    isLoading: false,
    error: null,
}

export const allUsers = createSlice({
    name: 'AllUsersContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        builder.addCase(fetchAllUsers.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchAllUsers.fulfilled, (state, action) => {
            state.isLoading = false
            state.contents = action.payload
        })
        builder.addCase(fetchAllUsers.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ===========User Block=============
        builder.addCase(fetchUsersBlock.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUsersBlock.fulfilled, (state, action) => {
            state.isLoading = false
            state.contents = action.payload
        })
        builder.addCase(fetchUsersBlock.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })

        // ===========User details Update=============
        builder.addCase(fetchUsersDetailsUpdate.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(fetchUsersDetailsUpdate.fulfilled, (state, action) => {
            state.isLoading = false
            state.userDetailsUpdateContents = action.payload
        })
        builder.addCase(fetchUsersDetailsUpdate.rejected, (state, action) => {
            state.isLoading = false
            state.error = action.error.message
        })
      
    },
})

export default allUsers.reducer