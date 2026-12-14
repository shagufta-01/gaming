import { createAsyncThunk } from "@reduxjs/toolkit"
import { showGameListUrl } from "../../API"
import { apiSession } from "../../utils/commonApiService"

export const gameShowCase = createAsyncThunk(
    'content/showGameList',
    (payload) => {
        return apiSession(showGameListUrl(payload))
    }
)