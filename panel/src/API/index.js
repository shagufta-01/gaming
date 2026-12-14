
export const userApiUrl = () => {
    return "/users"
}
export const adminApiUrl = () => {
    return "/login/admin"
}
export const adminFinishUrl = () => {
    return "/login/admin/finish"
}
export const getAdminProfileUrl = () => {
    return "/admin/profile"
}
export const registerAdminUrl = () => {
    return "/register/admin"
}
export const getAllAdminUrl = () => {
    return "/admin/list/all"
}
export const oldDataUrl = () => {
    return "/users-old"
}
export const getAllAgentsUrl = () => {
    return "/User/all"
}
export const getAllUsersUrl = (limit, page) => {
    return `/User/all?limit=${limit}&page=${page}`;
}
export const getUsersDetailsUrl = (id) => {
    return `/get/user/${id}`
}
export const getUsersDetailsUpdateUrl = (id) => {
    return `/admin/edit/user/${id}`
}
export const getUserBlockUrl = (id) => {
    return `/user/block/${id}`
}
// ========Dashboard API============

export const getAdminEarningUrl = () => {
    return "/admin/earn"
}


// ========Particular user History============
export const getUserGameHistoryUrl = (id, limit, page) => {
    return `/game/history/user/${id}?_limit=${limit}&page=${page}`;
};

export const getUserWalletHistoryUrl = (id, limit, page) => {
    return `/user/wallet-transfer/history/${id}?_limit=${limit}&page=${page}`;
};
export const getUserDataByGameUrl = (id) => {
    return `/battle-challenge/${id}`;
};

export const getUserdepositHistoryUrl = (id, limit, page) => {
    return `/user/deposit/${id}?_limit=${limit}&page=${page}`
}
export const getUserWithdrawHistoryUrl = (id, limit, page) => {
    return `/user/withdraw/history/${id}?_limit=${limit}&page=${page}`
}
export const getManualWithdrawHistoryUrl = (id, limit, page) => {
    return `/user/withdraw-manual/history/${id}?_limit=${limit}&page=${page}`
}
export const getManualDepositHistoryUrl = (id, limit, page) => {
    return `/user/deposit-mannual/${id}?_limit=${limit}&page=${page}`
}


export const logOutUrl = () => {
    return "/logout"
}
export const webSiteSettingsUrl = () => {
    return "/settings"
}
export const gatewaySettingsUrl = () => {
    return "/gateway-settings"
}
export const gatewaySettingsDataUrl = () => {
    return "/gatewaysettings/data"
}

export const settingDataUrl = () => {
    return `/settings/data`
}
export const getUserKycDetailUrl = (id) => {
    return `/aadhar-details/${id}`
}
export const userReferDetailUrl = (id) => {
    return `/user/referal/history/${id}`
}

export const KycListUrl = (status) => {
    return `/get-kyc-list?status=${status}`
}

export const verifyPendingKycUrl = (id) => {
    return `/verify-offline-kyc/${id}`
}


export const rejectKycUrl = (id) => {
    return `/delete-aadhar-kyc/${id}`
}
export const gameListUrl = (game_type) => {
    return `/game-type-list?game_type=${game_type}`
}
export const addGameUrl = () => {
    return `/create-game-type`
}
export const gameLockUrl = (payload) => {
    const { variantId, gameId } = payload
    return `/game-lock/${gameId}/${variantId}`;
}

export const updateGameUrl = (payload) => {
    const { gameId, variantId } = payload
    return `/update-variant-type/${gameId}/${variantId}`;
}
export const allGamesUrl = () => {
    return `/all/challenges`
}
export const completeGamesUrl = (status) => {
    return `/all/challenges?status=${status}`
}

export const runningGamesUrl = (status) => {
    return `/all/challenges?status=${status}`
}
export const conflictGamesUrl = (status) => {
    return `/all/challenges?status=${status}`
}
export const conflictClearGamesUrl = (id) => {
    // console.log(id,"gameId")
    return `/battle/result/admin/${id}`
}
export const conflictUrl = (id) => {
    // console.log(id,"gameId")
    return `/battle/update-game-status/admin/${id}`
}
export const conflictCancelGamesUrl = (id) => {
    // console.log(id,"gameId")
    return `/battle/result/admin/${id}`
}
export const gameDetailsUrl = (id) => {
    return `/challange/${id}`
}

// =====================dashboard details=====================

// Commission Overview and Games Overview both in this function
export const gameOverviewUrl = () => {
    return "/admin/commision/overview/data"
}
export const canceledGamesUrl = (status) => {
    return `/all/challenges?status=${status}`
}
export const userOverviewUrl = () => {
    return "/dashboard/user/overview"
}
// ============ADD BONUS =============//
export const addBonuslUrl = (id) => {
    return `/create/user/bonus/${id}`
}
export const userBonusHistoryUrl = (id) => {
    return `/user/bonus/${id}`
}
// ========ADD PENALTY===========
export const addPenaltyUrl = (id) => {
    return `/create/user/penalty/${id}`
}
export const userPenaltyHistoryUrl = (id) => {
    return `/user/penalty/${id}`
}


// =====================Transaction History =====================

