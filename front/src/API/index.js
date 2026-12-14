export const loginApiUrl = () => {
    return "/login"
}
export const loginFinishApiUrl = () => {
    return "/login-finish"
}
export const updateProfileUrl = () => {
    return "/user/profile/edit"
}
export const getProfileUrl = () => {
    return "/user/profile"
}
export const generateZapPayRequestUrl = () => {
    return `/create-order-zap`
}
export const changeReferUrl = () => {
    return `/change-refer`
}
export const autoResultUrl = (id) => {
    return `/au-result/${id}`
}

export const referalCodeGetUrl = (id) => {
    return `/user/refer/count/${id}`
}
export const offLineKycUrl = () => {
    return "/offline-kyc"
}
export const onLineKycUrl = () => {
    return "/aadhaar/generate-otp"
}
export const otpKycUrl = () => {
    return "/aadhaar/verify-otp"
}
export const createBattleUrl = () => {
    return "/create-challange"
}
export const logOutUrl = () => {
    return "/logout"
}
export const battleRunningAllUrl = () => {
    return "/challange/running/all"
}
export const battleDeleteUrl = (id) => {
    return `/challange/delete/${id}`
}
export const acceptBattleUrl = (id) => {
    return `/accept-challange/${id}`
}
export const rejectBattleUrl = (id) => {
    return `/challange/reject/${id}`
}
export const showGameListUrl = (game_type) => {
    return `/game-type-list?game_type=${game_type}`
}
export const updateBattleUrl = (id) => {
    return `/challange/running/update/${id}`
}
export const sabPaisaApiUrl = () => {
    return "/subpaisa/create"
}
export const sabPaisaTxnUrl = () => {
    return "/subPaisa-txn-status"
}
export const requestBattleUrl = (id) => {
    return `/challange/request/running/${id}`
}
export const requestBattleGameTypeUrl = (payload) => {
    return `/challange/running/${payload?.gameType}/${payload?.id}`
}
export const generateRoomCodeUrl = (id) => {
    return `/challange/roomcode/${id}`
}
export const userBattleUrl = (id) => {
    return `/challange/user/${id}`
}

export const openBattles = () => {
    return `/challange/open`
}

export const wensiteSettingUrl = () => {
    return `/settings/data`
}

export const gateWaySettingUrl = () => {
    return `/gatewaysettings/data`
}

export const userGameHistoryUrl = ({ id, _limit, page }) => {
    return `/game/history/user/${id}?_limit=${_limit}&page=${page}`
}

export const battleResultUrl = (id) => {
    return `/battle/result/${id}`
}

export const razorPayDepositUrl = () => {
    return `/razor-pay-deposit`
}

export const razorPayTxnStatusUrl = (id) => {
    return `/razor-pay-txn-status/${id}`
}

export const razorPayWithdrawReq = () => {
    return `/withdraw-request`
}

export const userTransactionHistory = ({ _limit, page }) => {
    return `/temp/user/txn?type=&_limit=${_limit}&page=${page}`
}

export const panKycSubmitUrl = () => {
    return `/pancard/kyc`
}

export const userReferHistoryUrl = (id) => {
    return `/user/referal/history/${id}`
}

export const userTotalBattleUrl = (id) => {
    return `/user/total/battles/${id}`
}

export const kvmpayIn = (id) => {
    return '/kvmpay/payin'
}

export const kvmpayCb = (id) => {
    return '/kvmpay-status'
}

export const kvmPayTxnStatus = (payload) => {
    return `/kvmpay-status-check?ExternalId=${payload}`;
}

export const IOPPayIn = (id) => {
    return '/iop/payin'
}
export const req_mannual_deposit = (id) => {
    return '/req-manual-client'
}

export const createOrderBustoUrl = () => {
    return '/initiate-order-busto'
}

export const generateBotTableUrl = () => {
    return '/generate-battle-bot'
}

export const updateBotRunningUrl = (id) => {
    return `/update-running-bot/${id}`
}

// UPI gateway
export const generatePayRequestUrl = () => {
    return `/create-order`
}

export const checkStatusUrl = () => {
    return `/check-status`
}

// =========IMB Gateway===========


export const generatePayIMBRequestUrl = () => {
    return `/create-order-imb`
}

export const generateImageUrl = () => {
    return `/generate-url`
}

export const getMyMessageUrl = (page) => {
    return `/chat/me/messages?page=${page}&limit=5`
}

export const sendMyMessageUrl = () => {
    return `/chat/me/messages`
}