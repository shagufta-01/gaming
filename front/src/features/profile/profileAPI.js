import { createAsyncThunk } from '@reduxjs/toolkit';
import { apiSession, apiSessionAlt } from '../../utils/commonApiService';
import {  updateProfileUrl,getProfileUrl, logOutUrl } from '../../API';

export const updateProfile = createAsyncThunk(
    'content/updateProfile',
     (payload) => {
      return apiSession(updateProfileUrl(),"POST",payload)
    }
  )

  export const getProfile = createAsyncThunk(
    'content/getProfile',
     () => {
      return apiSession(getProfileUrl())
    }
  )
  export const logOutProfile = createAsyncThunk(
    'content/logOutProfile',
     () => {
      return apiSessionAlt(logOutUrl(),"POST")
    }
  )
  export const changeReferApi = createAsyncThunk(
  'content/changeReferApi',
  (payload) => {
    return apiSession(changeReferUrl(), 'POST', payload)
  }
)
  