import { createSlice } from "@reduxjs/toolkit";
import {updateProfile,getProfile, logOutProfile} from './profileAPI';
const initialState = {
  contents: [],
  isLoading: false,
  updateProfileLoading:false,
  updateProfileError:false,
  error: null,
  getProfileContent: [],
  logOutProfileContent:[]
};

export const profileSlice = createSlice({
  name: "loginApiContent",
  initialState,
  reducers: {
    globalProfileData: (state,action) => {
      state.getProfileContent = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(updateProfile.pending, (state) => {
      state.updateProfileLoading = true;
    });
    builder.addCase(updateProfile.fulfilled, (state, action) => {
      state.updateProfileLoading = false;
      state.contents = action.payload;
    });
    builder.addCase(updateProfile.rejected, (state, action) => {
      state.updateProfileLoading = false;
      state.updateProfileError = action.error.message;
    });
    // GetProfile Builder
    builder.addCase(getProfile.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(getProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      state.getProfileContent = action.payload;
    });
    builder.addCase(getProfile.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message;
    });
    // logOut Builder
    builder.addCase(logOutProfile.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(logOutProfile.fulfilled, (state, action) => {
      state.isLoading = false;
      state.getProfileContent = action.payload;
    });
    builder.addCase(logOutProfile.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message;
    });
  },
});

export const { globalProfileData } = profileSlice.actions

export default profileSlice.reducer;
