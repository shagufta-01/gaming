import { configureStore } from '@reduxjs/toolkit'
import contentSlice from '../features/featureOneSlice'
import adminLoginContentSlice from "../features/login/loginSlice"
import adminProfileContentSlice from "../features/header/headerProfileSlice"
import adminRegisterContentSlice from "../features/alladmins/newAdminSlice"
import allUsersContentSlice from "../features/allUsers/allUserSlice"
import websiteSettingContentSlice from "../features/websiteSetting/websiteSettingSlice"
import allTransactionContentSlice from "../features/transaction/transactionSlice"
import userKycContentSlice from "../features/allUsers/kycSlice"
import userDetailsContentSlice from "../features/allUsers/userDetailsSlice"
import userGameHistorySlice from "../features/history/gameHistorySlice"
import userGameDepositSlice from "../features/history/gameHistorySlice"
import gameOverviewDataSlice from "../features/dashboardHome/dashboardHomeSlice"
import allGamesContentSlice from "../features/games/allGamesSlice"
import gameListContentSlice from "../features/gamesList/gameListSlice"
import allDepositHistorySlice from "../features/transaction/transactionSlice"
import addBonusSlice from "../features/transaction/addBonusSlice"
import reportContentSlice from "../features/reports/reportSlice"



export const store = configureStore({
  reducer: {
    content: contentSlice,
    adminLoginContentSlice,
    adminProfileContentSlice,
    adminRegisterContentSlice,
    allUsersContentSlice,
    websiteSettingContentSlice,
    allTransactionContentSlice,
    userKycContentSlice,
    userDetailsContentSlice,
    userGameHistorySlice,
    userGameDepositSlice,
    gameListContentSlice,
    allGamesContentSlice,
    gameOverviewDataSlice,
    allDepositHistorySlice,
    addBonusSlice,
    reportContentSlice
  },
})