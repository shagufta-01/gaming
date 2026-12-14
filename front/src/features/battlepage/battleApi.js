import { createAsyncThunk } from '@reduxjs/toolkit';
import { apiSession,apiSessionAlt } from '../../utils/commonApiService';
import {  createBattleUrl ,battleRunningAllUrl,battleDeleteUrl,acceptBattleUrl, rejectBattleUrl,requestBattleUrl,updateBattleUrl,requestBattleGameTypeUrl,openBattles, generateBotTableUrl, updateBotRunningUrl} from '../../API';

export const battleApi = createAsyncThunk(
    'content/battleApi',
     (payload) => {
      return apiSession(createBattleUrl(),"POST",payload)
    }
  )

export const battleRunningAllApi = createAsyncThunk(
    'content/battleRunningApi',
     () => {
      return apiSession(battleRunningAllUrl())
    }
  )
  export const openBattlesAll = createAsyncThunk(
    'content/openBattlesAll',
     () => {
      return apiSession(openBattles())
    }
  )
 export const battleDelete = createAsyncThunk(
    'content/deleteBattle',
     (payload) => {
      return apiSessionAlt(battleDeleteUrl(payload),"DELETE")
    }
  )
export const acceptBattle = createAsyncThunk(
    'content/accept_battle',
     (payload) => {
      return apiSessionAlt(acceptBattleUrl(payload),"PUT")
    }
  )
export const rejectBattle = createAsyncThunk(
    'content/reject_battle',
     (payload) => {
      return apiSessionAlt(rejectBattleUrl(payload),"PUT")
    }
  )
export const requestBattle = createAsyncThunk(
    'content/request_battle',
     (payload) => {
      return apiSessionAlt(requestBattleUrl(payload),"PATCH")
    }
  )
export const requestGameTypeBattle = createAsyncThunk(
    'content/request+game_type_battle',
     (payload) => {
      return apiSessionAlt(requestBattleGameTypeUrl(payload),"PUT")
    }
  )
export const updateBattle = createAsyncThunk(
    'content/update_battle',
     (payload) => {
      return apiSession(updateBattleUrl(payload?.id),"PUT",{"Acceptor_seen":payload?.Acceptor_seen})
    }
  )

  export const generateBotTableApi = createAsyncThunk(
    'content/generateBotTableApi',
     () => {
      return apiSession(generateBotTableUrl())
    }
  )

  export const updateBotRunningApi = createAsyncThunk(
    'content/updateBotRunningApi',
     (id) => {
      return apiSession(updateBotRunningUrl(id))
    }
  )