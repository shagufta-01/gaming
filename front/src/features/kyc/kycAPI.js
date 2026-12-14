import { createAsyncThunk } from '@reduxjs/toolkit';
import { offLineKycUrl, onLineKycUrl, otpKycUrl } from '../../API/index';
import { apiSession } from '../../utils/commonApiService';

export const fetchOffLine = createAsyncThunk(
    'content/offLineKyc',
     (payload) => {
      return apiSession(offLineKycUrl(),"POST",payload,"form_data")
    }
  )

  export const fetchOnlineKyc = createAsyncThunk(
    'content/onLineKyc',
     (payload) => {
      return apiSession(onLineKycUrl(),"POST",payload)
    }
  )
  export const fetchOnlineOtpKyc = createAsyncThunk(
    'content/onLineKycOtp',
     (payload) => {
      return apiSession(otpKycUrl(),"POST",payload)
    }
  )