import {  createSlice } from '@reduxjs/toolkit';
import {fetchUserReferHistory} from './referApi'
const initialState = {
    fetchUserReferContent: [],
    isReferLoading: false,
    userReferError: null,
  }

  export const userReferHistorySlice = createSlice({
    name: 'userReferHistory',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder.addCase(fetchUserReferHistory.pending, (state) => {
        state.isReferLoading = true
      })
      builder.addCase(fetchUserReferHistory.fulfilled, (state, action) => {
        state.isReferLoading = false
        state.fetchUserReferContent = action.payload
      })
      builder.addCase(fetchUserReferHistory.rejected, (state, action) => {
        state.isReferLoading = false
        state.userReferError = action.error.message
      })
    },
  })
  
  export default userReferHistorySlice.reducer