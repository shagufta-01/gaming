const GatewaySettings = require("./../schema/gateway");
const { findById, findOne } = require("./../schema/settings");
const { send } = require("process");
const sharp = require("sharp");
const fs = require("fs");
const catchAsync = require("./../utils/catchAsync");
const AppError = require("../utils/appError");
const {responseCb} = require('../utils/commonService')
// const path = require("path");


exports.gatewaySettings = catchAsync(async (req, res) => {
  let updatesetting = await GatewaySettings.findOne({});

  if (!updatesetting) {
      updatesetting = new GatewaySettings();
  }
  const {
      RazorDeposit,
      RazorpayAuto,
      decentroPayout,
      decentroDeposit,
      decentroAuto,
      RazorPayKey,
      RazorPaySecretKey,
      AccountName,
      pinelabDeposit,
      isCashFreeActive,
      isPhonePayActive,
      isHaodaPayPayInActive,
      isHaodaPayPayOutActive,
      isMypayInActive,
      isMypayOutActive,
      ispaytmWithdrawal,
      isSubPaisaActive,
      isRazorPayPayoutActive,
      otp,
      payWizePayoutActive
  } = req.body;
  
  updatesetting.RazorDeposit = RazorDeposit || updatesetting.RazorDeposit;
  updatesetting.RazorpayAuto = RazorpayAuto || updatesetting.RazorpayAuto;
  updatesetting.decentroPayout = decentroPayout || updatesetting.decentroPayout;
  updatesetting.decentroDeposit = decentroDeposit || updatesetting.decentroDeposit;
  updatesetting.decentroAuto = decentroAuto || updatesetting.decentroAuto;
  updatesetting.RazorPayKey = RazorPayKey || updatesetting.RazorPayKey;
  updatesetting.RazorPaySecretKey = RazorPaySecretKey || updatesetting.RazorPaySecretKey;
  updatesetting.AccountName = AccountName || updatesetting.AccountName;
  updatesetting.pinelabDeposit = pinelabDeposit || updatesetting.pinelabDeposit;
  updatesetting.isCashFreeActive = isCashFreeActive || updatesetting.isCashFreeActive;
  updatesetting.isPhonePayActive = isPhonePayActive || updatesetting.isPhonePayActive;
  updatesetting.isHaodaPayPayInActive = isHaodaPayPayInActive || updatesetting.isHaodaPayPayInActive;
  updatesetting.isHaodaPayPayOutActive = isHaodaPayPayOutActive || updatesetting.isHaodaPayPayOutActive;
  updatesetting.isMypayInActive = isMypayInActive || updatesetting.isMypayInActive;
  updatesetting.isMypayOutActive = isMypayOutActive || updatesetting.isMypayOutActive;
  updatesetting.ispaytmWithdrawal = ispaytmWithdrawal || updatesetting.ispaytmWithdrawal;
  updatesetting.isSubPaisaActive = isSubPaisaActive || updatesetting.isSubPaisaActive;
  updatesetting.isRazorPayPayoutActive = isRazorPayPayoutActive || updatesetting.isRazorPayPayoutActive;
  updatesetting.otp = otp || updatesetting.otp;
  updatesetting.payWizePayoutActive = payWizePayoutActive || updatesetting.payWizePayoutActive;

  await updatesetting.save();
  res.send(responseCb(true,'suceess',updatesetting));
});



exports.gatewaySttingsChnageQr = catchAsync(  async (req, res) => {
   
      const { status, image_type } = req.body;
      const updatesetting = await GatewaySettings.findById(req.body.settingId);

      if (typeof req.files.image !== "undefined") {
        fs.access("./public/icon", (error) => {
          if (error) {
            fs.mkdirSync("./public/icon");
          }
        });
        const { buffer, originalname } = req.files.image[0];
        const uniqueSuffix =
          Date.now() + "-1-" + Math.round(Math.random() * 1e9);

        const ref = `${uniqueSuffix}.png`;
        //console.log(buffer);
        await sharp(buffer)
          .webp({ quality: 20 })
          .toFile("./public/icon/" + ref);
        console.error(
          "https://service-v1.rkadda.com/public/icon/" + ref,
          image_type
        );
        if (image_type == "PayNowOne") {
          updatesetting["isPayOneImage"] = "public/icon/" + ref; //req.files.Logo[0].path
        } else if (image_type == "PayNowTwo") {
          updatesetting["isPayTwoImage"] = "public/icon/" + ref;
        } else if (image_type == "PayNowThree") {
          updatesetting["isPayThreeImage"] = "public/icon/" + ref;
        } else if (image_type == "PayNowFour") {
          updatesetting["isPayFourImage"] = "public/icon/" + ref;
        } else {
          updatesetting["isPayFiveImage"] = "public/icon/" + ref;
        }
      }
      if (image_type == "PayNowOne") {
        updatesetting["isPayNowOne"] = status;
      } else if (image_type == "PayNowTwo") {
        updatesetting["isPayNowTwo"] = status;
      } else if (image_type == "PayNowThree") {
        updatesetting["isPayNowThree"] = status;
      } else if (image_type == "PayNowFour") {
        updatesetting["isPayNowFour"] = status;
      } else {
        updatesetting["isPayNowFive"] = status;
      }
      updatesetting[image_type] = status;
      await updatesetting.save();
      res.send({ status: "success", data: updatesetting });
    
  });

exports.gatewaySettingsData = catchAsync(async (req, res) => {
      const data = await GatewaySettings.findOne();
      res.send(responseCb(true,'success',data));
  });



