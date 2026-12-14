import { createAsyncThunk } from "@reduxjs/toolkit"
import {  getConversationsForStaffUrl,getMessagesForUserUrl,sendMessageAsStaffUrl } from "../../API"
import { apiSession,  } from "../../utils/commonApiService"

export const getConversationsForStaffApi = createAsyncThunk(
  'content/getConversationsForStaffApi',
  () => {
    return apiSession(getConversationsForStaffUrl())
  }
)

export const getMessagesForUserApi = createAsyncThunk(
  'content/getMessagesForUserApi',
  (userId,page) => {
    return apiSession(getMessagesForUserUrl(userId,page,50))
  }
)

export const sendMessageAsStaffApi = createAsyncThunk(
  'content/sendMessageAsStaffApi',
  (userId) => {
    return apiSession(sendMessageAsStaffUrl(userId))
  }
)