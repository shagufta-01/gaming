import { createAsyncThunk } from '@reduxjs/toolkit';
import { exhangeWalletUrl } from '../../API/index';
import { apiSession } from '../../utils/commonApiService';

export const fetchExhangeWallet = createAsyncThunk(
    'content/fetchExhangeWallet',
     (payload) => {
      return apiSession(exhangeWalletUrl(),"POST",payload)
    }
  )
