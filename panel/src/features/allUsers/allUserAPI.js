import { createAsyncThunk } from "@reduxjs/toolkit"
import {  applyReferUrl, changeReferUrl, getAllUsersUrl, getUserBlockUrl, getUsersDetailsUpdateUrl, referedUsersUrl, toggleViewSiteUrl } from "../../API"
import { apiSession, apiSessionAlt, apiSessionAlt2 } from "../../utils/commonApiService"

export const fetchAllUsers = createAsyncThunk(
  'content/getAllAdmins',
  (Query) => {
    const { _limit, page } = Query
    return apiSession(getAllUsersUrl(_limit, page))
  }
)


export const fetchUsersBlock = createAsyncThunk(
  'content/fetchUsersBlock',
  (payload, id) => {
    return apiSession(getUserBlockUrl(payload.id), 'POST', payload.payload)
  }
)
export const applyReferApi = createAsyncThunk(
  'content/applyReferApi',
  (payload) => {
    return apiSession(applyReferUrl(), 'POST', payload)
  }
)
export const changeReferApi = createAsyncThunk(
  'content/changeReferApi',
  (payload) => {
    return apiSession(changeReferUrl(), 'POST', payload)
  }
)
export const toggleViewSiteApi = createAsyncThunk(
  'content/toggleViewSiteApi',
  (payload) => {
    return apiSession(toggleViewSiteUrl(), 'POST', payload)
  }
)
export const fetchUsersDetailsUpdate = createAsyncThunk(
  'content/fetchUsersDetailsUpdate',
  (payload) => {
    return apiSessionAlt2(getUsersDetailsUpdateUrl(payload.id), 'PATCH', payload?.payloadData)
  }
)

export const referUsersListApi = createAsyncThunk(
  'content/referUsersListApi',
  ({mainPhone,refPhone,refCode}) => {
    return apiSession(referedUsersUrl({mainPhone,refPhone,refCode}))
  }
)
