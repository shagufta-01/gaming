import { createAsyncThunk } from '@reduxjs/toolkit';
import { loginApiUrl,loginFinishApiUrl } from '../../API/index';
import { apiSession } from '../../utils/commonApiService';

export const fetchLogin = createAsyncThunk(
    'content/login',
     (payload) => {
      return apiSession(loginApiUrl(),"POST",payload)
    }
  )

  export const fetchLoginFinish = createAsyncThunk(
    'content/loginFinish',
     (payload) => {
      return apiSession(loginFinishApiUrl(),"POST",payload)
    }
  )