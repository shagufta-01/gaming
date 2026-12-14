import { createSlice } from "@reduxjs/toolkit";
import { gameShowCase } from "./gameShowAPI";
const initialState = {
    contents: [],
    isLoading: false,
    error: null,

};

export const gameShowSlice = createSlice({
    name: "showGameApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(gameShowCase.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(gameShowCase.fulfilled, (state, action) => {
            state.isLoading = false;
            state.contents = action.payload;
        });
        builder.addCase(gameShowCase.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });


    },
});

export default gameShowSlice.reducer;
