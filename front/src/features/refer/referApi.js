import { createAsyncThunk } from '@reduxjs/toolkit';
import { referalCodeGetUrl, userReferHistoryUrl } from '../../API/index';
import { apiSession } from '../../utils/commonApiService';

export const fetchUserReferHistory = createAsyncThunk(
    'content/fetchUserReferalReedem',
     (payload) => {
      return apiSession(userReferHistoryUrl(payload))
    }
  )


  export const fetchReferalCode = createAsyncThunk(
    'content/referal',
    async (id, thunkAPI) => {
        try {
            const response = await apiSession(referalCodeGetUrl(id));
            return response.data;
        } catch (error) {
            return thunkAPI.rejectWithValue(error.response.data);
        }
    }
);
