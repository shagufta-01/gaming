import {  createSlice } from '@reduxjs/toolkit';
import {fetchLogin,fetchLoginFinish} from './loginAPI.js'
const initialState = {
    contents: [],
    loginFinishContent: [],
    isLoading: false,
    error: null,
  }

  export const loginSlice = createSlice({
    name: 'loginApiContent',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // login otp
      builder.addCase(fetchLogin.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchLogin.fulfilled, (state, action) => {
        state.isLoading = false
        state.contents = action.payload
      })
      builder.addCase(fetchLogin.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
      // login finish
      builder.addCase(fetchLoginFinish.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchLoginFinish.fulfilled, (state, action) => {
        state.isLoading = false
        state.loginFinishContent = action.payload
      })
      builder.addCase(fetchLoginFinish.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    },
  })
  
  export default loginSlice.reducer