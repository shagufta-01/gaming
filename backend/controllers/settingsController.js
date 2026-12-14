const siteSettings = require("./../schema/settings");
const sharp = require("sharp");
const fs = require("fs");
const {responseCb} = require('./../utils/commonService')
const { findById, findOne } = require("./../schema/settings");
const { send } = require("process");
const catchAsync = require('./../utils/catchAsync');
const helper = require('./../utils/commonService')
const AppError = require('../utils/appError');





exports.settings = catchAsync(async (req, res) => {

  let updatesetting = await siteSettings.findOne({}) || new siteSettings();

  const updateField = (field, value) => {
      if (value !== undefined && value !== null && value !== 'undefined') {
          updatesetting[field] = value;
      }
  };

  /* ---------------- EXISTING UPDATE FIELDS (UNCHANGED) ---------------- */

  updateField('WebTitle', req.body.WebTitle);
  updateField('WebsiteName', req.body.WebsiteName);
  updateField('fiarplayTitle', req.body.fiarplayTitle);
  updateField('gameTabOne' , req.body.gameTabOne);
  updateField('gameTabTwo' , req.body.gameTabTwo);
  updateField('gameTabThree' , req.body.gameTabThree);
  updateField('CompanyAddress', req.body.CompanyAddress);
  updateField('CompanyMobile', req.body.CompanyMobile);
  updateField('companyAccNo', req.body.companyAccNo);
  updateField('companyIfsc', req.body.companyIfsc);
  updateField('companyBankName' , req.body.companyBankName);
  updateField('companyGstNo' , req.body.companyGstNo);
  updateField('version', req.body.version);
  updateField('homeMsg', req.body.homeMsg);
   updateField('minBattleLimit', req.body.minBattleLimit);
  updateField('ludoClassicsMsg', req.body.ludoClassicsMsg);
  updateField('ludoSnakeMsg', req.body.ludoSnakeMsg);
  updateField('rkRummyMsg', req.body.rkRummyMsg);
   updateField('withdrawMsg', req.body.withdrawMsg);
  updateField('rk1g', req.body.rk1g);
  updateField('rk2g', req.body.rk2g);
  updateField('rk3g', req.body.rk3g);
  updateField('ludo1g', req.body.rk3g);
  updateField('ludo2g', req.body.rk3g);
  updateField('ludo3g', req.body.rk3g);
  updateField('userCanLogin', req.body.userCanLogin);
  updateField('supportMail', req.body.supportMail);
  updateField('supportInstagram', req.body.supportInstagram);
  updateField('supportTelegram', req.body.supportTelegram);
  updateField('isChatSupport', req.body.isChatSupport);
  updateField('whatsappSupport', req.body.whatsappSupport);
  updateField('whatsappSupportTwo', req.body.whatsappSupportTwo);
  updateField('whatsappSupportThree', req.body.whatsappSupportThree);
  updateField('whatsappSupportFour', req.body.whatsappSupportFour);
  updateField('supportYoutube', req.body.supportYoutube);
  updateField('supportFacebook', req.body.supportFacebook);
  updateField('emergencyWithdrawDeduct',req.body.emergencyWithdrawDeduct);
  updateField('panelTitle', req.body.panelTitle);
  updateField('CompanyName',req.body.CompanyName);
  updateField('withdrawDeduction', req.body.withdrawDeduction);
  updateField('isLudokingClassic', req.body.isLudokingClassic);
  updateField('isLudokingPopular', req.body.isLudokingPopular);
  updateField('isLudoking1G', req.body.isLudoking1G);
  updateField('isLudokingHost', req.body.isLudokingHost);
  updateField('isLudokingSnake', req.body.isLudokingSnake);
  updateField('isRkludoClassic', req.body.isRkludoClassic);
  updateField('isRkludoPopular', req.body.isRkludoPopular);
  updateField('isRkludo1G', req.body.isRkludo1G);
  updateField('isLudokingroomcode', req.body.isLudokingroomcode);
  updateField('isLudokingPopularroomcode', req.body.isLudokingPopularroomcode);
  updateField('isLudokingHostroomcode', req.body.isLudokingHostroomcode);
  updateField('isLudoking1Groomcode', req.body.isLudoking1Groomcode);
  updateField('isLudokingSnakeroomcode', req.body.isLudokingSnakeroomcode);
  updateField('ishomeMsg', req.body.ishomeMsg);
  updateField('isludoClassicsMsg', req.body.isludoClassicsMsg);
  updateField('isludoSnakeMsg', req.body.isludoSnakeMsg);
  updateField('isrkRummyMsg', req.body.isrkRummyMsg);
  updateField('isrk1g', req.body.isrk1g);
  updateField('isrk2g', req.body.isrk2g);
  updateField('isrk3g', req.body.isrk3g);
  updateField('isludo1g', req.body.isludo1g);
  updateField('isludo2g', req.body.isludo2g);
  updateField('isludo3g', req.body.isludo3g);
  updateField('iscompanyAccNo', req.body.iscompanyAccNo);
  updateField('iscompanyIfsc', req.body.iscompanyIfsc);
  updateField('iscompanyBankName' , req.body.iscompanyBankName);
  updateField('iscompanyGstNo' , req.body.iscompanyGstNo);
  updateField('isgameTabOne' , req.body.isgameTabOne);
  updateField('isgameTabTwo' , req.body.isgameTabTwo);
  updateField('isgameTabThree' , req.body.isgameTabThree);
  updateField('isuserGame', req.body.isuserGame);
  updateField('ludokingroomcodeURL', req.body.ludokingroomcodeURL);
  updateField('ludokingPopularroomcodeURL', req.body.ludokingPopularroomcodeURL);
  updateField('ludoking1GroomcodeURL', req.body.ludoking1GroomcodeURL);
  updateField('ludokingHostroomcodeURL', req.body.ludokingHostroomcodeURL);
  updateField('ludokingSnakeroomcodeURL', req.body.ludokingSnakeroomcodeURL);
  updateField('gameSearch', req.body.gameSearch);
  updateField('autoResult', req.body.autoResult);
  updateField('gameTDS', req.body.gameTDS);
   updateField('commissionRangeludo', req.body.commissionRangeludo);
  updateField('commissionRange2', req.body.commissionRange2);
  updateField('commissionRange3', req.body.commissionRange3);
  updateField('onLineKyc', req.body.onLineKyc);
  updateField('offLineKyc', req.body.offLineKyc);
  updateField('referralCommission', req.body.referralCommission);
  updateField('isReferral', req.body.isReferral);
  updateField('isDeposit', req.body.isDeposit);
  updateField('isDepositUPIGateway', req.body.isDepositUPIGateway);
  updateField('isImbpGateway', req.body.isImbpGateway);
  updateField('isManualDeposit', req.body.isManualDeposit);
  updateField('isAutoDeposit', req.body.isAutoDeposit);
  updateField('isQrWithdrawal',req.body.isQrWithdrawal)
  updateField('depositlimitMin', req.body.depositlimitMin);
  updateField('depositlimitMax', req.body.depositlimitMax);
  updateField('isWithdrawal', req.body.isWithdrawal);
  updateField('isUpiWithdrawal', req.body.isUpiWithdrawal);
  updateField('isBankWithdrawal', req.body.isBankWithdrawal);
  updateField('withdrawalLimitMin', req.body.withdrawalLimitMin);
  updateField('withdrawalLimitMax', req.body.withdrawalLimitMax);
  updateField('autoWithdrawalLimitMax', req.body.autoWithdrawalLimitMax);
  updateField('withdrawTime', req.body.withdrawTime);
  updateField('siteMaintenance', req.body.siteMaintenance);
  updateField('refTds', req.body.refTds);
  updateField('exchangeWalletLimit', req.body.exchangeWalletLimit);
  updateField('ludoBot', req.body.ludoBot);
  updateField('battleLimit', req.body.battleLimit);
  updateField('frndTransComission', req.body.frndTransComission);
  updateField('selfTransComission', req.body.selfTransComission);
  updateField('mannualUpi', req.body.mannualUpi);
  updateField('isKyc', req.body.isKyc);
  updateField('depositDeduction', req.body.depositDeduction);
  updateField('isAbout', req.body.isAbout);
  updateField('isPrivacyPolicy', req.body.isPrivacyPolicy);
  updateField('isRefCancPolicy', req.body.isRefCancPolicy);
  updateField('isTermsCondition', req.body.isTermsCondition);
  updateField('isTds', req.body.isTds);
  updateField('isFairPlay', req.body.isFairPlay);
  updateField('isPaltformComm', req.body.isPaltformComm);
  updateField('isGstPolicy', req.body.isFairPlay);
  updateField('isRespGam', req.body.isRespGam);
  updateField('isGameRules', req.body.isGameRules);
  updateField('isAllPolicy', req.body.isAllPolicy);
    updateField('IfscCode', req.body.IfscCode);
  updateField('accountNumber', req.body.accountNumber);
  updateField("accountHolderName",req.body.accountHolderName)
  updateField("isImps",req.body.isImps)
updateField("refRedeemMin",req.body.refRedeemMin)
  updateField("refRedeemMax",req.body.refRedeemMax)
   updateField("manUpiMin",req.body.manUpiMin)
   updateField("manUpiMax",req.body.manUpiMax)
   updateField("newUser",req.body.newUser)
   updateField("zapSwitch",req.body.zapSwitch)
   updateField("autoDepositLimit",req.body.autoDepositLimit)
   updateField("payUpi",req.body.payUpi)
   
   
   // ===== Manual Multiple UPI =====
let manualMultipleUpi = [];

if (req.body.manualMultipleUpi) {
  try {
    manualMultipleUpi = JSON.parse(req.body.manualMultipleUpi);
  } catch (err) {
    manualMultipleUpi = [];
  }
}

  /* ---- your existing hundreds of updateField remain exactly same ---- */



 


  /* ================= IMAGE PROCESS FUNCTION (EXISTING) ================= */

  const processImage = async (fileKey, targetField) => {
      if (req.files && req.files[fileKey]) {
          const file = req.files[fileKey][0];
          const { buffer } = file;

          const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
          const ref = `${uniqueSuffix}.webp`;

          await sharp(buffer)
              .webp({ quality: 20 })
              .toFile("./public/icon/" + ref);

          updatesetting[targetField] = "public/icon/" + ref;
      }
  };
  
  


  /* ================= PROCESS UPI QR IMAGES ================= */

  for (let i = 0; i < manualMultipleUpi.length; i++) {

      if (req.files && req.files[`upiQr${i}`]) {

          const file = req.files[`upiQr${i}`][0];
          const { buffer } = file;

          const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
          const ref = `${uniqueSuffix}.webp`;

          await sharp(buffer)
              .webp({ quality: 20 })
              .toFile("./public/icon/" + ref);

          manualMultipleUpi[i].qrImage = "public/icon/" + ref;
      }
  }


  /* ================= EXISTING IMAGE PROCESS ================= */

  await Promise.all([
      processImage("favicon", "favicon"),
      processImage("Logo", "Logo"),
      processImage("SmallLogo", "SmallLogo"),
      processImage("LandingImage1", "LandingImage1"),
      processImage("LandingImage2", "LandingImage2"),
      processImage("LandingImage3", "LandingImage3"),
      processImage("LandingImage4", "LandingImage4"),
      processImage("ludokingClassic", "ludokingClassic"),
      processImage("ludokingPopular", "ludokingPopular"),
      processImage("ludoking1G", "ludoking1G"),
      processImage("ludokingHost", "ludokingHost"),
      processImage("ludokingSnake", "ludokingSnake"),
      processImage("rkludoClassic", "rkludoClassic"),
      processImage("rkludoPopular", "rkludoPopular"),
      processImage("rkludo1G", "rkludo1G"),
      processImage("welcomeBanner1", "welcomeBanner1"),
      processImage("welcomeBanner2", "welcomeBanner2"),
      processImage("welcomeBanner3", "welcomeBanner3"),
      processImage("qrCodeImage", "qrCodeImage")
  ]);


  // ===== Replace manualMultipleUpi =====
updatesetting.manualMultipleUpi = manualMultipleUpi;


  /* ================= SAVE SETTINGS ================= */
  


  await updatesetting.save();

  const settings = await siteSettings.find({});

  const io = req.app.get("socketio");
  io.emit("setSettingList", responseCb(true, "success", settings));

  res.status(200).send(responseCb(true, "success", settings));

});


exports.settingsData = catchAsync( async (req, res) => {
  
        const user = await siteSettings.findOne({})
       
         res.status(200).send(responseCb(true, "success", user))  
});

