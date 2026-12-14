const mongoose = require("mongoose")

const pageSettingSchema = new mongoose.Schema({
   
    aboutPageTitle: {
        type: String,
        default: null
    },
    aboutPageDesc: {
        type: String,
        default: null
    },
    privacyPageTitle: {
        type: String,
        default: null
    },
    privacyPageDesc: {
        type: String,
        default: null
    },
    refPageTitle: {
        type: String,
        default: null
    },
    refPageDesc: {
        type: String,
        default: null
    },
    tcPageTitle: {
        type: String,
        default: null
    },
    tcPageDesc: {
        type: String,
        default: null
    },
    tdsPageTitle: {
        type: String,
        default: null
    },
       withdrawDesc: {
        type: String,
        default: null
    },
    depositDesc: {
        type: String,
        default: null
    },
    referDesc: {
        type: String,
        default: null
    },
    tdsPageDesc: {
        type: String,
        default: null
    },
    resGamePageTitle: {
        type: String,
        default: null
    },
    resGamePageDesc: {
        type: String,
        default: null
    },
    gameRulesDesc: {
        type: String,
        default: null
    },
    fiarplayTitle:{
        type: String,
        default : null
    },
    fairplayDesc:{
        type: String,
        default :null
    },
    gstPageTitle:{
        type: String,
        default :null
    },
    gstPageDesc:{
        type: String,
        default :null
    },
    platformPageTitle:{
        type: String,
        default :null
    },
    platformPageDesc:{
        type: String,
        default :null
    },
    action_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null, 
      },
}, { timestamps: true })

const pageSetting = mongoose.model("PageSetting", pageSettingSchema)
module.exports = pageSetting