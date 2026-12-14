import { configureStore } from "@reduxjs/toolkit";
import loginContentSlice from "../features/loginfeatures/loginSlice";
import updateContentSlice from "../features/profile/profileSlice";
import kycContentSlice from "../features/kyc/kycSlice";
import gameShowContentSlice from "../features/gameShowcase/gameShowSlice";
import addCaseContentSlice from "../features/addCase/addCaseSlice";
import roomCodeContentSlice from '../features/roomCode/roomSlice'
import battleContentSlice from "../features/battlepage/battleSlice";
import commonSlice from '../components/commonApis/commonSlice';
import walletSlice from '../features/wallet/walletSlice';
import userHistorySlice from '../features/history/historySlice';
import userReferalReedemSlice from '../features/redeem/referalSlice';
import userReferHistorySlice from '../features/refer/referSlice'
export const store = configureStore({
  reducer: {
    loginContentSlice,
    updateContentSlice,
    kycContentSlice,
    gameShowContentSlice,
    addCaseContentSlice,
    roomCodeContentSlice,
    battleContentSlice,
    commonSlice,
    walletSlice,
    userHistorySlice,
    userReferalReedemSlice,
    userReferHistorySlice
  },
});
