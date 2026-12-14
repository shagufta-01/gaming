const User = require('../../../schema/user');
const Temp = require('../../../schema/temp/temp');
const Transaction = require('../../../schema/transaction/transaction');
const catchAsync = require('../../../utils/catchAsync');
const jwt = require("jsonwebtoken");
const axios = require('axios');
const SiteSettings = require('../../../schema/settings');
const SECRET_KEY = process.env.SECRET_KEY_TOKEN || "YBDctc0D4odQR1C4zT8raaRjwnbGSOa9XUVQ66GFCYUhbXCEohZZ";
const API_KEY = process.env.API_KEY_BUSTTO || 'CymQRFu7yvAgLEeoBCMrN82iK6jQJyAkCcKGPxXzx1nofnpF36sx';
const API_URL_TOP_UP = "https://admin.bustto.com/api/merchant/external/transaction/top-up/";
const API_URL = "https://admin.bustto.com/api/merchant/external/topup/acknowledgement/";
const API_URL_TRANSACTION = "https://admin.bustto.com/api/merchant/external/transaction/";
const { liveUsers } = require('../../../socketServer');


// Function to generate JWT token
const generateToken = () => {
    const expirationTime = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // 7 days expiration

    return jwt.sign(
        {
            merchant_id: "BM740267",
            name: "Dipti Bet",
            email: "webtechdipti@gmail.com",
            exp: expirationTime,
        },
        SECRET_KEY,
        { algorithm: "HS256" }
    );
};

// Generate token API (optional, if needed separately)
exports.generateToken = catchAsync(async (req, res) => {
    const token = generateToken();
    res.json({ token });
});

function generateUniqueId() {
    let id = '';
    const digits = '0123456789';
    for (let i = 0; i < 12; i++) {
      id += digits[Math.floor(Math.random() * digits.length)];
    }
    return id;
  };

