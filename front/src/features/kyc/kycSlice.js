import { createSlice } from "@reduxjs/toolkit";
import { fetchOffLine, fetchOnlineKyc, fetchOnlineOtpKyc } from "./kycAPI";

const initialState = {
  contents: [],
  onLineKycContent:[],
  kycOtpContent:[],
  isLoading: false,
  error: null,
};

export const kycSlice = createSlice({
  name: "kycApiContent",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // offLineKyc
    builder.addCase(fetchOffLine.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(fetchOffLine.fulfilled, (state, action) => {
      state.isLoading = false;
      state.contents = action.payload;
    });
    builder.addCase(fetchOffLine.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message;
    });
    // onLineKyc
    builder.addCase(fetchOnlineKyc.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(fetchOnlineKyc.fulfilled, (state, action) => {
      state.isLoading = false;
      state.getProfileContent = action.payload;
    });
    builder.addCase(fetchOnlineKyc.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message;
    });
    // OTP KYC
    builder.addCase(fetchOnlineOtpKyc.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(fetchOnlineOtpKyc.fulfilled, (state, action) => {
      state.isLoading = false;
      state.getProfileContent = action.payload;
    });
    builder.addCase(fetchOnlineOtpKyc.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message;
    });
  },
});

export default kycSlice.reducer;
