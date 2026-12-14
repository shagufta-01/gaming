import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession ,apiSessionAlt} from "../../utils/commonApiService"
import { razorPayWithdrawReq } from "../../API"

export const fetchRazWithdrawReq = createAsyncThunk(
    'content/fetchUserBattle',
    (payload) => {
        return apiSession(razorPayWithdrawReq(),"POST",payload)
    }
)
