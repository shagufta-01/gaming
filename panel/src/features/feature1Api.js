import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { checkStatusLudoKingUrl, userApiUrl } from '../API';
import { apiSession } from '../utils/commonApiService';

export const fetchContent = createAsyncThunk(
    'content/fetchContent',
    async () => {
      return apiSession(userApiUrl())
    }
  )

  export const checkStatusLudoKingApi = createAsyncThunk(
    'content/checkStatusLudoKingApi',
    async (id) => {
      return apiSession(checkStatusLudoKingUrl(id))
    }
  )