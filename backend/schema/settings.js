const mongoose = require("mongoose")

const SiteSettingsSchema = new mongoose.Schema({
    WebTitle:{
        type: String,
        default: ''
    },
    WebsiteName: {
        type: String,
        default: null
    },
    gameTabOne:{
        type: String,
        default: null
    },
     minBattleLimit :{
        type:Number,
        default : 0
    },
    gameTabTwo:{
        type: String,
        default: null
    },
    gameTabthree:{
        type: String,
        default: null
    },
     withdrawMsg: {
        type: String,
        default: null
    },
    CompanyName: {
        type: String,
        default: null
    },
    CompanyMobile: {
        type: String,
        default: null
    },
    CompanyAddress: {
        type: String,
        default: null
    },
    companyAccNo: {
        type: String,
        default: null
    },
    companyIfsc: {
        type: String,
        default: null
    },
    companyBankName: {
        type: String,
        default: null
    },
    companyGstNo: {
        type: String,
        default: null
    },
    isQrWithdrawal:{
        type: Boolean,
        default: false
    },
    favicon:{
        type: String,
        default: null
    },
    Logo: {
        type: String,
        default: null
    },
    SmallLogo: {
        type: String,
        default: null
    },
    LandingImage1: {
        type: String,
        default: null
    },
    LandingImage2: {
        type: String,
        default: null
    },
    LandingImage3: {
        type: String,
        default: null
    },
    LandingImage4: {
        type: String,
        default: null
    },
    welcomeBanner1: {
        type: String,
        default: null
    },
    welcomeBanner2: {
        type: String,
        default: null
    },
    welcomeBanner3: {
        type: String,
        default: null
    },
    
    isImps: {
        type: Boolean,
        default: false
    },
    isDepositUPIGateway: {
        type: Boolean,
        default: false
    },
      isImbpGateway: {
        type: Boolean,
        default: false
    },
    accountNumber:{
        type:Number,
        default:0
    },
    IfscCode:{
        type:String,
        default:null
    },
    accountHolderName:{
        type:String,
        default:null
    },
    
    isgameTabOne:{
        type: Boolean,
        default: false
    },
    isgameTabTwo:{
        type: Boolean,
        default: false
    },
    isgameTabThree:{
        type: Boolean,
        default: false
    },
    isLandingImage1: {
        type: Boolean,
        default: false
    },
    isLandingImage2: {
        type: Boolean,
        default: false
    },
    isLandingImage3: {
        type: Boolean,
        default: false
    },
    isLandingImage4: {
        type: Boolean,
        default: false
    },
    version: {
        type: String,
        default: null
    },
    homeMsg: {
        type: String,
        default: null
    },
    ludoClassicsMsg: {
        type: String,
        default: null
    },
    ludoSnakeMsg: {
        type: String,
        default: null
    },
    rkRummyMsg: {
        type: String,
        default: null
    },
    rk1g: {
        type: String,
        default: null
    },
    rk2g: {
        type: String,
        default: null
    },
    rk3g: {
        type: String,
        default: null
    },
    ludo1g: {
        type: String,
        default: null
    },
    ludo2g: {
        type: String,
        default: null
    },
    ludo3g: {
        type: String,
        default: null
    },
    userCanLogin: {
        type: Boolean,
        default: false
    },
    ludokingClassic: {
        type: String,
        default: null
    },
    ludokingHost: {
        type: String,
        default: null
    },
    ludokingSnake: {
        type: String,
        default: null
    },
    rkludoPopular: {
        type: String,
        default: null
    },
    rkludo1G: {
        type: String,
        default: null
    },
    ludokingroomcodeURL: {
        type: String,
        default: null
    },
    ludokingPopularroomcodeURL: {
        type: String,
        default: null
    },

    ludokingHostroomcodeURL: {
        type: String,
        default: null
    },
    ludoking1GroomcodeURL: {
        type: String,
        default: null
    },
    ludokingSnakeroomcodeURL: {
        type: String,
        default: null
    },
    panelTitle: {
        type: String,
        default: null
    },
    withdrawDeduction: {
        type: String,
        default: null
    },
    ishomeMsg: {
        type: Boolean,
        default: false
    },
    isludoClassicsMsg: {
        type: Boolean,
        default: false
    },
  
    isludoSnakeMsg: {
        type: Boolean,
        default: false
    },
    isrkRummyMsg: {
        type: Boolean,
        default: false
    },
    isrk1g: {
        type: Boolean,
        default: false
    },
    isrk2g: {
        type: Boolean,
        default: false
    },
    isrk3g: {
        type: Boolean,
        default: false
    },
    isludo1g: {
        type: Boolean,
        default: false
    },
    isludo2g: {
        type: Boolean,
        default: false
    },
    isludo3g: {
        type: Boolean,
        default: false
    },
    
    isLudokingroomcode: {
        type: Boolean,
        default: false
    },
    isLudokingPopularroomcode: {
        type: Boolean,
        default: false
    },
    isLudokingHostroomcode: {
        type: Boolean,
        default: false
    },
    isLudoking1Groomcode: {
        type: Boolean,
        default: false
    },
    isLudokingSnakeroomcode: {
        type: Boolean,
        default: false
    },
    
    isLudokingClassic: {
        type: Boolean,
        default: false
    },
    isLudokingPopular: {
        type: Boolean,
        default: false
    },
    isLudokingHost: {
        type: Boolean,
        default: false
    },
    isLudoking1G: {
        type: Boolean,
        default: false
    },
    isLudokingSnake: {
        type: Boolean,
        default: false
    },
    isRkludoClassic: {
        type: Boolean,
        default: false
    },
    isRkludoPopular: {
        type: Boolean,
        default: false
    },
    isRkludo1G: {
        type: Boolean,
        default: false
    },
    gameSearch: {
        type: Boolean,
        default: false
    },
    isDeposit: {
        type: Boolean,
        default: false
    },
    isAutoDeposit: {
        type: Boolean,
        default: false
    },
    isManualDeposit: {
        type: Boolean,
        default: false
    },
    isWithdrawal: {
        type: Boolean,
        default: false
    },
    isUpiWithdrawal: {
        type: Boolean,
        default: false
    },
    isBankWithdrawal: {
        type: Boolean,
        default: false
    },
    iscompanyAccNo: {
        type: Boolean,
        default: false
    },
    iscompanyIfsc: {
        type: Boolean,
        default: false
    },
    iscompanyGstNo: {
        type: Boolean,
        default: false
    },
    iscompanyBankName: {
        type: Boolean,
        default: false
    },
    isuserGame:{
        type: Boolean,
        default: false
    },
    withdrawTime: {
        type: String,
        default: 0
    },
    depositlimitMin: {
        type: Number,
        default: 10
    },
    depositlimitMax: {
        type: Number,
        default: 500
    },
    withdrawalLimitMin: {
        type: Number,
        default: 95
    },
    withdrawalLimitMax: {
        type: Number,
        default: 500
    },
    autoWithdrawalLimitMax: {
        type: Number,
        default: 100
    },
    emergencyWithdrawDeduct :{
        type :Number,
        default : 0
    },
    siteMaintenance: {
        type: Boolean,
        default: true
    },
    gameTDS: {
        type: Number,
        default: 30
    },
    refTds: {
        type: Number,
        default: 5
    },
    ludoBot: {
        type:Number,
        default:0
    },
    isReferral: {
        type: Boolean,
        default: true
    },
    referralCommission: {
        type: Number,
        default: 0
    },
    commissionRangeludo: {
        type: Number,
        default: 0
    },
    commissionRange2: {
        type: Number,
        default: 5
    },
    offLineKyc: {
        type: Boolean,
        default: true
    },
    onLineKyc: {
        type: Boolean,
        default: true
    },
    commissionRange3: {
        type: Number,
        default: 2
    },
    supportMail: {
        type: String,
        default: null
    },
    supportInstagram: {
        type: String,
        default: null
    },
    supportYoutube:{
        type:String,
        default:null
    },
    supportTelegram: {
        type: String,
        default: null
    },
    whatsappSupport: {
        type: String,
        default: null
    },
    whatsappSupportTwo: {
        type: String,
        default: null
    },
    whatsappSupportThree: {
        type: String,
        default: null
    },
    whatsappSupportFour: {
        type: String,
        default: null
    },
    supportFacebook: {
        type: String,
        default: null
    },
    qrCodeImage: {
        type: String,
        default: null
    },
    isChatSupport: {
        type: Boolean,
        default: false
    },
    isAbout: {
        type: Boolean,
        default: false
    },
    isPrivacyPolicy: {
        type: Boolean,
        default: false
    },
    isRefCancPolicy: {
        type: Boolean,
        default: false
    },
    isTermsCondition: {
        type: Boolean,
        default: false
    },
    isTds: {
        type: Boolean,
        default: false
    },
    isFairPlay: {
        type: Boolean,
        default: false
    },
    isPaltformComm: {
        type: Boolean,
        default: false
    },
    isGstPolicy: {
        type: Boolean,
        default: false
    },
    isRespGam: {
        type: Boolean,
        default: false
    },
    isGameRules: {
        type: Boolean,
        default: false
    },
    isAllPolicy: {
        type: Boolean,
        default: false
    },
    commissionRangeludo:{
        type:Number,
        default:5
    },
    exchangeWalletLimit:{
        type:Number,
        default:25
    },
    battleLimit :{
        type:Number,
        default : 0
    },
    frndTransComission: {
        type: Number,
        default: 0
    },
    selfTransComission: {
        type: Number,
        default: 0
    },
    mannualUpi:{
        type:String,
        default:null
    },
    isKyc:{
        type:Boolean,
        default:true
    },
    depositDeduction:{
        type:Number,
        default:0
    },
    gstOnDeposit:{
        type:Number,
        default:0
    },
    
      refRedeemMin:{
        type:Number,
        default:0
    },
    
     refRedeemMax:{
        type:Number,
        default:0
    },
    autoResult:{
        type:Boolean,
        default:false
    },
    manUpiMin:{
        type:Number,
        default:0
    },
    manUpiMax:{
        type:Number,
        default:0
    },
    newUser:{
        type:Boolean,
        default:true
    },
    zapSwitch: {
        type: Boolean,
        default: false
    },
    payUpi: {
        type: Boolean,
        default: false
    },
    autoDepositLimit: {
        type: Number,
        default: 0
    },
    
    manualMultipleUpi: [
  {
    name: {
      type: String
    },
    upiId: {
      type: String
    },
    qrImage: {
      type: String
    },
    minAmount: {
      type: Number
    },
    maxAmount: {
      type: Number
    },
    active: {
      type: Boolean,
      default: true
    }
  }
]
}
)

const SiteSettings = mongoose.model("SiteSettings",SiteSettingsSchema)
module.exports = SiteSettings