import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { userApiUrl } from '../API';
import { apiSession } from '../utils/commonApiService';

export const fetchContent = createAsyncThunk(
    'content/fetchContent',
    async () => {
      return apiSession(userApiUrl())
    }
  )