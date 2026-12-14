import { createSlice } from "@reduxjs/toolkit";
import { getAdminProfile, logOutProfile } from "./headerProfileApi";
const initialState = {
    contents: [],
    isLoading: false,
    error: null,
    logOutProfileContent:[]
};

export const adminProfileSlice = createSlice({
    name: "adminApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {

        // GetAdminProfile Builder
        builder.addCase(getAdminProfile.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(getAdminProfile.fulfilled, (state, action) => {
            state.isLoading = false;
            state.contents = action.payload;
        });
        builder.addCase(getAdminProfile.rejected, (state, action) => {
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

export default adminProfileSlice.reducer;
