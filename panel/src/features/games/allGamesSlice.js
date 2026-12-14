import { createSlice } from '@reduxjs/toolkit';
import { allGamesList } from './allGamesAPI.JS';
import { runningGamesList } from './allGamesAPI.JS';
import { conflictGamesList } from './allGamesAPI.JS';
import { completeGamesList } from './allGamesAPI.JS';
import { cancelledGamesList } from './allGamesAPI.JS';
import { conflictClearGames } from './allGamesAPI.JS';
import { gamesDetailsUser } from './allGamesAPI.JS';
import { fetchUserDataByGame } from './allGamesAPI.JS';


const initialState = {
    contents: [],
    runningContents: [],
    gameLoading: false,
    error: null,
    conflictGamesContent: [],
    completeGamesContent: [],
    cancelledGamesContent: [],
    conflictClearGameContent: [],
    gameDetailContent: [],
    gameDataById:[]
}

export const allGamesSlice = createSlice({
    name: 'allGamesContent',
    initialState,
    reducers: {
        updateGameData: (state, action) => {
            state.contents.push(action.payload);
        },
    },
    extraReducers: (builder) => {

        builder.addCase(allGamesList.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(allGamesList.fulfilled, (state, action) => {
            state.gameLoading = false
            state.contents = action.payload
        })
        builder.addCase(allGamesList.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        // Running games
        builder.addCase(runningGamesList.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(runningGamesList.fulfilled, (state, action) => {
            state.gameLoading = false
            state.runningContents = action.payload
        })
        builder.addCase(runningGamesList.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        // conflict game
        builder.addCase(completeGamesList.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(completeGamesList.fulfilled, (state, action) => {
            state.gameLoading = false
            state.completeGamesContent = action.payload
        })
        builder.addCase(completeGamesList.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        // Complete games builder
        builder.addCase(conflictGamesList.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(conflictGamesList.fulfilled, (state, action) => {
            state.gameLoading = false
            state.conflictGamesContent = action.payload
        })
        builder.addCase(conflictGamesList.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        // cancelled games
        builder.addCase(cancelledGamesList.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(cancelledGamesList.fulfilled, (state, action) => {
            state.gameLoading = false
            state.cancelledGamesContent = action.payload
        })
        builder.addCase(cancelledGamesList.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        // Conflict game clear 
        builder.addCase(conflictClearGames.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(conflictClearGames.fulfilled, (state, action) => {
            state.gameLoading = false
            state.conflictClearGameContent = action.payload
        })
        builder.addCase(conflictClearGames.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        //Games detail  
        builder.addCase(gamesDetailsUser.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(gamesDetailsUser.fulfilled, (state, action) => {
            state.gameLoading = false
            state.gameDetailContent = action.payload
        })
        builder.addCase(gamesDetailsUser.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })
        //Games detail  
        builder.addCase(fetchUserDataByGame.pending, (state) => {
            state.gameLoading = true
        })
        builder.addCase(fetchUserDataByGame.fulfilled, (state, action) => {
            state.gameLoading = false
            state.gameDataById = action.payload
        })
        builder.addCase(fetchUserDataByGame.rejected, (state, action) => {
            state.gameLoading = false
            state.error = action.error.message
        })

    },
})
export const { updateGameData } = allGamesSlice.actions;

export default allGamesSlice.reducer