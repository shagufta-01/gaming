import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession,apiSessionAlt } from "../../utils/commonApiService"
import { userTransactionHistory } from "../../API"

export const fetchUserTransaction = createAsyncThunk(
    'content/fetchUserTransaction',
    (payload) => {
        return apiSessionAlt(userTransactionHistory(payload))
    }
)