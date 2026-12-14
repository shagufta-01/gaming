import { createSlice } from "@reduxjs/toolkit";
import { updateProfile } from "./ProfileAPI.jsx";
const initialState = {
  contents: [],
  isLoading: false,
  error: null,
};

export const ProfileSlice = createSlice({
  name: "loginApiContent",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(updateProfile.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(updateProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      state.contents = action.payload;
    });
    builder.addCase(updateProfile.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message;
    });
  },
});

export default ProfileSlice.reducer;
