import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { fetchGatewatSettingData, fetchGatewaySetting, fetchSiteSetting, fetchWebsiteSetting } from './websiteSettingAPI'
import Swal from 'sweetalert2'
import { img_base_url } from '../../utils/commonApiService'

const WebsiteSettingsComponent = ({ userProfileData }) => {
    const dispatch = useDispatch()
    const [siteSettingData, setSiteSettingData] = useState({})
    const [gatewaySettingData, setGatewaySettingData] = useState({})
    const [WebsiteName, setWebsiteName] = useState('')
    const [WebTitle, setWebTitle] = useState('')
    const [pannelTitle, setPannelTitle] = useState('')
    const [CompanyName, setCompanyName] = useState('')
    const [CompanyMobile, setCompanyMobile] = useState('')
    const [CompanyAccount, setCompanyAccount] = useState('')
    const [CompanyBankName, setCompanyBankName] = useState('')
    const [CompanyIfsc, setCompanyIfsc] = useState('')
    const [CompanyGst, setCompanyGst] = useState('')
    const [CompanyAddress, setCompanyAddress] = useState('')
    const [rightLogo, setRightLogo] = useState(null)
    const [qrCode, setQRCode] = useState(null)
    const [welcomeBanner1, setWelcomeBanner1] = useState(null)
    const [welcomeBanner2, setWelcomeBanner2] = useState(null)
    const [welcomeBanner3, setWelcomeBanner3] = useState(null)
    const [favicon, setFavIcon] = useState(null)
    const [homeMsg, setHomeMsg] = useState('')
    const [ludoClassicsMsg, setLudoClassicsMsg] = useState('')
    const [ludoSnakeMsg, setLudoSnake] = useState('')
    const [withdrawMsg, setWithdrawalMsg] = useState('')
    const [rkRummyMsg, setRkRummy] = useState('')
    const [rk1g, setRk1g] = useState('')
    const [rk2g, setRk2g] = useState('')
    const [rk3g, setRk3g] = useState('')
    const [depositlimitMin, setDepositlimitMin] = useState('')
    const [gstOnDeposit, setGSTOnDeposit] = useState('')
    const [payUpi, setPayUpi] = useState('')
    const [depositlimitMax, setDepositlimitMax] = useState('')
    const [autoDepositLimit, setAutoDepositLimit] = useState('')
    const [isDeposit, setIsDeposit] = useState(false)
    const [isManualDeposit, setIsManualDeposit] = useState(false)
    const [isImbpGateway, setIsImbpGateway] = useState(false)
    const [isDepositUPIGateway, setIsDepositUPIGateway] = useState(false)
    const [isAutoDeposit, setIsAutoDeposit] = useState(false)
    const [battleLimit, setBattleLimit] = useState("")
    const [minBattleLimit, setMinBattleLimit] = useState("")
    const [isWithdrawal, setIsWithdrawal] = useState(false);
    const [isQrWithdrawal, setIsQrWithdrawal] = useState(false);
    const [isBankWithdrawal, setIsBankWithdrawal] = useState(false)
    const [isUpiWithdrawal, setIsUpiWithdrawal] = useState(false)
    const [withdrawalLimitMin, setWithdrawalLimitMin] = useState('')
    const [mannualUpi, setmannualUpi] = useState('')
    const [withdrawalLimitMax, setWithdrawalLimitMax] = useState('')
    const [autoWithdrawalLimitMax, setAutoWithdrawalLimitMax] = useState(0)
    const [withdrawDeduction, setWithdrawalDeduction] = useState('')
    const [withdrawTime, setWithdrawTime] = useState("0")
    const [isReferral, setIsReferral] = useState(false)
    const [referralCommission, setReferralCommission] = useState('')
    const [commissionRangeludo, setCommissionRangeludo] = useState('')
    const [commissionRange2, setCommissionRange2] = useState('')
    const [commissionRange3, setCommissionRange3] = useState('')
    const [refRedeemMin, setrefRedeemMin] = useState("");
    const [refRedeemMax, setrefRedeemMax] = useState("");
    const [supportMail, setSupportMail] = useState('')
    const [supportTelegram, setSupportTelegram] = useState('')
    const [supportInstagram, setSupportInstagram] = useState('')
    const [whatsappSupport, setWhatsappSupport] = useState('')
    const [whatsappSupportTwo, setWhatsappSupportTwo] = useState('')
    const [whatsappSupportThree, setWhatsappSupportThree] = useState('')
    const [whatsappSupportFour, setWhatsappSupportFour] = useState('')
    const [supportFacebook, setSupportFacebook] = useState('')
    const [supportYoutube, setSupportYoutube] = useState('')
    const [isChatSupport, setIsChatSupport] = useState('')
    const [siteMaintenance, setSiteMaintenance] = useState(false)
    const [offLineKyc, setOffLineKyc] = useState(false)
    const [isKyc, setIsKyc] = useState(false)
    const [onLineKyc, setOnLineKyc] = useState(false)
    const [panCardKyc, setPanCardKyc] = useState(false)
    const [gameSearch, setGameSearch] = useState(false)
    const [newUser, setNewUser] = useState(false)
    const [autoResult, setAutoResult] = useState(false)
    const [gameTDS, setGameTDS] = useState('')
    const [referalTDS, setReferalTDS] = useState('')
    const [userCanLogin, setUserCanLogin] = useState(false)
    const [emergencyWithdrawDeduct, setEmergencyWithdrawalDeduction] = useState('')
    const [frndTransComission, setFrndTransComission] = useState('')
    const [ludoBot, setLudoBot] = useState('')
    const [selfTransComission, setSelfTransComission] = useState('')
    const [isAbout, setIsAbout] = useState(false)
    const [isPrivacyPolicy, setIsPrivacyPolicy] = useState(false)
    const [isRefCancPolicy, setIsRefCancPolicy] = useState(false)
    const [isTermsCondition, setIsTermsCondition] = useState(false)
    const [isTds, setIsTds] = useState(false)
    const [isFairPlay, setIsFairPlay] = useState(false)
    const [isPaltformComm, setIsPaltformComm] = useState(false)
    const [isGstPolicy, setIsGstPolicy] = useState(false)
    const [isGameRules, setIsGameRules] = useState(false)
    const [isRespGam, setIsRespGam] = useState(false)
    const [isAllPolicy, setIsAllPolicy] = useState(false)
const [zapSwitch, setZapSwitch] = useState(false);
    const [isImps, SetIsImps] = useState(false);
    const [accountHolderName, setAccountHolderName] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [IfscCode, setIfscCode] = useState('')


    // ========== GATEWAY FRONT PAYMENT HOOKS ================
    const [isMypayOutActive, setIsMyPayOutActive] = useState(false)
    const [payWizePayoutActive, setPayWizePayoutActive] = useState(false)
    const [isRazorPayPayInActive, setisRazorPayPayInActive] = useState(false)
    const [isKmvPayInActive, setisKmvPayInActive] = useState(false)
    const [isKmvPayOutActive, setisKmvPayOutActive] = useState(false)

    // ========== GATEWAY ADMIN PAYMENT HOOKS ================
    const [RazorPayout, setRazorPayout] = useState(false)
    const [KmvPayOut, setKmvPayOut] = useState(false)

    const submitSetting = () => {
        const formData = new FormData();
        formData.append('WebsiteName', WebsiteName);
        formData.append('WebTitle', WebTitle);
        formData.append('minBattleLimit', minBattleLimit);
        formData.append("ludoBot", ludoBot)
        formData.append('panelTitle', pannelTitle);
        formData.append('CompanyName', CompanyName);
        formData.append('CompanyMobile', CompanyMobile);
        formData.append('companyBankName', CompanyBankName);
        formData.append('companyAccNo', CompanyAccount);
        formData.append('companyIfsc', CompanyIfsc);
        formData.append('companyGstNo', CompanyGst);
        formData.append('CompanyAddress', CompanyAddress);
        formData.append("homeMsg", homeMsg)
        formData.append("ludoClassicsMsg", ludoClassicsMsg)
        formData.append("ludoSnakeMsg", ludoSnakeMsg)
        formData.append("rkRummyMsg", rkRummyMsg)
        formData.append("rk1g", rk1g)
        formData.append("rk2g", rk2g)
        formData.append("rk3g", rk3g)
        formData.append("emergencyWithdrawDeduct", emergencyWithdrawDeduct)
        formData.append("depositlimitMin", depositlimitMin)
        formData.append("battleLimit", battleLimit)
        formData.append("depositlimitMax", depositlimitMax)
        formData.append('autoDepositLimit',autoDepositLimit)
        formData.append("isDeposit", isDeposit)
        formData.append("isManualDeposit", isManualDeposit)
        formData.append("isImbpGateway", isImbpGateway)
        formData.append("isDepositUPIGateway", isDepositUPIGateway)
        formData.append("isAutoDeposit", isAutoDeposit)
        formData.append("isWithdrawal", isWithdrawal)
        formData.append("isUpiWithdrawal", isUpiWithdrawal)
        formData.append("isQrWithdrawal", isQrWithdrawal)
        formData.append("isBankWithdrawal", isBankWithdrawal)
        formData.append("withdrawalLimitMin", withdrawalLimitMin)
        formData.append("mannualUpi", mannualUpi)
        formData.append("withdrawalLimitMax", withdrawalLimitMax)
        formData.append('autoWithdrawalLimitMax', autoWithdrawalLimitMax)
        formData.append('withdrawDeduction', withdrawDeduction)
        formData.append("isReferral", isReferral)
        formData.append("referralCommission", referralCommission)
        formData.append("commissionRangeludo", commissionRangeludo)
        formData.append("commissionRange2", commissionRange2)
        formData.append("commissionRange3", commissionRange3)
        formData.append("withdrawTime", withdrawTime)
        formData.append("supportMail", supportMail)
        formData.append("supportTelegram", supportTelegram)
        formData.append("supportInstagram", supportInstagram)
        formData.append("whatsappSupport", whatsappSupport)
        formData.append("whatsappSupportTwo", whatsappSupportTwo)
        formData.append("whatsappSupportThree", whatsappSupportThree)
        formData.append("whatsappSupportFour", whatsappSupportFour)
        formData.append("frndTransComission", frndTransComission)
        formData.append("withdrawMsg", withdrawMsg)
        formData.append("newUser", newUser)
formData.append("zapSwitch", zapSwitch);
        formData.append("supportYoutube", supportYoutube)
        formData.append("supportFacebook", supportFacebook)
        formData.append("isChatSupport", isChatSupport)
        formData.append("siteMaintenance", siteMaintenance)
        formData.append("offLineKyc", offLineKyc);
        formData.append("isKyc", isKyc);
        formData.append("onLineKyc", onLineKyc);
        formData.append("panCardKyc", panCardKyc);
        formData.append("gameSearch", gameSearch)
        formData.append("autoResult", autoResult)
        formData.append("gameTDS", gameTDS)
        formData.append("referalTDS", referalTDS)
        formData.append("userCanLogin", userCanLogin)
        formData.append("Logo", rightLogo)
        formData.append("qrCodeImage", qrCode)
        formData.append("welcomeBanner1", welcomeBanner1)
        formData.append("welcomeBanner2", welcomeBanner2)
        formData.append("welcomeBanner3", welcomeBanner3)
        formData.append("favicon", favicon)
        formData.append("selfTransComission", selfTransComission)
        formData.append("isAbout", isAbout)
        formData.append("isPrivacyPolicy", isPrivacyPolicy)
        formData.append("isRefCancPolicy", isRefCancPolicy)
        formData.append("isTermsCondition", isTermsCondition)
        formData.append("isTds", isTds)
        formData.append("isFairPlay", isFairPlay)
        formData.append("isPaltformComm", isPaltformComm)
        formData.append("isGstPolicy", isGstPolicy)
        formData.append("isGameRules", isGameRules)
        formData.append("isRespGam", isRespGam)
        formData.append("isAllPolicy", isAllPolicy)
        formData.append("gstOnDeposit", gstOnDeposit)
        formData.append("isImps", isImps);
        formData.append("accountHolderName", accountHolderName);
        formData.append("accountNumber", accountNumber);
        formData.append("IfscCode", IfscCode);
        formData.append("payUpi", payUpi);






        dispatch(fetchWebsiteSetting(formData)).then((res) => {
            if (res?.payload?.status) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });
                dispatch(fetchSiteSetting())
            } else {
                Swal.fire({
                    title: "You are not authorised",
                    icon: "error"
                });
            }
        });
    }


    useEffect(() => {
        dispatch(fetchSiteSetting()).then((res) => {
            setSiteSettingData(res?.payload?.data);
            setWebsiteName(res?.payload?.data?.WebsiteName);
            setLudoBot(res?.payload?.data?.ludoBot)
            setMinBattleLimit(res?.payload?.data?.minBattleLimit)
            setPayUpi(res?.payload?.data?.payUpi)
            setWebTitle(res?.payload?.data?.WebTitle);
            setPannelTitle(res?.payload?.data?.panelTitle);
            setCompanyName(res?.payload?.data?.CompanyName);
            setCompanyMobile(res?.payload?.data?.CompanyMobile);
            setCompanyBankName(res?.payload?.data?.companyBankName)
            setCompanyAccount(res?.payload?.data?.companyAccNo)
            setCompanyGst(res?.payload?.data?.companyGstNo)
            setCompanyIfsc(res?.payload?.data?.companyIfsc)
            setCompanyAddress(res?.payload?.data?.CompanyAddress);
            setRightLogo(res?.payload?.data?.rightLogo);
            setQRCode(res?.payload?.data?.qrCodeImage);
            setWelcomeBanner1(res?.payload?.data?.welcomeBanner1);
            setWelcomeBanner2(res?.payload?.data?.welcomeBanner2);
            setWelcomeBanner3(res?.payload?.data?.welcomeBanner3);
            setFavIcon(res?.payload?.data?.favicon);
            setHomeMsg(res?.payload?.data?.homeMsg);
            setZapSwitch(res?.payload?.data?.zapSwitch);
            setLudoClassicsMsg(res?.payload?.data?.ludoClassicsMsg);
            setLudoSnake(res?.payload?.data?.ludoSnakeMsg);
            setWithdrawalMsg(res?.payload?.data?.withdrawMsg);
            setRkRummy(res?.payload?.data?.rkRummyMsg);
            setRk1g(res?.payload?.data?.rk1g);
            setRk2g(res?.payload?.data?.rk2g);
            setRk3g(res?.payload?.data?.rk3g);
            setEmergencyWithdrawalDeduction(res?.payload?.data?.emergencyWithdrawDeduct)
            setFrndTransComission(res?.payload?.data?.frndTransComission)

            setDepositlimitMin(res?.payload?.data?.depositlimitMin)
            setGSTOnDeposit(res?.payload?.data?.gstOnDeposit)

            setDepositlimitMax(res?.payload?.data?.depositlimitMax)
            setAutoDepositLimit(res?.payload?.data?.autoDepositLimit)
            setIsDeposit(res?.payload?.data?.isDeposit)
            setBattleLimit(res?.payload?.data?.battleLimit)
            setMinBattleLimit(res?.payload?.data?.minBattleLimit)
            setIsWithdrawal(res?.payload?.data?.isWithdrawal)
            setIsAutoDeposit(res?.payload?.data?.isAutoDeposit)
            setIsManualDeposit(res?.payload?.data?.isManualDeposit)
            setIsImbpGateway(res?.payload?.data?.isImbpGateway)
            setIsDepositUPIGateway(res?.payload?.data?.isDepositUPIGateway)
            setIsBankWithdrawal(res?.payload?.data?.isBankWithdrawal)
            setIsUpiWithdrawal(res?.payload?.data?.isUpiWithdrawal)
            setIsQrWithdrawal(res?.payload?.data?.isQrWithdrawal)
            setWithdrawalLimitMin(res?.payload?.data?.withdrawalLimitMin)
            setmannualUpi(res?.payload?.data?.mannualUpi)
            setWithdrawalDeduction(res?.payload?.data?.withdrawDeduction)
            setWithdrawalLimitMax(res?.payload?.data?.withdrawalLimitMax)
            setAutoWithdrawalLimitMax(res?.payload?.data?.autoWithdrawalLimitMax)
            setWithdrawTime(res?.payload?.data?.withdrawTime)
            setIsReferral(res?.payload?.data?.isReferral)
            setReferralCommission(res?.payload?.data?.referralCommission)
            setCommissionRangeludo(res?.payload?.data?.commissionRangeludo)
            setCommissionRange2(res?.payload?.data?.commissionRange2)
            setCommissionRange3(res?.payload?.data?.commissionRange3)
            setSupportMail(res?.payload?.data?.supportMail)
            setSupportTelegram(res?.payload?.data.supportTelegram)
            setSupportInstagram(res?.payload?.data?.supportInstagram)
            setWhatsappSupport(res?.payload?.data?.whatsappSupport)
            setWhatsappSupportTwo(res?.payload?.data?.whatsappSupportTwo)
            setWhatsappSupportThree(res?.payload?.data?.whatsappSupportThree)
            setWhatsappSupportFour(res?.payload?.data?.whatsappSupportFour)
            setSupportFacebook(res?.payload?.data?.supportFacebook)
            setSupportYoutube(res?.payload?.data?.supportYoutube)
            setIsChatSupport(res?.payload?.data?.isChatSupport)
            setGameSearch(res?.payload?.data?.gameSearch)
            setNewUser(res?.payload?.data?.newUser)
            setAutoResult(res?.payload?.data?.autoResult)
            setGameTDS(res?.payload?.data?.gameTDS)
            setReferalTDS(res?.payload?.data?.referalTDS)
            setSiteMaintenance(res?.payload?.data?.siteMaintenance)
            setOffLineKyc(res?.payload?.data?.offLineKyc)
            setIsKyc(res?.payload?.data?.isKyc)
            setOnLineKyc(res?.payload?.data?.onLineKyc)
            setPanCardKyc(res?.payload?.data?.panCardKyc)
            setUserCanLogin(res?.payload?.data?.userCanLogin)
            setSelfTransComission(res?.payload?.data?.selfTransComission)
            // console.log(res?.payload?.data?.selfTransComission,"res?.payload?.data?.selfTransComission")
            setIsAbout(res?.payload?.data?.isAbout)
            setIsPrivacyPolicy(res?.payload?.data?.isPrivacyPolicy)
            setIsRefCancPolicy(res?.payload?.data?.isRefCancPolicy)
            setIsTermsCondition(res?.payload?.data?.isTermsCondition)
            setIsTds(res?.payload?.data?.isTds)
            setIsFairPlay(res?.payload?.data?.isFairPlay)
            setIsPaltformComm(res?.payload?.data?.isPaltformComm)
            setIsGstPolicy(res?.payload?.data?.isGstPolicy)
            setIsGameRules(res?.payload?.data?.isGameRules)
            setIsRespGam(res?.payload?.data?.isRespGam)
            setIsAllPolicy(res?.payload?.data?.isAllPolicy)
            SetIsImps(res?.payload?.data?.isImps);
            setAccountHolderName(res?.payload?.data?.accountHolderName)
            setAccountNumber(res?.payload?.data?.accountNumber)
            setIfscCode(res?.payload?.data?.IfscCode)
        })
    }, [])

    const submitGewaySetting = () => {
        const formData = new FormData();
        formData.append("isMypayOutActive", isMypayOutActive)
        formData.append("payWizePayoutActive", payWizePayoutActive)
        formData.append("isRazorPayPayInActive", isRazorPayPayInActive)
        formData.append("isKmvPayInActive", isKmvPayInActive)
        formData.append("isKmvPayOutActive", isKmvPayOutActive)
        formData.append("RazorPayout", RazorPayout)
        formData.append("KmvPayOut", KmvPayOut)

        dispatch(fetchGatewaySetting(formData)).then((res) => {
            if (res?.payload?.status) {
                Swal.fire({
                    title: res?.payload?.msg,
                    icon: "success"
                });
                dispatch(fetchGatewatSettingData())
            } else {
                Swal.fire({
                    title: "You are not authorised",
                    icon: "error"
                });
            }
        });
    }


    useEffect(() => {
        dispatch(fetchGatewatSettingData()).then((res) => {
            setGatewaySettingData(res?.payload?.data);
            setIsMyPayOutActive(res?.payload.data?.isMypayOutActive)
            setPayWizePayoutActive(res?.payload?.data?.payWizePayoutActive)
            setisKmvPayInActive(res?.payload?.data?.isKmvPayInActive)
            setisKmvPayOutActive(res?.payload?.data?.isKmvPayOutActive)
            setRazorPayout(res?.payload?.data?.RazorPayout)
            setKmvPayOut(res?.payload?.data?.KmvPayOut)
        })
    }, [])






    return (
        <>
            <div className="main_content">
                <div className="container-fluid">
                    <div className="page-header">
                        <div className="page-block">
                            <div className="row align-items-center">
                                <div className="col-md-12">
                                    <div className="page-header-title">
                                        <h2 className="mb-0">website Setting</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>



                        {userProfileData.user_type === "Admin" && <div className="website_setting_main_card">
                            <h1>Referral/Commission Settings</h1>
                            <div className="row">
                                {/* Ludo king Classic */}
                                <div className="col-lg-6 col-md-6 col-sm-12">
                                    <div className="players_details_card">
                                        <h3> Referral/Commission</h3>
                                        <div className="user_details">
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="Referral"
                                                        >
                                                            Referral Enable
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input
                                                                className="form-check-input"
                                                                type="checkbox"
                                                                id="Referral"
                                                                checked={isReferral}
                                                                onChange={(e) =>
                                                                    setIsReferral(e.target.checked)
                                                                }
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="refComm"
                                                        >
                                                            Referal Commission
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="refComm"
                                                            value={
                                                                referralCommission ??
                                                                siteSettingData?.referralCommission
                                                            }
                                                            onChange={(e) =>
                                                                setReferralCommission(e.target.value)
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="commissionRangeludo"
                                                        >
                                                            Commission (%)
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="commissionRangeludo"
                                                            value={
                                                                commissionRangeludo ??
                                                                siteSettingData?.commissionRangeludo
                                                            }
                                                            onChange={(e) =>
                                                                setCommissionRangeludo(e.target.value)
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="commissionRange2"
                                                        >
                                                            50 to 250 Commission (%)
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="commissionRange2"
                                                            value={
                                                                commissionRange2 ??
                                                                siteSettingData?.commissionRange2
                                                            }
                                                            onChange={(e) =>
                                                                setCommissionRange2(e.target.value)
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="commissionRange3"
                                                        >
                                                            Above 250 to 500 Commission (Rupee)
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="commissionRange3"
                                                            value={
                                                                commissionRange3 ??
                                                                siteSettingData?.commissionRange3
                                                            }
                                                            onChange={(e) =>
                                                                setCommissionRange3(e.target.value)
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="battleLimit"
                                                        >
                                                            Battle Limit{" "}
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="battleLimit"
                                                            value={
                                                                battleLimit ?? siteSettingData?.battleLimit
                                                            }
                                                            onChange={(e) => setBattleLimit(e.target.value)}
                                                        />
                                                    </td>
                                                </tr>


                                                <tr>
                                                    <td>
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor="minbattleLimit"
                                                        >
                                                            Min bet Limit{" "}
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="minbattleLimit"
                                                            value={
                                                                minBattleLimit ?? siteSettingData?.minBattleLimit
                                                            }
                                                            onChange={(e) => setMinBattleLimit(e.target.value)}
                                                        />
                                                    </td>
                                                </tr>


                                                <button
                                                    className=" login_register_btn mt-3"
                                                    onClick={submitSetting}
                                                >
                                                    submit
                                                </button>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>}
                        <div className="col-lg-12 col-md-12 col-sm-12">
                            <div className="players_details_card website_settings_settings">
                                <h3>Imps/Account Settings</h3>
                                <div className="user_details">
                                    <table>
                                        <tr>
                                            <td>
                                                <label className="form-check-label" htmlFor="IMPS">
                                                    IMPS Enable
                                                </label>
                                            </td>
                                            <td>
                                                <div className="form-check form-switch">
                                                    <input
                                                        className="form-check-input"
                                                        type="checkbox"
                                                        id="IMPS"
                                                        checked={isImps}
                                                        onChange={(e) => SetIsImps(e.target.checked)}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <label
                                                    className="form-check-label"
                                                    htmlFor="accountHolderName"
                                                >
                                                    Account Holder Name{" "}
                                                </label>
                                            </td>
                                            <td>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    id="accountHolderName"
                                                    value={
                                                        accountHolderName ?? siteSettingData?.accountHolderName
                                                    }
                                                    onChange={(e) => setAccountHolderName(e.target.value)}
                                                />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <label
                                                    className="form-check-label"
                                                    htmlFor="accountNumber"
                                                >
                                                    Account Number{" "}
                                                </label>
                                            </td>
                                            <td>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    id="accountNumber"
                                                    value={
                                                        accountNumber ?? siteSettingData?.accountNumber
                                                    }
                                                    onChange={(e) => setAccountNumber(e.target.value)}
                                                />
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <label
                                                    className="form-check-label"
                                                    htmlFor="IfscCode"
                                                >
                                                    Ifsc Code
                                                </label>
                                            </td>
                                            <td>
                                                <input
                                                    className="form-control"
                                                    type="text"
                                                    id="IfscCode"
                                                    value={
                                                        IfscCode ?? siteSettingData?.IfscCode
                                                    }
                                                    onChange={(e) => setIfscCode(e.target.value)}
                                                />
                                            </td>
                                        </tr>
                                        <button
                                            className=" login_register_btn mt-3"
                                            onClick={submitSetting}
                                        >
                                            submit
                                        </button>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* AUTO DEPOSIT / MANUALDEPOSIT  */}
                        <div className='website_setting_main_card'>
                            <h1>Deposit Settings</h1>
                            <div className='row'>
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3>Auto Deposit / Manual Deposit</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                          <td>
                            <label
                              className="form-check-label"
                              htmlFor="zapSwitch"
                            >
                              Zap GATEWAY
                            </label>
                          </td>
                          <td>
                            <div className="form-check form-switch">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id="zapSwitch"
                                checked={zapSwitch}
                                onChange={(e) => setZapSwitch(e.target.checked)}
                              />
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <label
                              className="form-check-label"
                              htmlFor="payUpi"
                            >
                              Multiple Upi
                            </label>
                          </td>
                          <td>
                            <div className="form-check form-switch">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id="payUpi"
                                checked={payUpi}
                                onChange={(e) => setPayUpi(e.target.checked)}
                              />
                            </div>
                          </td>
                        </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isAutoDeposit">Auto Deposit</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isAutoDeposit" checked={isAutoDeposit} onChange={(e) => setIsAutoDeposit(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isManualDeposit">Manual Deposit</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isManualDeposit" checked={isManualDeposit} onChange={(e) => setIsManualDeposit(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isImbpGateway">IMBP Deposit</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isImbpGateway" checked={isImbpGateway} onChange={(e) => setIsImbpGateway(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isDepositUPIGateway">Upi Gateway Deposit</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isDepositUPIGateway" checked={isDepositUPIGateway} onChange={(e) => setIsDepositUPIGateway(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>


                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>

                                    </div>

                                </div>

                            </div>
                        </div>


                        {/* END  */}

                        <div className='website_setting_main_card'>
                            <h1>All Kyc Settings</h1>
                            <div className='row'>
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3>Offline / Online Kyc</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="offLineKyc">Aaddhar Offline KYC</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="offLineKyc" checked={offLineKyc} onChange={(e) => setOffLineKyc(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="onLineKyc">Aaddhar Online KYC</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="onLineKyc" checked={onLineKyc} onChange={(e) => setOnLineKyc(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isKyc">Kyc off/on</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isKyc" checked={isKyc} onChange={(e) => setIsKyc(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>

                                    </div>

                                </div>

                            </div>
                        </div>


                        <div className='website_setting_main_card'>
                            <h1>Deposit / Withdrawal Settings</h1>
                            <div className='row'>
                                {/* Deposit */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> Deposit</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Deposit"> Enable</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="Deposit" checked={isDeposit} onChange={(e) => setIsDeposit(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="GstDeposit">GST Deposit (%)</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="GstDeposit" value={gstOnDeposit ?? siteSettingData?.gstOnDeposit} onChange={(e) => setGSTOnDeposit(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Depositmin">Deposit Limit Min</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Depositmin" value={depositlimitMin ?? siteSettingData?.depositlimitMin} onChange={(e) => setDepositlimitMin(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="DepositMax">Deposit Limit Max</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="DepositMax" value={depositlimitMax ?? siteSettingData?.depositlimitMax} onChange={(e) => setDepositlimitMax(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="DepositMax">Auto Deposit Limit</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="DepositMax" value={autoDepositLimit ?? siteSettingData?.autoDepositLimit} onChange={(e) => setAutoDepositLimit(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="selfTransComission">Winning to Wallet Transfer (%)</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="selfTransComission" value={selfTransComission ?? siteSettingData?.selfTransComission} onChange={(e) => setSelfTransComission(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="qr_code" >Deposit QR Code </label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="file" id="qr_code" onChange={(e) => setQRCode(e.target.files[0])}
                                                            accept="image/*" />

                                                        <img style={{ maxWidth: "100px" }} src={`${img_base_url}${siteSettingData?.qrCodeImage}`} alt="Preview" className="img-fluid mt-2" />

                                                    </td>

                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="mannualUpi">Manual Upi</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="mannualUpi" value={mannualUpi ?? siteSettingData?.mannualUpi} onChange={(e) => setmannualUpi(e.target.value)} />
                                                    </td>
                                                </tr>


                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div>

                                {/* Withdrawal */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3>All Withdrawal</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="bankWithdrawal">Withdrawal</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="bankWithdrawal" checked={isWithdrawal} onChange={(e) => setIsWithdrawal(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="UPIWithdrawal">UPI Withdrawal</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="UPIWithdrawal" checked={isUpiWithdrawal} onChange={(e) => setIsUpiWithdrawal(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isQrWithdrawal">QR Withdrawal</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isQrWithdrawal" checked={isQrWithdrawal} onChange={(e) => setIsQrWithdrawal(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="isBankWithdrawal">Bank Withdrawal</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="isBankWithdrawal" checked={isBankWithdrawal} onChange={(e) => setIsBankWithdrawal(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>



                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Withdrawalmin">Withdrawal Limit Min</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Withdrawalmin" value={withdrawalLimitMin ?? siteSettingData?.withdrawalLimitMin} onChange={(e) => setWithdrawalLimitMin(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WithdrawalMax">Withdrawal Limit Max</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="WithdrawalMax" value={withdrawalLimitMax ?? siteSettingData?.withdrawalLimitMax} onChange={(e) => setWithdrawalLimitMax(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WtW"> Wallet to Wallet Transfer (%)</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="WtW" value={frndTransComission ?? siteSettingData?.frndTransComission} onChange={(e) => setFrndTransComission(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="AutoWithdrawal">Auto Withdrawal Limit</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="AutoWithdrawal" value={autoWithdrawalLimitMax ?? siteSettingData?.autoWithdrawalLimitMax} onChange={(e) => setAutoWithdrawalLimitMax(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="withdrawDeduction"> Withdrawal Deduction (%)</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="withdrawDeduction" value={withdrawDeduction ?? siteSettingData?.withdrawDeduction} onChange={(e) => setWithdrawalDeduction(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="withdrawDeduction"> Emergency Withdrawal Deduction (%)</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="withdrawDeduction" value={emergencyWithdrawDeduct ?? siteSettingData?.emergencyWithdrawDeduct} onChange={(e) => setEmergencyWithdrawalDeduction(e.target.value)} />
                                                    </td>
                                                </tr>



                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WithdrwalTime">Withdrwal Time(minutes)</label>
                                                    </td>
                                                    <td>
                                                        <input
                                                            className="form-control"
                                                            type="text"
                                                            id="WithdrwalTime"
                                                            // value={(withdrawTime ? (withdrawTime / 3600000) : '') ?? (siteSettingData?.withdrawTime ? (siteSettingData.withdrawTime / 3600000) : '')}
                                                            // onChange={(e) => setWithdrawTime(parseInt(e.target.value) * 3600000)} // Convert hours back to milliseconds
                                                            value={(withdrawTime !== undefined ? (withdrawTime / 60000) : '') ?? (siteSettingData?.withdrawTime !== undefined ? (siteSettingData.withdrawTime / 60000) : '')}
                                                            onChange={(e) => {
                                                                const value = parseInt(e.target.value);
                                                                setWithdrawTime(isNaN(value) ? 0 : value * 60000); // Convert minutes back to milliseconds, handle NaN by setting 0
                                                            }}
                                                        />
                                                    </td>
                                                </tr>
                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {userProfileData.user_type === "Admin" && <div className='website_setting_main_card'>
                            <h1>Support</h1>
                            <div className='row'>
                                {/* Support */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> Support</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Companyphone">Phone Support</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Companyphone" value={CompanyMobile ?? siteSettingData?.CompanyMobile} onChange={(e) => setCompanyMobile(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Mail"> Mail</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Mail" value={supportMail ?? siteSettingData?.supportMail}
                                                            onChange={(e) => setSupportMail(e.target.value)} />

                                                    </td>
                                                </tr>


                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="instagram">Instagram</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="instagram" value={supportInstagram ?? siteSettingData?.supportInstagram}
                                                            onChange={(e) => setSupportInstagram(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="instagram">Facebook</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="instagram" value={supportFacebook ?? siteSettingData?.supportFacebook}
                                                            onChange={(e) => setSupportFacebook(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="instagram">Youtube</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="instagram" value={supportYoutube ?? siteSettingData?.supportYoutube}
                                                            onChange={(e) => setSupportYoutube(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Telegram">Telegram</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Telegram" value={supportTelegram ?? siteSettingData?.setSupportTelegram}
                                                            onChange={(e) => setSupportTelegram(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WhatsApp">WhatsApp</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="WhatsApp" value={whatsappSupport ?? siteSettingData?.whatsappSupport}
                                                            onChange={(e) => setWhatsappSupport(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WhatsApp2">WhatsApp 2</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="WhatsApp2" value={whatsappSupportTwo ?? siteSettingData?.whatsappSupportTwo}
                                                            onChange={(e) => setWhatsappSupportTwo(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WhatsApp3">WhatsApp 3</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="WhatsApp3" value={whatsappSupportThree ?? siteSettingData?.whatsappSupportThree}
                                                            onChange={(e) => setWhatsappSupportThree(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WhatsApp4">WhatsApp 4</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="WhatsApp4" value={whatsappSupportFour ?? siteSettingData?.whatsappSupportFour}
                                                            onChange={(e) => setWhatsappSupportFour(e.target.value)} />
                                                    </td>
                                                </tr>


                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div>
                                {/* Page settings */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> Pages</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="allpolicy">All Policy</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="allpolicy" checked={isAllPolicy} onChange={(e) => setIsAllPolicy(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="aboutus">About Us</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="aboutus" checked={isAbout} onChange={(e) => setIsAbout(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="PPC">Privacy Policy</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="PPC" checked={isPrivacyPolicy} onChange={(e) => setIsPrivacyPolicy(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="RCP">Refund / Cancellation Policy</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="RCP" checked={isRefCancPolicy} onChange={(e) => setIsRefCancPolicy(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="TC">Terms & Conditions</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="TC" checked={isTermsCondition} onChange={(e) => setIsTermsCondition(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="tds">TDS Policy</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="tds" checked={isTds} onChange={(e) => setIsTds(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="FPP">Fair Play Policy</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="FPP" checked={isFairPlay} onChange={(e) => setIsFairPlay(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="pfc">Platform Commission</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="pfc" checked={isPaltformComm} onChange={(e) => setIsPaltformComm(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="GST">GST Policy</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="GST" checked={isGstPolicy} onChange={(e) => setIsGstPolicy(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Responsible">Responsible Gaming</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="Responsible" checked={isRespGam} onChange={(e) => setIsRespGam(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="gamerules">Game Rules</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="gamerules" checked={isGameRules} onChange={(e) => setIsGameRules(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>



                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>}

                        {/* other setting box */}
                        <div className='website_setting_main_card'>
                            <h1>Other Setting</h1>
                            <div className='row'>
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> Site Maintainance Setting</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Login">User Login</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="Login" checked={userCanLogin} onChange={(e) => setUserCanLogin(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="SiteMaintainance">Site Maintainance</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="SiteMaintainance" checked={siteMaintenance} onChange={(e) => setSiteMaintenance(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="GameSearch">Game Search</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="GameSearch" checked={gameSearch} onChange={(e) => setGameSearch(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="NewUser">
                                                            New User Login
                                                        </label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input
                                                                className="form-check-input"
                                                                type="checkbox"
                                                                id="NewUser"
                                                                checked={newUser}
                                                                onChange={(e) => setNewUser(e.target.checked)}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="GameSearch">Auto Results</label>
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch">
                                                            <input className="form-check-input" type="checkbox" id="GameSearch" checked={autoResult} onChange={(e) => setAutoResult(e.target.checked)} />
                                                        </div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="GameSearch">No of Bot Tables</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="webname"
                                                            value={ludoBot ?? siteSettingData?.ludoBot}
                                                            onChange={(e) => setLudoBot(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>

                                    {/* Welcome screen Image */}

                                    {/* <div className='players_details_card'>
                                        <h3> Welcome Screen Image Setting</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="rightlogo" >Banner Image 1</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="file" id="rightlogo" onChange={(e) => setWelcomeBanner1(e.target.files[0])}

                                                            accept="image/*" />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="rightlogo" >Banner Image 2</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="file" id="rightlogo" onChange={(e) => setWelcomeBanner2(e.target.files[0])}

                                                            accept="image/*" />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="rightlogo" >Banner Image 3</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="file" id="rightlogo" onChange={(e) => setWelcomeBanner3(e.target.files[0])}

                                                            accept="image/*" />
                                                    </td>
                                                </tr>
                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div> */}
                                </div>


                                {/* <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> Company Basic Info</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="webname">Website Name</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="webname"
                                                            value={WebsiteName ?? siteSettingData?.WebsiteName}
                                                            onChange={(e) => setWebsiteName(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="webtitle" >Website Title</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="webtitle" value={WebTitle ?? siteSettingData?.WebTitle}
                                                            onChange={(e) => setWebTitle(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="pannelTitle" >Pannel Title</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="pannelTitle" value={pannelTitle ?? siteSettingData?.pannelTitle}
                                                            onChange={(e) => setPannelTitle(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="CompanyName">Company Name</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="CompanyName" value={CompanyName ?? siteSettingData?.CompanyName} onChange={(e) => setCompanyName(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="CompanyAddress">Company Address</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="CompanyAddress" value={CompanyAddress ?? siteSettingData?.CompanyAddress} onChange={(e) => setCompanyAddress(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="rightlogo" >Website Logo</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="file" id="rightlogo" onChange={(e) => setRightLogo(e.target.files[0])}

                                                            accept="image/*" />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="leftlogo" >Fav Icon</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="file" id="leftlogo" onChange={(e) => setFavIcon(e.target.files[0])}

                                                            accept="image/*" />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Companyphone">Company Account No.</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Companyphone" value={CompanyAccount ?? siteSettingData?.CompanyAccount} onChange={(e) => setCompanyAccount(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Companyphone">Company Bank Name</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Companyphone" value={CompanyBankName ?? siteSettingData?.CompanyBankName} onChange={(e) => setCompanyBankName(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Companyphone">IFSC Code </label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Companyphone" value={CompanyIfsc ?? siteSettingData?.CompanyIfsc} onChange={(e) => setCompanyIfsc(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="Companyphone">Company GST No. </label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="Companyphone" value={CompanyGst ?? siteSettingData?.CompanyGst} onChange={(e) => setCompanyGst(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div> */}







                                <div className='col-lg-12 col-md-12 col-sm-12'>
                                    <div className='players_details_card website_settings_settings'>
                                        <h3> Website Message</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="homepagemsg" >Home Page Message</label>
                                                    </td>
                                                    <td>
                                                        <textarea rows="4" cols="50" className="form-control" type="text" id="homepagemsg" value={homeMsg ?? siteSettingData?.homeMsg} onChange={(e) => setHomeMsg(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="LudoClassicMessage">Ludo Snake Message</label>
                                                    </td>
                                                    <td>
                                                        <textarea rows="4" cols="50" className=" form-control" type="text" id="LudoClassicMessage" value={ludoSnakeMsg ?? siteSettingData?.ludoSnakeMsg} onChange={(e) => setLudoSnake(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="LudomanualMessage">Ludo Classics Message</label>
                                                    </td>
                                                    <td>
                                                        <textarea rows="4" cols="50" className=" form-control" type="text" id="LudomanualMessage" value={ludoClassicsMsg ?? siteSettingData?.ludoClassicsMsg} onChange={(e) => setLudoClassicsMsg(e.target.value)} />
                                                    </td>
                                                </tr>

                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="WithdrawalMessage">Withdrawal Message</label>
                                                    </td>
                                                    <td>
                                                        <textarea rows="4" cols="50" className=" form-control" type="text" id="WithdrawalMessage" value={withdrawMsg ?? siteSettingData?.withdrawMsg} onChange={(e) => setWithdrawalMsg(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div>


                            </div>
                        </div>

                        {/* Payment front Gateway Setting */}
                        {userProfileData.user_type === "SuperAdmin" && <div className='website_setting_main_card'>
                            <h1>Frontend Payment Gateway Setting</h1>
                            <div className='row'>
                                {/* RozorPay */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> PayWize</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tbody>
                                                    <tr>
                                                        <td>
                                                            <label className="form-check-label" htmlFor="isRazorPayPayInActive"> Busto In</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="isRazorPayPayInActive" checked={isRazorPayPayInActive} onChange={(e) => setisRazorPayPayInActive(e.target.checked)} />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>
                                                            <label className="form-check-label" htmlFor="RozorPayOut"> Paywize Out</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="RozorPayOut" checked={isMypayOutActive} onChange={(e) => setIsMyPayOutActive(e.target.checked)} />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    <button className="login_register_btn mt-3" onClick={submitGewaySetting}>Submit</button>

                                                </tbody>
                                            </table>

                                        </div>
                                    </div>
                                </div>

                                {/* kvm */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> FrontEnd KMV Pay</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tbody>
                                                    <tr>
                                                        <td>
                                                            <label className="form-check-label" htmlFor="isKmvPayInActive"> KmvPay In</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="isKmvPayInActive" checked={isKmvPayInActive} onChange={(e) => setisKmvPayInActive(e.target.checked)} />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>
                                                            <label className="form-check-label" htmlFor="RozorPayOut"> KmvPay Out</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="RozorPayOut" checked={isKmvPayOutActive} onChange={(e) => setisKmvPayOutActive(e.target.checked)} />
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    <button className="login_register_btn mt-3" onClick={submitGewaySetting}>Submit</button>

                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>



                            </div>

                        </div>}


                        {/* Payment ADMIN Gateway Setting */}
                        {/* <div className='website_setting_main_card'>
                            <h1>Admin Payment Gateway Setting</h1>
                            <div className='row'>
                               
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> Paywize</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tbody>

                                                    <tr>
                                                        <td>
                                                            <label className="form-check-label" htmlFor="RazorPayout"> Paywize Out</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="RazorPayout" checked={payWizePayoutActive} onChange={(e) => setPayWizePayoutActive(e.target.checked)} />
                                                            </div>
                                                        </td>
                                                    </tr>

                                                    <button className="login_register_btn mt-3" onClick={submitGewaySetting}>Submit</button>

                                                </tbody>
                                            </table>

                                        </div>
                                    </div>
                                </div>

                            
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3> MY PAY</h3>
                                        <div className='user_details'>
                                            <table>
                                                <tbody>

                                                    <tr>
                                                        <td>
                                                            <label className="form-check-label" htmlFor="KmvPayOut"> My PayOut</label>
                                                        </td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="KmvPayOut" checked={isMypayOutActive} onChange={(e) => setIsMyPayOutActive(e.target.checked)} />
                                                            </div>
                                                        </td>
                                                    </tr>

                                                    <button className="login_register_btn mt-3" onClick={submitGewaySetting}>Submit</button>

                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>



                            </div>

                        </div> */}


                    </section>
                </div>
            </div >
        </>
    )
}

export default WebsiteSettingsComponent
