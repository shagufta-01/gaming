import { createAsyncThunk } from '@reduxjs/toolkit';
import { apiSession } from '../../utils/commonApiService';
import { getMyMessageUrl, sendMyMessageUrl } from '../../API';

export const getMyMessageApi = createAsyncThunk(
    'content/getMyMessageApi',
    async (page) => {
      return apiSession(getMyMessageUrl(page))
    }
  )

export const sendMyMessageApi = createAsyncThunk(
    'content/sendMyMessageApi',
    async () => {
      return apiSession(sendMyMessageUrl())
    }
  )