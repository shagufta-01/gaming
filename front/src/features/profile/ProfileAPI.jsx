import { createAsyncThunk } from '@reduxjs/toolkit';
import { apiSession } from '../../utils/commonApiService';
import {  updateProfileUrl } from '../../API';

export const updateProfile = createAsyncThunk(
    'content/updateProfile',
    async (payload) => {
      return apiSession(updateProfileUrl(),"POST",payload)
    }
  )
  