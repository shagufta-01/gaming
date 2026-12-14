import { createAsyncThunk } from "@reduxjs/toolkit"
import { allGamesUrl, canceledGamesUrl, completeGamesUrl, conflictClearGamesUrl, conflictGamesUrl, conflictUrl, gameDetailsUrl, getUserDataByGameUrl, runningGamesUrl } from "../../API"
import { apiSession, apiSessionAlt, apiSessionAlt2 } from "../../utils/commonApiService"

export const allGamesList = createAsyncThunk(
    'content/allGamesListUrl',
    (status) => {
        return apiSession(allGamesUrl(status))
    }
)
export const runningGamesList = createAsyncThunk(
    'content/runningGamesListUrl',
    (status) => {
        return apiSession(runningGamesUrl(status))
    }
)
export const conflictGamesList = createAsyncThunk(
    'content/conflictGamesListUrl',
    (status) => {
        return apiSession(conflictGamesUrl(status))
    }
)
export const completeGamesList = createAsyncThunk(
    'content/completeGamesListUrl',
    (status) => {
        return apiSession(completeGamesUrl(status))
    }
)
export const cancelledGamesList = createAsyncThunk(
    'content/cancelledGamesListUrl',
    (status) => {
        return apiSession(canceledGamesUrl(status))
    }
)
export const conflictClearGames = createAsyncThunk(
    'content/conflictClear',
    async ({ id, userId, body }) => {
        return await apiSessionAlt2(conflictClearGamesUrl(id), "POST", { userId, ...body }
    );
    }
);

export const fetchUserDataByGame = createAsyncThunk(
    'content/fetchUserDataByGame',
    (id) => {
        console.log(id,"payload")
        return apiSession(getUserDataByGameUrl(id))
    }
)


export const conflictCancelGames = createAsyncThunk(
    'content/conflictCancelClear',
    async ({ id, userId }) => {
        // console.log({ id, userId }, "payload");
        return await apiSessionAlt2(conflictClearGamesUrl(id), "POST");
    }
);

export const conflictGames = createAsyncThunk(
    "content/conflictGames",
    async ({ adminId, gameId }) => {
      return await apiSessionAlt(conflictUrl(gameId), "PUT", { Status: "conflict", adminId });
    }
  );
export const gamesDetailsUser = createAsyncThunk(
    'content/gamesDetailsUser',
    (id)=>{
        return apiSessionAlt(gameDetailsUrl(id))
    }
)