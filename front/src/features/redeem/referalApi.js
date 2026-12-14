import { createAsyncThunk } from '@reduxjs/toolkit';
import { panKycSubmitUrl } from '../../API/index';
import { apiSession } from '../../utils/commonApiService';

export const fetchPanKycSubmit = createAsyncThunk(
    'content/pankyc',
     (payload) => {
      return apiSession(panKycSubmitUrl(),"POST",payload,'form_data')
    }
  )
