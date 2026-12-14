import { createAsyncThunk } from "@reduxjs/toolkit"
import { getAdminProfileUrl, logOutUrl } from "../../API"
import { apiSession, apiSessionAlt, apiSessionAlt2 } from "../../utils/commonApiService"

export const getAdminProfile = createAsyncThunk(
    'content/adminProfile',
     () => {
      return apiSession(getAdminProfileUrl())
    }
  )
  export const logOutProfile = createAsyncThunk(
    'content/logOutProfile',
     () => {
      return apiSessionAlt2(logOutUrl(),"POST")
    }
  )