import { createAsyncThunk } from "@reduxjs/toolkit"
import { apiSession ,apiSessionAlt} from "../../utils/commonApiService"
import { wensiteSettingUrl,gateWaySettingUrl,userTotalBattleUrl } from "../../API"

export const fetchWbsiteSetting = createAsyncThunk(
    'content/websiteSetting',
    () => {
        return apiSessionAlt(wensiteSettingUrl())
    }
)
export const fetchGateWaySetting = createAsyncThunk(
    'content/gateWaySetting',
    () => {
        return apiSessionAlt(gateWaySettingUrl())
    }
)
export const fetchUserTotalBattle = createAsyncThunk(
    'content/fetchUserTotalBattle',
    (payload) => {
        return apiSession(userTotalBattleUrl(payload))
    }
)