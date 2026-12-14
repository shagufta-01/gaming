import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession } from "../../utils/commonApiService"
import { userGameHistoryUrl,userTransactionHistory } from "../../API"

export const fetchGameHistory = createAsyncThunk(
    'content/gamehis',
    (payload) => {
        return apiSession(userGameHistoryUrl(payload))
    }
)
export const fetchUserTransaction = createAsyncThunk(
    'content/fetchUserTransaction',
    (payload) => {
        return apiSession(userTransactionHistory(payload))
    }
)
