import { createAsyncThunk } from "@reduxjs/toolkit"
import { gameOverviewUrl, getAdminEarningUrl, userOverviewUrl } from "../../API"
import { apiSession } from "../../utils/commonApiService"

// Commission Overview and Games Overview both in this function
export const fetchGameOverviewData = createAsyncThunk(
    'content/getGameOverviewData',
    () => {
        return apiSession(gameOverviewUrl())
    }
)


export const fetchUsersOverviewData = createAsyncThunk(
    'content/getUsersOverviewData',
    () => {
        return apiSession(userOverviewUrl())
    }
)

export const fetchAdminEarningData = createAsyncThunk(
    'content/getAdminEarningData',
    () => {
        return apiSession(getAdminEarningUrl())
    }
)

