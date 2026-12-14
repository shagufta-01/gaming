import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession, apiSessionAlt } from "../../utils/commonApiService"
import { userBattleUrl, generateRoomCodeUrl, battleResultUrl, generateImageUrl,autoResultUrl } from "../../API"

export const fetchUserBattle = createAsyncThunk(
    'content/fetchUserBattle',
    (payload) => {
        return apiSession(userBattleUrl(payload))
    }
)
export const fetchGanerateRoomCode = createAsyncThunk(
    'content/fetchGanerateRoomCode',
    (payload) => {
        return apiSession(generateRoomCodeUrl(payload?.id), "PATCH", { Room_code: payload?.Room_code })
    }
)

export const fetchBattleResult = createAsyncThunk(
    'content/fetchBattleResult',
    (payload) => {
        return apiSession(battleResultUrl(payload?.gameId), "POST", payload,)
    }
)

export const autoResultApi = createAsyncThunk(
    'content/autoResultApi',
    (payload) => {
        return apiSession(autoResultUrl(payload?.gameId),)
    }
)


export const generateImageApi = createAsyncThunk(
    'content/generateImageApi',
    (payload) => {
        return apiSession(generateImageUrl(), "POST", payload, 'form_data')
    }
)