export const allDepositHistoryUrl = () => {
    return "/all-deposit"
}

export const depositAprroveUrl = () => {
    return "/req-manual-admin"
}
export const depositAprroveDirectUrl = () => {
    return "/req-manual-admin-direct"
}
export const editAmountDepositUrl = () => {
    return "/edit-amount-deposit"
}
export const withdrawManualAprroveUrl = () => {
    return "/withdraw-req-approve-mannual"
}
export const withdrawManualAprroveUrlManUrl = () => {
    return "/withdraw-request-approve"
}
export const allWithdrawHistoryUrl = () => {
    return "/all-withdraw"
}
export const allWithdrawRewuestUrl = () => {
    return "/temp/withdraw/all/pending"
}
export const applyReferUrl = () => {
    return `/apply-refer`
}
export const changeReferUrl = () => {
    return `/change-refer`
}
export const allWithdrawReqApprovetUrl = () => {
    return "/req-manual-approve"
}
export const toggleViewSiteUrl = () => {
    return "/admin/toggle-view-site"
}
export const withdrawReqRejectUrl = (id) => {
    return `/withdraw-reject/${id}`
}

export const deleteAccDetailsUrl = (id) => {
    return `/delete/account/details/${id}`
}

export const withdrawTimeUserUrl = (id) => {
    return `/withdraw-time-user/${id}`
}
export const toggleBankEditUrl  = (id) => {
    return `/admin/toggle-bank-edit`
}


// =========REPORTS URLS ============
export const getBonusReportUrl = () => {
    return "/txn/bonusreports/all"
}
export const getPenaltyReportUrl = () => {
    return "/txn/penaltyreports/all"
}
export const getDepositReportUrl = () => {
    return "/txn/depositreports/all"
}
export const getWithDrawReportUrl = () => {
    return "/txn/withdrawalreports/all"
}

export const adminAllEarningUrl = () => {
    return "/admin/total/Earning"
}
export const perDayReferalEarningUrl = () => {
    return "/txn/referralreports/all"
}

export const blockedUserReportUrl = () => {
    return "/admin/block/userlist"
}
export const unBlockedUserReportUrl = () => {
    return "/admin/unblock/userlist"
}
export const withdrawalChargesReportUrl = (page, status, _q) => {
    return `/withdraw-charges/all?page=${page}&status=${status}&_q=${_q}`
}
export const emergencyChargesReportUrl = (page, status, _q) => {
    return `/emergency-charges/all?page=${page}&status=${status}&_q=${_q}`
}

//======= Agent Permission Api ==========

export const updateAgentStatus = (id) => {
    return `/agent/permission/${id}`
}
export const fetchAgentList = () => {
    return `/agent/all`
}
export const permissionAccessUrl = (id) => {
    return `/agent/permission/update/${id}`
}

export const agentGetbyIdUrl = (id) => {
    return `/get/agent/${id}`
}

export const depositMannualRequest = () => {
    return `/req-manual-approve`
}


export const FailedUTRURL = () => {
    return `/redeposit-clean`
}

export const agentAdminList = () => {
    return `/agent-admin-list`
}

// export const agentWiseDataUrl = (id) => {
//     return `/action-amount-admin/${id}`
// }

export const agentWiseDataUrl = ({ id, FROM_DATE, TO_DATE }) => {
    const params = new URLSearchParams();
    if (FROM_DATE) params.append("start", FROM_DATE);
    if (TO_DATE) params.append("end", TO_DATE);

    return `/action-amount-admin/${id}?${params.toString()}`;
};

// export const perDayRecordUrl = () => {
//     return `/per-day-record`
// }
export const perDayRecordUrl = ({ FROM_DATE, TO_DATE }) => {
  const params = new URLSearchParams();
  if (FROM_DATE) params.append("start", FROM_DATE);
  if (TO_DATE) params.append("end", TO_DATE);

  return `/per-day-record?${params.toString()}`;
};


export const withdrawApprovePayWizeUrl = () => {
    return `/payour-check`
}

export const payoutStatusCheckMypayUrl = (referenceId) => {
    return `/transaction-status-mypay?referenceId=${referenceId}`
}

export const markAsPassedUrl = (referenceId) => {
    return `/mark-passed/${referenceId}`
}
export const checkStatusLudoKingUrl = (gameId) => {
    return `/game/status/ludoking/${gameId}`
}
export const editUserComUrl = (id) => {
    return `/admin/edit/commission/${id}`
}

export const dailyReportCardUrl = ({ page, limit }) => {
    return `/daily-report-card?page=${page}&limit=${limit}`
}

export const checkImbStatusUrl = () => {
    return  `/order-status-imb`
};

export const referedUsersUrl = ({mainPhone,refPhone,refCode}) => {
    return  `/user-refered-list?mainPhone=${mainPhone}&refPhone=${refPhone}&refCode=${refCode}`
};

export const getConversationsForStaffUrl = () => {
    return  `/admin/chat/conversations`
};

export const getMessagesForUserUrl = (userId,page,limit) => {
    return  `/admin/chat/${userId}/messages?page=${page}&limit=${limit}`
};

export const sendMessageAsStaffUrl = (userId) => {
    return  `/admin/chat/${userId}/messages`
};



