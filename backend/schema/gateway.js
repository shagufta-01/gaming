const mongoose = require("mongoose")

const GatewaySettingSchema = new mongoose.Schema({
    payWizePayoutActive:{
        type: Boolean,
        default: null
    },
    RazorpayAuto:{
        type: Boolean,
        default: null
    },
    decentroPayout:{
        type: Boolean,
        default: null
    },
    decentroDeposit:{
        type: Boolean,
        default: null
    },
    pinelabDeposit:{
        type: Boolean,
        default: null
    },
    decentroAuto:{
        type: Boolean,
        default: null
    },
    RazorPayKey:{
        type: String,
        default: null
    },
    RazorPaySecretKey:{
        type: String,
        default: null
    },
    AccountName:{
        type: String,
        default: null
    },
    otp: {
        type: String,
        default: '1'
    },
    isCashFreeActive: {
        type: Boolean,
        default: false
    },
    isCashFreePayoutActive: {
        type: Boolean,
        default: false
    },
    isDecentroPayoutActive: {
        type: Boolean,
        default: false
    },
     isPhonePayActive: {
        type: Boolean,
        default: false
    },
     isMypayInActive: {
        type: Boolean,
        default: false
    },
     isMypayOutActive: {
        type: Boolean,
        default: false
    },
     isSubPaisaActive: {
        type: Boolean,
        default: false
    },
     isHaodaPayPayInActive: {
        type: Boolean,
        default: false
    },
     isHaodaPayPayOutActive: {
        type: Boolean,
        default: false
    },
    maxAutopayAmt: {
        type: Number,
        default: 100
    },
    isPayNowOne: {
        type: Boolean,
        default: false
    },
    isPayNowTwo: {
        type: Boolean,
        default: false
    },
    isPayNowThree: {
        type: Boolean,
        default: false
    },
    isPayNowFour: {
        type: Boolean,
        default: false
    },
    isPayNowFive: {
        type: Boolean,
        default: false
    },
    ispaytmWithdrawal: {
        type: Boolean,
        default: false
    },
    isPayOneImage: {
        type: String,
        default: ''
    },
    isPayTwoImage: {
        type: String,
        default: ''
    },
    isPayThreeImage: {
        type: String,
        default: ''
    },
    isPayFourImage: {
        type: String,
        default: ''
    },
    isPayFiveImage: {
        type: String,
        default: '1'
    },
    isRazorPayPayoutActive: {
        type: Boolean,
        default: false
    }
})

const GatewaySettings = mongoose.model("GatewaySettings",GatewaySettingSchema)
module.exports = GatewaySettings