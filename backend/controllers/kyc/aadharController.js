const AadharCard = require("../../schema/kyc/aadhar");
const {
  aadhaarVerifyApi,
  aadhaarOtpApi,
  // processAadharImage,
  responseCb,
} = require("../../utils/commonService");
const Users = require("../../schema/user");
const catchAsync = require("./../../utils/catchAsync");
const fs = require("fs").promises;
const activity = require("../../schema/activity");
const dotenv = require("dotenv");
const { liveUsers } = require("../../socketServer");
const {uploadFile} = require('../../bucket')
dotenv.config({ path: "../../config.env" });
const sharp = require('sharp');
async function processAadharImage(file) {

    const bucketFolder = 'public/';

    const compressedImageBuffer = await sharp(file.buffer)
      .resize({ width: 800 })
      .jpeg({ quality: 80 })
      .toBuffer();

    file.buffer = compressedImageBuffer;
    file.originalname = file.originalname.replace(/\.[^/.]+$/, ".jpg");


    const finalKey = await uploadFile(file, bucketFolder);
   
    const imageUrl = encodeURI(`${process.env.AWS_ASSET_URL}${finalKey}`);


        return imageUrl;
}

exports.offlineAadharKyc = catchAsync(async (req, res) => {
  const { Name, Number } = req.body;

  const io = req.app.get("socketio");
  const socketId = liveUsers.get(req.user.id);

  let Adharfront;
  if (req.files.front) {
    const processedFrontBuffer = await processAadharImage(req.files.front[0]);
    Adharfront = processedFrontBuffer;
  }

  let Adharback;
  if (req.files.back) {
    const processedBackBuffer = await processAadharImage(req.files.back[0]);
    Adharback = processedBackBuffer;
  }

  let data = await AadharCard.findOne({ User: req.user.id });

  if (data && data.verified === "unverified") {
    updateAadharCardData(data, Name, Number, Adharfront, Adharback);
    updateUserData(data, Name, io, socketId);
    return res.send(responseCb(true, "success", data));
  }

  const newData = await createNewAadharEntry(
    Name,
    Number,
    Adharfront,
    Adharback,
    req.user.id
  );

  updateUserData(newData, Name, io, socketId);

  const updatedData = await AadharCard.find({}).populate(
    "User",
    "Name Phone holder_name"
  );

  io.emit("setallKycList", {
    status: true,
    msg: "success",
    data: updatedData,
  });

  return res.send(responseCb(true, "success", newData));
});

function updateAadharCardData(data, Name, Number, front, back) {
  data.Name = Name;
  data.Number = Number;
  data.verified = "pending";
  data.front = front;
  data.back = back;
  data.kyctype = "manual";
  data.save();
}

async function createNewAadharEntry(Name, Number, front, back, userId) {
  const newData = new AadharCard({
    Name,
    verified: "pending",
    Number,
    front,
    back,
    User: userId,
    kyctype: "manual",
  });

  await newData.save();
  return newData;
}

async function updateUserData(data, Name, io, socketId) {
  const user = await Users.findById(data.User);

  user.holder_name = Name;
  user.verified = "pending";

  await user.save();

  io.to(socketId).emit("setUserProfile", responseCb(true, "success", user));
}

exports.autoAadharOtp = catchAsync(async (req, res) => {
  const { aadharNumber } = req.body;

  // const response = aadhaarOtpApi({aadharNumber})
  const response = await aadhaarOtpApi({ aadharNumber });
  return res.json({
    status: true,
    msg: "OTP generated successfully",
    data: response.data,
  });
});

exports.autoAadharVerify = catchAsync(async (req, res, next) => {
  const { aadharNumber, otp, transaction_id, Email } = req.body;
  const response = aadhaarVerifyApi(otp, transaction_id);

  if (response.data.data.aadhaar_data) {
    const aadhardata = response.data.data.aadhaar_data;

    // Update AadharCard
    data.Name = aadhardata.name;
    data.Number = aadharNumber;
    data.DOB = aadhardata.date_of_birth;
    data.Gender = aadhardata.gender;
    data.verified = "verified";
    data.Address = `${aadhardata.care_of},<br> ${aadhardata.house}, ${aadhardata.street}, ${aadhardata.district}, ${aadhardata.sub_district}, ${aadhardata.landmark}, ${aadhardata.locality}, ${aadhardata.state}- ${aadhardata.pincode}, ${aadhardata.country}, Mo.-${aadhardata.mobile}, Email.-${aadhardata.email}`;
    data.front = aadhardata.photo_base64;
    await data.save();

    // Update User
    const user = await Users.findById(data.User);
    user.holder_name = aadhardata.name;
    user.Email = Email;
    user.verified = "verified";
    await user.save();

    return res.json(data);
  } else {
    return res.json({ status: false, msg: "Invalid data" });
  }
});