// Initiate order API
const generateRandomName = () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    return Array.from({ length: 8 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
};

exports.initiateOrder = catchAsync(async (req, res) => {
    try {
        const { amount } = req.body;
        const token = generateToken();
        const user = await User.findById(req.user.id);
        const settings = await SiteSettings.findOne({});
        
        if(amount < settings.depositlimitMin  || amount > settings.depositlimitMax){
          return res.status(400).json({status:false,msg:`Min Amount ${settings.withdrawalLimitMin} & Max Amount ${settings.withdrawalLimitMax}`})
      }

        // --- Validate the user's name and fallback to a random alphabetic name if invalid ---
        const nameRegex = /^[a-zA-Z\s]+$/; // Only allows alphabets and spaces
        let sanitizedUserName = nameRegex.test(user.Name) ? user.Name : generateRandomName();
        // -----------------------------------------------------------------------------------

        const headers = {
            "Api-Key": API_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        };

        const uniqueId = generateUniqueId();
        const externalids = "BUSTTO" + uniqueId;

        const payload = {
            payment_mode: "UPI",
            epin_denomination: parseFloat(amount),
            external_order_id: externalids,
            delivery_details: {
                recipient_name: sanitizedUserName,
                recipient_email: user.Email ? user.Email : "blatcherry@gmail.com",
                recipient_phone_number: `+91${user.Phone}`,
                recipient_player_id: user._id.toString(),
            },
        };

        // Make the API request
        const response = await axios.post(API_URL_TOP_UP, payload, { headers });
        const data = response.data.data;

        // Create and save the transaction
        const txn = new Transaction({
            status: "pending",
            Req_type: "deposit",
            payment_gatway: "BUSTTO",
            referenceId: data.external_order_id,
            transaction_id: data.id,
            closing_balance: user.Wallet_balance,
            User_id: user._id,
            amount: parseFloat(data.epin_denomination),
            busstoToken: token,
        });

        const temp = new Temp({
            amount: parseFloat(data.epin_denomination),
            status: "pending",
            closing_balance: user.Wallet_balance,
            Req_type: "deposit",
            user: user._id,
            txn_id: txn._id,
        });

        await txn.save();
        await temp.save();

        // Return success response
        res.json({
            status: true,
            msg: "success",
            data: data.payment_url,
        });
    } catch (error) {
        console.error(error?.response?.data?.detail?.delivery_details?.non_field_errors)
        console.error("Error:", error.response ? error.response.data?.detail?.delivery_details?.recipient_name : error.message);
        res.status(500).json({
            status: false,
            msg: error?.response?.data?.key || "Something went wrong",
        });
    }
});



exports.busttoCb = catchAsync(async (req, res) => {
    console.log(req.body, 'bustto cb');
    const io = req.app.get('socketio');
    console.error(liveUsers,'liveUsers');
    // Find transaction and validate
    const txn = await Transaction.findOne({ transaction_id: req.body.transaction_id, status: { "$ne": "paid" } });
    if (!txn) {
        return res.status(404).json({ status: false, msg: "No transaction found" });
    }

    // Find temporary record
    const temp = await Temp.findOne({ txn_id: txn._id, status: { "$ne": "paid" } });
    if (!temp) {
        return res.status(404).json({ status: false, msg: "No transaction found" });
    }

    // Find user
    const user = await User.findById(txn.User_id);
    if (!user) {
        return res.status(404).json({ status: false, msg: "User not found" });
    }
    const socketId = liveUsers.get(user._id.toString());
    
    console.error(user._id.toString(),'user._id.toString()')
    
    // Extract necessary request data
    const { transaction_id, external_order_id, amount, payment_status, transaction_status, utr_number } = req.body;

    const previousWbal = user.Wallet_balance;
    const updatedWbal = previousWbal + amount;
    const token = txn.busstoToken;

    // Send acknowledgement if conditions are met
    if (payment_status === 'SUCCESS' && transaction_status === 'APPROVED') {
        await sendAcknowledgement(transaction_id, external_order_id, previousWbal, updatedWbal, payment_status, token);
    }

    // Update transaction, temp, and user records based on status
    if (transaction_status === 'SUCCESS') {
        txn.status = 'paid';
        txn.closing_balance += amount;
        txn.order_id = utr_number;

        temp.status = 'paid';
        temp.closing_balance += amount;

        user.Wallet_balance += amount;
        user.totalDeposit += amount;
    } else if (transaction_status === 'REFUNDED' || transaction_status === 'FAILED') {
        txn.status = 'failed';
        temp.status = 'failed';
    }

    // Save all updates concurrently
    await Promise.all([txn.save(), temp.save(), user.save()]);
    
    io.to(socketId).emit('setUserProfile',{status:true,msg:'success',data:user});
    
    console.error(socketId,'socketId')

    res.send('ok');
});

exports.orderStatus = catchAsync(async (req, res) => {
    try {
        const { transactionId } = req.params;
        const token = generateToken(); // Generate authentication token
        const io = req.app.get('socketio');

        const headers = {
            "Api-Key": API_KEY,
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
        };

        // Make the GET request
        const response = await axios.get(`${API_URL_TRANSACTION}${transactionId}`, { headers });
        if(response.data.key !== 'SUCCESS'){
            return res.status(400).json({status:false,msg:"Please try again later"})
        }
        if(response.data.data.transaction_status === 'PENDING'){
           return res.json({
                status: true,
                msg: "Transaction details fetched successfully",
                data: response.data,
            });
        }
        const data = response.data.data;
        

        const txn = await Transaction.findOne({transaction_id:data.id});

        if(!txn){
            return res.status(400).json({status:false,msg:"No transaction found"});
        }

        const temp =  await Temp.findOne({txn_id:txn._id});
        if(!temp){
            return res.status(400).json({status:false,msg:"No transaction found"});
        }
        const user = await User.findById(txn.User_id);
        if(!user){
            res.status(404).json({status:false,msg:"user not found"});
        }
        const socketId = liveUsers.get(user._id.toString());
        if(data.transaction_status === 'SUCCESS'){
            txn.status =  "paid";
            temp.status = 'paid';
            txn.closing_balance += data.denomination;
            temp.closing_balance += data.denomination;
            user.Wallet_balance += data.denomination;
            user.totalDeposit += data.denomination;
        }else if(data.transaction_status === 'REFUNDED' || data.transaction_status === 'FAILED'){
            txn.status =  "failed";
            temp.status = 'failed';
        }
        await txn.save();
        await temp.save();
        await temp.save();
        io.to(socketId).emit('setUserProfile',{status:true,msg:'success',data:user});
        // Send the response back to the client
        res.json({
            status: true,
            msg: "Transaction details fetched successfully",
            data: response.data,
        });

    } catch (error) {
        console.error("Error fetching transaction:", error.response ? error.response.data : error.message);
        res.status(500).json({ status: false, msg: "Failed to fetch transaction details" });
    }
})


const sendAcknowledgement = async (transactionId, topupReferenceId, previousWbal, updatedWbal, externalStatus,token) => {
    try {
        const headers = {
            "Api-Key": API_KEY,
            "Authorization": token,
            "Content-Type": "application/json",
        };

        const payload = {
            transaction_id: transactionId,
            topup_reference_id: topupReferenceId,
            previous_wbal: previousWbal,
            updated_wbal: updatedWbal,
            external_status: externalStatus,
        };
        const response = await axios.post(API_URL, payload, { headers });

        console.log("Acknowledgement Response:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error sending acknowledgement:", error.response ? error.response.data : error.message);
        throw new Error("Failed to send acknowledgement");
    }
};


