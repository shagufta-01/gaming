import { createSlice } from "@reduxjs/toolkit";
import { addGame, gameList, gameLock, gameUpdate } from "./gameListAPI";
const initialState = {
    contents: [],
    isLoading: false,
    error: null,
    addGameContent: [],
    gameLockContent:[],
    gameUpdateContent:[]

};

export const gameListSlice = createSlice({
    name: "GameListApiContent",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(gameList.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(gameList.fulfilled, (state, action) => {
            state.isLoading = false;
            state.contents = action.payload;
        });
        builder.addCase(gameList.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        // ADD GAME 
        builder.addCase(addGame.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(addGame.fulfilled, (state, action) => {
            state.isLoading = false;
            state.addGameContent = action.payload;
        });
        builder.addCase(addGame.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        // Game Lock 
        builder.addCase(gameLock.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(gameLock.fulfilled, (state, action) => {
            state.isLoading = false;
            state.gameLockContent = action.payload;
        });
        builder.addCase(gameLock.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
        // GAME UPDATE
        builder.addCase(gameUpdate.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(gameUpdate.fulfilled, (state, action) => {
            state.isLoading = false;
            state.gameUpdateContent = action.payload;
        });
        builder.addCase(gameUpdate.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.error.message;
        });
    },
});

export default gameListSlice.reducer;
