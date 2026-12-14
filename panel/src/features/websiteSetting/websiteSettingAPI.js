import { createAsyncThunk } from '@reduxjs/toolkit';
import { settingDataUrl, webSiteSettingsUrl, gatewaySettingsUrl, gatewaySettingsDataUrl } from '../../API';
import { apiSession, apiSessionAlt2 } from '../../utils/commonApiService';

export const fetchWebsiteSetting = createAsyncThunk(
  'content/fetchWebsiteSettingContent',
  async (payload) => {
    return apiSessionAlt2(webSiteSettingsUrl(), "POST", payload)
  }
)
export const fetchSiteSetting = createAsyncThunk(
  'content/siteSettingContent',
  async () => {
    return apiSession(settingDataUrl())
  }
)
export const fetchGatewatSettingData = createAsyncThunk(
  'content/siteGatewayDataSettingContent',
  async () => {
    return apiSession(gatewaySettingsDataUrl())
  }
)

export const fetchGatewaySetting = createAsyncThunk(
  'content/gatewaySettingContent',
  async (payload) => {
    return apiSession(gatewaySettingsUrl(), "POST", payload)
  }
)