import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession } from "../../utils/commonApiService"
import { adminApiUrl, adminFinishUrl } from "../../API"

export const fetchAdminLogin = createAsyncThunk(
    'content/adminLogin',
     (payload) => {
      return apiSession(adminApiUrl(),"POST",payload)
    }
  )
  export const fetchAdminFinish = createAsyncThunk(
    'content/loginFinish',
     (payload) => {
      return apiSession(adminFinishUrl(),"POST",payload)
    }
  )