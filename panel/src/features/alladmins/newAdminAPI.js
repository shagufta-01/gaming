import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession, apiSessionAlt, apiSessionAlt2 } from "../../utils/commonApiService"
import { agentGetbyIdUrl, fetchAgentList, getAllAdminUrl, permissionAccessUrl, registerAdminUrl, updateAgentStatus } from "../../API"

export const fetchAdminRegister = createAsyncThunk(
  'content/adminReg',
  (payload) => {
    return apiSession(registerAdminUrl(), "POST", payload)
  }
)
export const fetchAllAdmin = createAsyncThunk(
  'content/getAllAdmins',
  () => {
    return apiSession(getAllAdminUrl())
  }
)

// =========== Agent Permission  =========
export const patchAgent = createAsyncThunk(
  'content/patchAgent',
  (agentId) => {
    return apiSessionAlt2(updateAgentStatus(agentId), 'PATCH')
  }
)
export const agentList = createAsyncThunk(
  'content/agentList',
  () => {
    return apiSessionAlt(fetchAgentList())
  }
)
export const agentAccessPermisson = createAsyncThunk(
  'content/agentAccessPermisson',
  (payload) => {
    return apiSessionAlt2(permissionAccessUrl(payload.id), 'POST', payload.status)
  }
)

export const fetchAgentById = createAsyncThunk(
  'content/fetchAgentById',
  (id) => {
    return apiSessionAlt(agentGetbyIdUrl(id),)
  }
)



