import {  createSlice } from '@reduxjs/toolkit';
import { fetchContent } from './feature1Api';
const initialState = {
    contents: [],
    isLoading: false,
    error: null,
  }

  export const contentSlice = createSlice({
    name: 'content',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder.addCase(fetchContent.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchContent.fulfilled, (state, action) => {
        state.isLoading = false
        state.contents = action.payload
      })
      builder.addCase(fetchContent.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    },
  })
  
  export default contentSlice.reducer