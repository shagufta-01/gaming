const User = require("../schema/user")
const axios = require("axios");
const sharp = require('sharp');
const RunningGame = require('../schema/runningGame')
const fs = require('fs').promises;
const dataStore = [];


const code_gen = async () => {
    let code = Math.floor(Math.random() * 1000000);
    let check = await User.findOne({ referral_code: code });
    if (check) {
        return code_gen();
    }
    return code;
};

const validateAadhaar = (aadhaarNumber) => {
    const aadhaarRegex = /^\d{12}$/;
    return aadhaarRegex.test(aadhaarNumber);
  }

const aadhaarVerifyApi = async (params) => {
    const dataInput = JSON.stringify({
        "otp": params.otp,
        "include_xml": true,
        "share_code": "1234"
    });
    const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: 'https://api.gridlines.io/aadhaar-api/boson/submit-otp',
        headers: {
            'X-API-Key': process.env.AADHAR_API_KEY,
            'X-Auth-Type': 'API-Key',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Transaction-ID': params.transaction_id,
            'Cookie': 'GCLB=CIaC-crKrPrm1gE; __cf_bm=0aeUBYa7X0b.WfFK0Yg1XR1AAvjNo7XvqF5NLkI8Ckw-1693560552-0-AR1AAhBoQxTTdgaBhRQ0vtBCLABp8OxsopDTQYbKyYQfvSyiodF+lM5/TjtLm1CN8GoF5dC9wcHW7Od/5KkQv1o='
        },
        data: dataInput
    };
    const response = await axios.request(config);
    return response
}

const aadhaarOtpApi = async (params) => {
    // Generate OTP for Aadhar verification
    const dataInput = JSON.stringify({
        "aadhaar_number": params.aadharNumber.toString(),
        "consent": "Y"
    });
    const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: 'https://api.gridlines.io/aadhaar-api/boson/generate-otp',
        headers: {
            'X-API-Key': process.env.AADHAR_API_KEY,
            'X-Auth-Type': 'API-Key',
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        data: dataInput
    };
    const response = await axios.request(config).then((response) => {
        return response.data
        });
        return response
}

const roleBase = (...roles) => {
  return (req, res, next) => {
      if (!req.user || !roles.includes(req.user.user_type)) {
          return res.status(400).json({ status: false, msg: "You are not authorized" });
      }
      next();
  };
};

async function processAadharImage(file) {
    await fs.mkdir("public/kycdoc", { recursive: true });
    const buffer = file.buffer;
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ref = `${uniqueSuffix}.webp`;
    await sharp(buffer).webp({ quality: 20 }).toFile("public/kycdoc/" + ref);
    // console.log(ref);
    return "public/kycdoc/" + ref;
}

const responseCb = (status,msg,data,token)=>{
    if(token){
        return {status,msg,data,token}
    }else{
        return {status,msg,data}
    }
    
}

function validateEmail(email) {
    var re = /\S+@\S+\.\S+/;
    return re.test(email);
  }

function todayDate(datetime = new Date()) {
      var now = new Date();
      let newDate = new Date(now.getTime() + (5 * 60 * 60 * 1000) + (30 * 60 * 1000));
      newDate.setUTCHours(0, 0, 0, 0);
  
      let formattedDate = newDate.toISOString();
      // console.error(formattedDate, 'formattedDate1');
      return formattedDate;
  }

  // Function to insert data into the array
  function insertData(item) {
    dataStore.push(item);
  }
  
  // Function to remove data from the array
  function removeData(item) {
    const index = dataStore.indexOf(item);
    if (index !== -1) {
      dataStore.splice(index, 1);
    }
  }
  
  // Function to check if data exists in the array
  function checkData(item) {
    return dataStore.includes(item.toString());
  }
  
  // Function to check data and insert if it doesn't exist, then remove after 10 seconds
  function checkAndInsertData(item) {
    if (!checkData(item.toString())) {
      insertData(item.toString());
      setTimeout(() => {
        removeData(item.toString());
      }, 10000); // 10 seconds in milliseconds
      return false; // Data inserted
    }
    return true; // Data already exists
  }
  
  // Function to check if both values exist in the array; insert if not, and return false
  function checkBothValues(value1, value2) {
  
    if (!dataStore.includes(value1.toString()) && !dataStore.includes(value2.toString())) {
      // At least one value is missing, so insert both
      insertData(value1.toString());
      insertData(value2.toString());
      setTimeout(() => {
        removeData(value1.toString());
        removeData(value2.toString());
      }, 10000); // 10 seconds in milliseconds
      // console.error(dataStore,'dataStore')
      return false;
    }
  //   console.error('already have data')
    return true; // Both values already exist
  }

  async function prevCreated(creator, acceptor) {
    const games = await RunningGame.deleteMany({ Status: "new", lock: false, Created_by: creator });

    const games1 = await RunningGame.deleteMany({ Status: "new", lock: false, Created_by: acceptor });

}
async function prevRequested(creator, acceptor) {
    // for creator 
    const creatorGames = await RunningGame.findOneAndUpdate({ Status: "requested", lock: false, Accepetd_By: creator },
        { $set: { lock: true } },
        { returnOriginal: false });

    if (creatorGames && creatorGames.length) {
        creatorGames.forEach(async ele => {
            ele.Accepetd_By = null;
            ele.Status = "new";
            ele.lock = false;
            ele.Acceptor_by_Creator_at = null;
            await ele.save();
        })

    }

    const creatorGames1 = await RunningGame.deleteMany({ Status: "requested", lock: false, Created_by: creator });

    // for acceptor 
    const acceptorGames = await RunningGame.findOneAndUpdate({ Status: "requested", Accepetd_By: acceptor, lock: false },
        { $set: { lock: true } },
        { returnOriginal: false });

    if (acceptorGames && acceptorGames.length) {
        acceptorGames.forEach(async ele => {
            ele.Accepetd_By = null;
            ele.Status = "new";
            ele.lock = false;
            ele.Acceptor_by_Creator_at = null;
            await ele.save();
        })

    }

    const acceptorGames1 = await RunningGame.deleteMany({ Status: "requested", Created_by: acceptor, lock: false })
}

module.exports = {code_gen,validateAadhaar,aadhaarVerifyApi,aadhaarOtpApi,roleBase,processAadharImage,responseCb,validateEmail,todayDate,prevRequested,prevCreated,checkBothValues,checkAndInsertData,removeData}