exports.getAadhar = catchAsync(async (req, res) => {
  const data =  await AadharCard.findOne({ User: req.params.id })
  if(!data){
    return res.send({status : false , msg : 'No Data Found' ,data});
  }
    return res.send({status : true , msg : 'success' , data});
  
});

exports.verifyOfflineKyc = catchAsync(async (req, res) => {
  const io = req.app.get('socketio');
  const data = await AadharCard.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  const user = await Users.findById(data.User);

  user.verified = req.body.verified == "verified" ? "verified" : "unverified";
  await user.save();
  const socketId = liveUsers.get(data.User.toString());
  io.to(socketId).emit('setUserProfile',responseCb(true,'success',user))
  res.send(responseCb(true,'success',null));
});

exports.allAadharVerified = catchAsync(async (req, res, next) => {
  const PAGE_SIZE = req.query.limit;
  let queryObject = {};
  if (req.query.status) {
    queryObject.verified = req.query.status;
  }
  let page = req.query.page == 0 ? 0 : parseInt(req.query.page - 1);

  const total = await AadharCard.countDocuments(queryObject);
  const data = await AadharCard.find(queryObject)
    .populate("User", "user_type Phone Name Email")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * page);
  res
    .status(200)
    .send({ totalPages: Math.ceil(total / PAGE_SIZE), data, status: true });
});

//Delete Kyc
exports.deleteKyc = catchAsync(async (req, res, next) => {
  const io = req.app.get('socketio');
  const adminId = req.user.id
  const data = await AadharCard.findById(req.params.id);
  if (!data) {
  return res.send(responseCb(false,"Aadhar Card data not found",null))
  }
  const { front, back, kyctype, User } = data;
  if (kyctype === "auto") {
    await AadharCard.findByIdAndDelete(req.params.id);
  } else if (front && back) {
    await AadharCard.findByIdAndDelete(req.params.id);
  } else {
    await AadharCard.findByIdAndDelete(req.params.id);
  }

  await Users.findOneAndUpdate({ _id: User }, { verified: "unverified" },{new:true});
  await AadharCard.updateMany({ User }, { verified: "reject" });

  const user = await Users.findById(User);
  if (user.verified !== "unverified") {
    const addActivity = new activity({
      User_id: user._id,
      Req_type: "kyc",
      txn_msg: `${user.Name} KYC forcefully deleted by admin using link.`,
      actionBy: req.user.id,
      ip: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
    });
    await addActivity.save();
  }
 const userSocketId = liveUsers.get(user._id.toString());
 io.to(userSocketId).emit('setUserProfile',responseCb(true,'deleted',user))
 const updatedData = await AadharCard.find({}).populate('User','Name Phone holder_name');
  io.emit('setallKycList', {
    status: true,
    msg: "success",
    data: updatedData,
  });
 return res.send(responseCb(true,'deleted',adminId));
});

//Getting data regarding specific user kyc detail by admin

exports.getDataByAdminKycById = catchAsync(async (req, res) => {
  await AadharCard.find({ User: req.params.id })
    .populate("User", "user_type Phone Name Email")
    .sort({ createdAt: -1 })
    .then((ress) => {
     return res.send(responseCb(true,'success',ress));

    })
    .catch((e) => {
      res.status(400).send(e);
      return res.send(responseCb(false,e));
    });
});

//All type  Kyc List in dashboard
exports.getAllTypeKycList = catchAsync(async (req, res) => {
  const PAGE_SIZE = parseInt(req.query._limit) || 10;
  const status = req.query.status;
  const page = parseInt(req.query.page) || 1;
  
  const query = {}; // No initial verification condition
  
  if (status) {
    query.verified = status; // If status is provided, update the query
  }
  
  const total = await AadharCard.countDocuments(query);
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const data = await AadharCard.find(query)
    .populate("User", "user_type Name Phone holder_name Email")
    .sort({ createdAt: -1 })
    .limit(PAGE_SIZE)
    .skip(PAGE_SIZE * (page - 1))
    .lean(); // Using lean queries for better performance
  
  return res.status(200).send(responseCb(true,'success',data));
});


//Kyc completed List in dashboard
// exports.getCompletedKycList = catchAsync(async (req, res) => {
//   const PAGE_SIZE = req.query._limit;
//   let page = req.query.page == 0 ? 0 : parseInt(req.query.page - 1);

//   const total = await AadharCard.countDocuments({ verified: "verified" });
//   const data = await AadharCard.find({ verified: "verified" })
//     .populate("User", "user_type Phone Name Email")
//     .sort({ createdAt: -1 })
//     .limit(PAGE_SIZE)
//     .skip(PAGE_SIZE * page);
//   res.status(200).send({ totalPages: Math.ceil(total / PAGE_SIZE), data });
// });


