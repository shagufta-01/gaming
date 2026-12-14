import {  createSlice } from '@reduxjs/toolkit';
import {fetchPanKycSubmit} from './referalApi'
const initialState = {
    panKycContent: [],
    isLoading: false,
    panKycError: null,
  }

  export const userReferalReedemSlice = createSlice({
    name: 'userReferalReedemSliceContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder.addCase(fetchPanKycSubmit.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchPanKycSubmit.fulfilled, (state, action) => {
        state.isLoading = false
        state.panKycContent = action.payload
      })
      builder.addCase(fetchPanKycSubmit.rejected, (state, action) => {
        state.isLoading = false
        state.panKycError = action.error.message
      })
    },
  })
  
  export default userReferalReedemSlice.reducer