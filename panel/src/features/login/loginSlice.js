import {  createSlice } from '@reduxjs/toolkit';
import { fetchAdminLogin } from './loginAPI.JS';
import { fetchAdminFinish } from './loginAPI.JS';

const initialState = {
    contents: [],
    adminFinishContent: [],
    isLoading: false,
    error: null,
  }

  export const adminLoginSlice = createSlice({
    name: 'AdminloginContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // login otp
      builder.addCase(fetchAdminLogin.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchAdminLogin.fulfilled, (state, action) => {
        state.isLoading = false
        state.contents = action.payload
      })
      builder.addCase(fetchAdminLogin.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
      // login finish
      builder.addCase(fetchAdminFinish.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchAdminFinish.fulfilled, (state, action) => {
        state.isLoading = false
        state.adminFinishContent = action.payload
      })
      builder.addCase(fetchAdminFinish.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    },
  })
  
  export default adminLoginSlice.reducer