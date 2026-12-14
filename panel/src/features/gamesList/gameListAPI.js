import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession, apiSessionAlt, apiSessionAlt2 } from "../../utils/commonApiService"
import { addGameUrl, gameListUrl, gameLockUrl, updateGameUrl } from "../../API"


export const gameList = createAsyncThunk(
    'content/showGameList',
    (payload) => {
        return apiSession(gameListUrl(payload))
    }
)
export const addGame = createAsyncThunk(
    'content/addGame',
    (payload) => {
        return apiSessionAlt2(addGameUrl(), "POST", payload)
    }
)
export const gameLock = createAsyncThunk(
    'content/gameLock',
    (payload) => {
        return apiSessionAlt2(gameLockUrl(payload),"POST", payload?.payload)
    }
)
export const gameUpdate = createAsyncThunk(
    'content/gameUpdate',
    (payload) => {
        return apiSession(updateGameUrl(payload),"POST", payload?.payload?.formData,"form_data")
    }
)