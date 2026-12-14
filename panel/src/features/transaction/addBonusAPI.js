import { createAsyncThunk } from "@reduxjs/toolkit"
import { addBonuslUrl, addPenaltyUrl, userBonusHistoryUrl, userPenaltyHistoryUrl } from "../../API"
import { apiSession } from "../../utils/commonApiService"

export const fetchAddBonus = createAsyncThunk(
    'content/fetchAddBonus',
    (payload) => {
        return apiSession(addBonuslUrl(payload.id), 'POST', payload?.payloadData)
    }
)
export const fetchUserBonusHistory = createAsyncThunk(
    'content/fetchUserBonus',
    (id) => {
        return apiSession(userBonusHistoryUrl(id))
    }
)

// ========Add Penalty ==============

export const fetchAddPenalty = createAsyncThunk(
    'content/fetchAddPenalty',
    (payload) => {
        return apiSession(addPenaltyUrl(payload.id), 'POST', payload?.payloadData)
    }
)
export const fetchUserPenaltyHistory = createAsyncThunk(
    'content/fetchUserPenalty',
    (id) => {
        return apiSession(userPenaltyHistoryUrl(id))
    }
)