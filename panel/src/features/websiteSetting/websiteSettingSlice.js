import { createSlice } from '@reduxjs/toolkit';
import { fetchSiteSetting, fetchWebsiteSetting, fetchGatewaySetting, fetchGatewatSettingData } from './websiteSettingAPI';
const initialState = {
  contents: [],
  fetchSettingcontents: [],
  isLoading: false,
  error: null,
}

export const websiteSettingstSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchWebsiteSetting.pending, (state) => {
      state.isLoading = true
    })
    builder.addCase(fetchWebsiteSetting.fulfilled, (state, action) => {
      state.isLoading = false
      state.contents = action.payload
    })
    builder.addCase(fetchWebsiteSetting.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.error.message
    })
    builder.addCase(fetchSiteSetting.pending, (state) => {
      state.isLoading = true
    })
    builder.addCase(fetchSiteSetting.fulfilled, (state, action) => {
      state.isLoading = false
      state.fetchSettingcontents = action.payload
    })
    builder.addCase(fetchSiteSetting.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.error.message
    })

    // gateway
    builder.addCase(fetchGatewaySetting.pending, (state) => {
      state.isLoading = true
    })
    builder.addCase(fetchGatewaySetting.fulfilled, (state, action) => {
      state.isLoading = false
      state.fetchSettingcontents = action.payload
    })
    builder.addCase(fetchGatewaySetting.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.error.message
    })
    // gateway
    builder.addCase(fetchGatewatSettingData.pending, (state) => {
      state.isLoading = true
    })
    builder.addCase(fetchGatewatSettingData.fulfilled, (state, action) => {
      state.isLoading = false
      state.fetchSettingcontents = action.payload
    })
    builder.addCase(fetchGatewatSettingData.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.error.message
    })
  },
})

export default websiteSettingstSlice.reducer