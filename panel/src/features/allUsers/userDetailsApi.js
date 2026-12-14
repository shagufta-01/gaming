import { createAsyncThunk } from "@reduxjs/toolkit"
import { deleteAccDetailsUrl, editUserComUrl, getUsersDetailsUrl, oldDataUrl, toggleBankEditUrl, withdrawTimeUserUrl } from "../../API"
import { apiSession } from "../../utils/commonApiService"



export const fetchUsersDetails = createAsyncThunk(
    'content/fetchUsersDetails',
    (id) => {
        return apiSession(getUsersDetailsUrl(id))
    }
)
export const delteUserAccountDetailsApi = createAsyncThunk(
    'content/delteUserAccountDetailsApi',
    (id) => {
        return apiSession(deleteAccDetailsUrl(id))
    }
)
// export const oldDataUrls = createAsyncThunk(
//     'content/oldDataUrls',
//     () => {
//         return apiSession(oldDataUrl())
//     }
// )

export const oldDataUrls = createAsyncThunk(
  'content/oldDataUrls',
  async ({ page, limit }) => {
    return apiSession(`/users-old?page=${page}&limit=${limit}`);
  }
);


export const withdrawTimeUserApi = createAsyncThunk(
    'content/withdrawTimeUserApi',
    (payload) => {
        return apiSession(withdrawTimeUserUrl(payload.id),"POST",payload)
    }
)
export const editUserComApi = createAsyncThunk(
    'content/editUserComApi',
    (payload) => {
        return apiSession(editUserComUrl(payload?.id),"POST",payload)
    }
)
// userDetailsApi.js
export const toggleBankEditApi = createAsyncThunk(
  'content/toggleBankEditApi',
  (payload) => {
    return apiSession(toggleBankEditUrl(), "PUT", payload);
  }
);


