const {validateAadhaar} = require("../../utils/commonService");
const AadharCard = require('../../schema/kyc/aadhar');

const validateAadharForOtp = async (req, res, next) => {
    const { aadharNumber } = req.body;
    if (!validateAadhaar(aadharNumber)) {
        return res.status(400).json({ status: false, msg: 'Not a valid Aadhar Number' });
    }
    // Check if Aadhar Number is already verified
    let aadharNumberData = await AadharCard.findOne({ Number: parseInt(aadharNumber) });
    if (aadharNumberData) {
        return res.json({ status: false, msg: 'Aadhar Number already verified with us' });
    }
    // Check if KYC is already verified or pending
    let data = await AadharCard.findOne({ User: req.user.id });
    if (data && (data.verified === "verified" || data.verified === "pending")) {
        const statusMsg = data.verified === "verified" ? 'Your KYC is already verified. Please connect with admin' : 'KYC already submitted. Please wait for admin verification';
        return res.json({ status: false, msg: statusMsg });
    }
    next();
};

const validateAadharForVerify = async (req, res, next) => {
    const { aadharNumber, transaction_id } = req.body;
    if (!transaction_id || !validateAadhaar(aadharNumber)) {
        return res.json({ status: false, msg: 'Invalid transaction ID or Aadhar Number' });
    }

    let data = await AadharCard.findOne({ User: req.user.id });

    if (data && data.verified === "verified") {
        return res.json({ status: false, msg: 'Your KYC is already verified. Please connect with admin' });
    }

    if (data && data.verified === "pending") {
        return res.json({ status: false, msg: 'KYC already submitted. Please wait for admin verification' });
    }
    next();
};

const validateOfflineAadharKyc = async (req, res, next) => {
    const { Name, Email, DOB, Number } = req.body;
    if (!Name) {
        return res.status(400).json({ status: false, msg: 'Name is Required Field' });
    }

    // if (!Email) {
    //     return res.status(400).json({ status: false, msg: 'Email is Required Field' });
    // }

    // if (!DOB) {
    //     return res.status(400).json({ status: false, msg: 'DOB is Required Field' });
    // }

    if (!req.files?.front) {
        return res.status(400).json({ status: false, msg: 'front image is Required Field' });
    }
    if (!req.files?.back) {
        return res.status(400).json({ status: false, msg: 'back image is Required Field' });
    }

    // Check if Aadhar Number is already verified
    const aadharNumberData = await AadharCard.findOne({ Number });
    if (aadharNumberData) {
        return res.json({ status: false, msg: 'Aadhar Number already verified with us' });
    }
    // Validate Aadhar Number format
    if (!validateAadhaar(Number)) {
        return res.status(400).json({ status: false, msg: 'Not a valid Aadhar Number' });
    }
    // Find Aadhar card data for the current user
    let data = await AadharCard.findOne({ User: req.user.id });

    if (data && data.verified === "verified") {
        return res.send({ status: false, msg: 'Your KYC is already verified. Please connect with admin' });
    }
    // Handle pending KYC
    if (data && data.verified === "pending") {
        return res.send({ status: false, msg: 'KYC already submitted. Please wait for admin verification' });
    }
    next();
};

module.exports = {validateAadharForOtp,validateAadharForVerify,validateOfflineAadharKyc}