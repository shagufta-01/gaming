import {  createSlice } from '@reduxjs/toolkit';
import {fetchExhangeWallet} from './exchangeWalletApi'
const initialState = {
    fetchExchangeWalletContent: [],
    isLoading: false,
    error: null,
  }

  export const walletExchangeSlice = createSlice({
    name: 'userReferHistory',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder.addCase(fetchExhangeWallet.pending, (state) => {
        state.isLoading = true
      })
      builder.addCase(fetchExhangeWallet.fulfilled, (state, action) => {
        state.isLoading = false
        state.fetchExchangeWalletContent = action.payload
      })
      builder.addCase(fetchExhangeWallet.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.error.message
      })
    },
  })
  
  export default userReferHistorySlice.reducer