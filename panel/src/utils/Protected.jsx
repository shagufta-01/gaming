import React, { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const Protected = (props) => {
    const { Component, socket, permissions, userProfileData } = props
    const navigate = useNavigate();
    const { pathname } = useLocation();
    let Auth = localStorage.getItem('access_token')
    const hasLoadedPermissions = permissions && Object.values(permissions).some(Boolean);
    useEffect(() => {
        if (!Auth) {
            navigate("/")
            return;
        }
        if (Auth && pathname === "/") {
            navigate("/home");
            return;
        }
        if (!hasLoadedPermissions) {
            if (Auth && userProfileData?.user_type === 'Agent' && pathname.startsWith('/edit-user')) {
                navigate(-1)
            }
            return;
        }
        if (Auth && permissions && !permissions?.pendingKyc && pathname === "/pending-kyc") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.allAgents && pathname === "/all-agents") {
            navigate("/home")
        }
       
        if (Auth && permissions && !permissions?.addNewAgent && pathname === "/add-new-agent") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.allUsers && pathname === "/all-users") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.completedKyc && pathname === "/completed-kyc") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.depositHistory && pathname === "/deposit-history") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.withdrawlHistory && pathname === "/Withdrawal-history") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.allWithdrawlReq && pathname === "/withdrawal-request") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.allChallenge && pathname === "/all-games") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.newChallenge && pathname === "/new-games") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.completedChallenge && pathname === "/completed-games") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.conflictChallenge && pathname === "/conflict-games") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.runningChallenge && pathname === "/running-games") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.cancelledChallenge && pathname === "/cancelled-games") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.websiteSetting && pathname === "/website-setting") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.websiteSetting && pathname === "/notification") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.gamesList && pathname === "/game-list") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.dddNewGame && pathname === "/add-new-game") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.dddNewGame && pathname === "/update-game") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.dddNewGame && pathname === "/user-details") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.dddNewGame && pathname === "/pan-kyc") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.earning && pathname === "/admin-earning-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.bonusReport && pathname === "/bonus-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.penaltyReport && pathname === "/penalty-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.withdrawalReport && pathname === "/withdrawal-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.withdrawalReport && pathname === "/unblocked-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.withdrawalReport && pathname === "/blocked-user") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.withdrawalReport && pathname === "/referral-reedem-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.withdrawalReport && pathname === "/referral-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.depositReport && pathname === "/deposite-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.lockedUser && pathname === "/locked-user") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/about-page") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/privacy-policy") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/refund-cancellation-policy") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/terms-condition") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/tds-policy") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/fair-play") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/platform-commission") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/gst-policy") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/responsible-gaming") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.pageSetting && pathname === "/game-rules") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.inactiveUserReport && pathname === "/inactive-user") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.otpUnlockedUserReport && pathname === "/unlocked-user-report") {
            navigate("/home")
        }
        if (Auth && permissions && !permissions?.otpLockedUserReport && pathname === "/locked-user-report") {
            navigate("/home")
        }

        if (Auth && userProfileData?.user_type === 'Agent' && pathname.startsWith('/edit-user')) {
            navigate(-1)
        }


    }, [Auth, pathname, navigate, hasLoadedPermissions, permissions, userProfileData])
    return (
        <div>
            <Component {...props} />
        </div>
    )
}

export default Protected