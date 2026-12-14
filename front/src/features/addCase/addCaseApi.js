import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession, apiSessionAlt } from "../../utils/commonApiService"
import { sabPaisaApiUrl, sabPaisaTxnUrl, razorPayDepositUrl, razorPayTxnStatusUrl, kvmpayIn, kvmPayTxnStatus, IOPPayIn, req_mannual_deposit, createOrderBustoUrl, generatePayRequestUrl, checkStatusUrl, generatePayIMBRequestUrl, generateZapPayRequestUrl } from "../../API"

export const fetchAddCaseSabPaisa = createAsyncThunk(
    'content/addCase',
    (payload) => {
        return apiSession(sabPaisaApiUrl(payload), "POST", payload)
    }
)
export const fetchTxnSabPaisa = createAsyncThunk(
    'content/addCaseTnx',
    (payload) => {
        return apiSession(sabPaisaTxnUrl(payload), "POST", payload)
    }
)
export const generateZapPayRequestApi = createAsyncThunk(
    'content/generateZapPayRequestApi',
    (payload) => {
        return apiSession(generateZapPayRequestUrl(),"POST",payload);
    }
)
export const fetchRazorpayDeposit = createAsyncThunk(
    'content/fetchRazorpayDeposit',
    (payload) => {
        return apiSession(razorPayDepositUrl(), "POST", payload)
    }
)

export const fetchRazorpayTxnStatus = createAsyncThunk(
    'content/fetchRazorpayTxnStatus',
    (id) => {
        return apiSessionAlt(razorPayTxnStatusUrl(id),)
    }
)

export const fetchKvmpayIn = createAsyncThunk(
    'content/fetchKvmpayIn',
    (payload) => {
        return apiSession(kvmpayIn(), "POST", payload)
    }
)

export const fetchkvmpayTxnStatus = createAsyncThunk(
    'content/fetchkvmpayTxnStatus',
    (payload) => {
        return apiSession(kvmPayTxnStatus(payload))
    }
)


export const fetchBingPayUtrUpdate = createAsyncThunk(
    'content/fetchBingPayUtrUpdate',
    (payload) => {
        return apiSession(bingpayupdateutr(), "POST", payload)
    }
)


export const fetchIOPpayIn = createAsyncThunk(
    'content/fetchIOPpayIn',
    (payload) => {
        return apiSession(IOPPayIn(), "POST", payload)
    }
)
export const fetchReqMannualDeposit = createAsyncThunk(
    'content/fetchReqMannualDeposit',
    (payload) => {
        return apiSession(req_mannual_deposit(), "POST", payload);
    }
)

export const createOrderBustoApi = createAsyncThunk(
    'content/createOrderBustoApi',
    (payload) => {
        return apiSession(createOrderBustoUrl(), "POST", payload);
    }
)



export const generatePayRequestApi = createAsyncThunk(
    'content/generatePayRequestApi',
    (payload) => {
        return apiSession(generatePayRequestUrl(), "POST", payload);
    }
)


export const generatePayIMBRequestApi = createAsyncThunk(
    'content/generatePayIMBRequestApi',
    (payload) => {
        return apiSession(generatePayIMBRequestUrl(), "POST", payload);
    }
)

export const fetchTxnStatus = createAsyncThunk(
    'content/fetchTxnStatus',
    (payload) => {
        console.log(payload, "payload")
        return apiSession(checkStatusUrl(), "POST", payload)
    }
)