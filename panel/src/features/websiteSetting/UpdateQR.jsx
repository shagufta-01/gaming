import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { fetchGatewatSettingData, fetchGatewaySetting, fetchSiteSetting, fetchWebsiteSetting } from './websiteSettingAPI'
import Swal from 'sweetalert2'
import { img_base_url } from '../../utils/commonApiService'

const UpdateQR = () => {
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

    const [depositlimitMax, setDepositlimitMax] = useState('')
    const [isDeposit, setIsDeposit] = useState(false)
    const [isManualDeposit, setIsManualDeposit] = useState(false)
    const [isImbpGateway, setIsImbpGateway] = useState(false)
    const [isDepositUPIGateway, setIsDepositUPIGateway] = useState(false)
    const [isAutoDeposit, setIsAutoDeposit] = useState(false)
    const [battleLimit, setBattleLimit] = useState("")
    const [isWithdrawal, setIsWithdrawal] = useState(false)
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

    const [isImps, SetIsImps] = useState(false);
    const [accountHolderName, setAccountHolderName] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [IfscCode, setIfscCode] = useState('')
    const [manUpiMin, setManUpiMin] = useState('')
    const [manUpiMax, setManUpiMax] = useState('')

    const [manualMultipleUpi, setManualMultipleUpi] = useState([
  { name: "", upiId: "", qrImage: null, minAmount: "", maxAmount: "", active: true }
]);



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
        // ===== UPI RANGE VALIDATION =====

for (let i = 1; i < manualMultipleUpi.length; i++) {

  const prevMax = Number(manualMultipleUpi[i - 1].maxAmount);
  const currentMin = Number(manualMultipleUpi[i].minAmount);

  if (currentMin <= prevMax) {
    Swal.fire({
      icon: "error",
      title: "Invalid UPI Range",
      text: `UPI ${i + 1} minimum amount must be greater than previous max (${prevMax})`
    });
    return;
  }

}
        const formData = new FormData();
        formData.append("manualMultipleUpi", JSON.stringify(manualMultipleUpi));

manualMultipleUpi.forEach((item, i) => {
  if(item.qrImage && typeof item.qrImage !== "string"){
    formData.append(`upiQr${i}`, item.qrImage);
  }
});
        formData.append('WebsiteName', WebsiteName);
        formData.append('WebTitle', WebTitle);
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
        formData.append("isDeposit", isDeposit)
        formData.append("isManualDeposit", isManualDeposit)
        formData.append("isImbpGateway", isImbpGateway)
        formData.append("isDepositUPIGateway", isDepositUPIGateway)
        formData.append("isAutoDeposit", isAutoDeposit)
        formData.append("isWithdrawal", isWithdrawal)
        formData.append("isUpiWithdrawal", isUpiWithdrawal)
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
        
        formData.append("manUpiMax", manUpiMax)
        formData.append("manUpiMin", manUpiMin)

        formData.append("supportYoutube", supportYoutube)
        formData.append("supportFacebook", supportFacebook)
        formData.append("isChatSupport", isChatSupport)
        formData.append("siteMaintenance", siteMaintenance)
        formData.append("offLineKyc", offLineKyc);
        formData.append("isKyc", isKyc);
        formData.append("onLineKyc", onLineKyc);
        formData.append("panCardKyc", panCardKyc);
        formData.append("gameSearch", gameSearch)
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
            setLudoClassicsMsg(res?.payload?.data?.ludoClassicsMsg);
            setLudoSnake(res?.payload?.data?.ludoSnakeMsg);
            setWithdrawalMsg(res?.payload?.data?.withdrawMsg);
            setManUpiMax(res?.payload?.data?.manUpiMax);
            setManUpiMin(res?.payload?.data?.manUpiMin);
            setRkRummy(res?.payload?.data?.rkRummyMsg);
            setRk1g(res?.payload?.data?.rk1g);
            setRk2g(res?.payload?.data?.rk2g);
            setRk3g(res?.payload?.data?.rk3g);
            setEmergencyWithdrawalDeduction(res?.payload?.data?.emergencyWithdrawDeduct)
            setFrndTransComission(res?.payload?.data?.frndTransComission)

            setDepositlimitMin(res?.payload?.data?.depositlimitMin)
            setGSTOnDeposit(res?.payload?.data?.gstOnDeposit)

            setDepositlimitMax(res?.payload?.data?.depositlimitMax)
            setIsDeposit(res?.payload?.data?.isDeposit)
            setBattleLimit(res?.payload?.data?.battleLimit)
            setIsWithdrawal(res?.payload?.data?.isWithdrawal)
            setIsAutoDeposit(res?.payload?.data?.isAutoDeposit)
            setIsManualDeposit(res?.payload?.data?.isManualDeposit)
            setIsImbpGateway(res?.payload?.data?.isImbpGateway)
            setIsDepositUPIGateway(res?.payload?.data?.isDepositUPIGateway)
            setIsBankWithdrawal(res?.payload?.data?.isBankWithdrawal)
            setIsUpiWithdrawal(res?.payload?.data?.isUpiWithdrawal)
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
            const upiList = res?.payload?.data?.manualMultipleUpi;

if (upiList && upiList.length) {
  setManualMultipleUpi(
  upiList.map(item => ({
    ...item
  }))
);
}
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

    const addUpiRow = () => {
  setManualMultipleUpi([
    ...manualMultipleUpi,
    { name: "", upiId: "", qrImage: null, minAmount: "", maxAmount: "", active: true }
  ]);
};

const removeUpiRow = (index) => {
  const arr = [...manualMultipleUpi];
  arr.splice(index,1);
  setManualMultipleUpi(arr);
};

const updateUpiField = (index, field, value) => {
  setManualMultipleUpi(prev => {
    const arr = [...prev];
    arr[index] = {
      ...arr[index],
      [field]: value
    };
    return arr;
  });
};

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
                                        <h2 className="mb-0">Update QR Setting</h2>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <section>






                        <div className='website_setting_main_card'>
                            <div className='row'>
                                {/* Deposit */}
                                <div className='col-lg-6 col-md-6 col-sm-12'>
                                    <div className='players_details_card'>
                                        <h3>QR/ UPI Settings</h3>

                                        <div className='user_details'>
                                            <table>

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
                                                 <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="mannualUpi">Manual Upi Minimum</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="mannualUpi" value={manUpiMin ?? siteSettingData?.manUpiMin} onChange={(e) => setManUpiMin(e.target.value)} />
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td>
                                                        <label className="form-check-label" htmlFor="mannualUpi">Manual Upi Maximum</label>
                                                    </td>
                                                    <td>
                                                        <input className="form-control" type="text" id="mannualUpi" value={manUpiMax ?? siteSettingData?.manUpiMax} onChange={(e) => setManUpiMax(e.target.value)} />
                                                    </td>
                                                </tr>


                                                <button className=" login_register_btn mt-3" onClick={submitSetting}>submit</button>

                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-lg-6 col-md-6 col-sm-12">
                                    <div className="players_details_card website_settings_settings">
                                        <h3>Imps/Account Settings</h3>
                                        <div className="user_details">
                                            <table>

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

                                <div className="col-lg-12 mt-4">
  <div className="players_details_card">
    <h3>Manual Multiple UPI</h3>

    {manualMultipleUpi.map((upi, index) => (
      <div key={index} className="row align-items-center mb-3">

        <div className="col-md-2">
          <input
            className="form-control"
            placeholder="Name"
            value={upi.name}
            onChange={(e) =>
              updateUpiField(index, "name", e.target.value)
            }
          />
        </div>

        <div className="col-md-2">
          <input
            className="form-control"
            placeholder="UPI ID"
            value={upi.upiId}
            onChange={(e) =>
              updateUpiField(index, "upiId", e.target.value)
            }
          />
        </div>

        <div className="col-md-1">
          <input
            className="form-control"
            placeholder="Min"
            value={upi.minAmount}
            onChange={(e) =>
              updateUpiField(index, "minAmount", e.target.value)
            }
          />
        </div>

        <div className="col-md-1">
          <input
            className="form-control"
            placeholder="Max"
            value={upi.maxAmount}
            onChange={(e) =>
              updateUpiField(index, "maxAmount", e.target.value)
            }
          />
        </div>

        <div className="col-md-2">
          <input
            type="file"
            className="form-control"
            onChange={(e) =>
              updateUpiField(index, "qrImage", e.target.files[0])
            }
          />
        </div>

        <div className="col-md-2">
          {upi.qrImage && (
            <img
              src={
                typeof upi.qrImage === "string"
                  ? `${img_base_url}${upi.qrImage}`
                  : URL.createObjectURL(upi.qrImage)
              }
              alt="QR Preview"
              style={{ maxWidth: "80px" }}
            />
          )}
        </div>

        <div className="col-md-1">
          <input
            type="checkbox"
            checked={upi.active}
            onChange={(e) =>
              updateUpiField(index, "active", e.target.checked)
            }
          />
        </div>

        <div className="col-md-1">
          <button
            className="btn btn-danger"
            onClick={() => removeUpiRow(index)}
          >
            X
          </button>
        </div>

      </div>
    ))}

    <div className="mt-3">
      <button className="btn btn-primary me-2" onClick={addUpiRow}>
        + Add UPI
      </button>

      <button className="login_register_btn" onClick={submitSetting}>
        Submit
      </button>
    </div>

  </div>
</div>

                            </div>
                        </div>




                    </section>
                </div>
            </div >
        </>
    )
}

export default UpdateQR
