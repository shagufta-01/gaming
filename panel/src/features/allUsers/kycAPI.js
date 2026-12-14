import { createAsyncThunk } from "@reduxjs/toolkit"
import { KycListUrl, rejectKycUrl, verifyPendingKycUrl } from "../../API"
import { apiSession, apiSessionAlt } from "../../utils/commonApiService"

export const kycList = createAsyncThunk(
    'content/KycListUrl',
    (status) => {
        return apiSession(KycListUrl(status))
    }
)

export const approveKyc = createAsyncThunk(
    'content/verifyPendingKycUrl',
    (payload, id) => {
        return apiSession(verifyPendingKycUrl(payload.id), 'POST', payload.payload)
    }
)


export const rejectKyc = createAsyncThunk(
    'content/rejectKycUrl',
    (id) => {
        return apiSessionAlt(rejectKycUrl(id), 'DELETE')
    }
)