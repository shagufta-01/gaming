const crypto = require("crypto");
const axios = require("axios");
const catchAsync = require("../../../utils/catchAsync");
const Transaction = require("../../../schema/transaction/transaction");
const User = require("../../../schema/user");
const Temp = require("../../../schema/temp/temp");
const SiteSettings = require("../../../schema/settings");
const mongoose = require('mongoose');
const { liveUsers } = require("../../../socketServer");

// 🔹 API Credentials
const API_KEY = "j7mh6chGmMjV90CkT7ShkHcfjaJUwMtI"; // 32-character key
const SECRET_KEY = "J6k5BmObgLzXW8FG"; // 16-character IV

const PAYOUT_URL = "https://app.paywize.in/api/v1/payout/request-payout";

// 🔹 Function to Encrypt Data
function encryptData(data, key, iv) {
    const cipher = crypto.createCipheriv("aes-256-cbc", Buffer.from(key, "utf8"), Buffer.from(iv, "utf8"));
    let encrypted = cipher.update(JSON.stringify(data), "utf8", "base64");
    encrypted += cipher.final("base64");
    return encrypted;
}

function decryptData(encryptedData, key, iv) {
    const decipher = crypto.createDecipheriv("aes-256-cbc", Buffer.from(key, "utf8"), Buffer.from(iv, "utf8"));
    let decrypted = decipher.update(encryptedData, "base64", "utf8");
    decrypted += decipher.final("utf8");
    return JSON.parse(decrypted);
}


function generateUniqueId() {
    let id = '';
    const digits = '0123456789';
    for (let i = 0; i < 12; i++) {
      id += digits[Math.floor(Math.random() * digits.length)];
    }
    return id;
  };


exports.withdrawRequestApprove = catchAsync(async (req, res) => {
    const { txnID, trans_status,paymentMethod,gateway } = req.body;
    const {
      ['x-real-ip']: clientIp,
      ['x-forwarded-for']: clientForwardedIp,
      ['remote-host']: clientRemoteIp,
    } = req.headers;

    const io = req.app.get('socketio');
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // ---- Step 1: Lock the transaction document ----
        const txn = await Transaction.findOneAndUpdate(
            { _id: txnID, status: 'pending', lock: false },
            { $set: { lock: true } },
            { new: true, session }
        );

        if (!txn) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ status: false, msg: 'Transaction not found or already in progress' });
        }

        // ---- Step 2: Fetch other data from DB ----
        const updatesetting = await SiteSettings.findOne({}).session(session);
        const user = await User.findById(txn.User_id).session(session);
        const withdraw = await Temp.findOne({ txn_id: txn._id }).session(session);

        if (!user || !withdraw) {
            txn.lock = false;
            await txn.save({ session });
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ status: false, msg: 'User or withdrawal record not found' });
        }

        // Wallet balance validation
        const mismatchValue = user.Wallet_balance - (
            (user.wonAmount - user.loseAmount) + user.totalDeposit + user.referral_earning + user.totalBonus - 
            (user.totalWithdrawl + user.referral_wallet + user.withdraw_holdbalance + user.hold_balance + user.totalPenalty)
        );

        if (mismatchValue !== 0) {
            txn.lock = false;
            await txn.save({ session });
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ status: false, msg: 'Wallet mismatch detected' });
        }

        // Ensure hold_balance is not negative
        if (user.hold_balance < 0) {
            txn.lock = false;
            await txn.save({ session });
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ status: false, msg: 'Balance on hold' });
        }

        const uniqueId = generateUniqueId();
        txn.referenceId = `MAN${uniqueId}`;
        txn.action_by = req.user?.id;
        txn.client_ip = clientIp;
        txn.client_forwarded_ip = clientForwardedIp;
        txn.client_remote_ip = clientRemoteIp;
        txn.payment_gatway = gateway;

        // ---- Step 4: Handle success vs. reject ----
        if (trans_status === 'success') {
            const payloadData = {
                amount: txn.amount,
                payment_mode: paymentMethod,
                beneficiary_ifsc: user.ifsc_code,
                beneficiary_acc_number: user.account_number,
                beneficiary_name: user.holder_name,
                remarks: "refund",
                sender_id: txn.referenceId,
            };

            const encryptedPayload = encryptData(payloadData, API_KEY, SECRET_KEY);
            const requestBody = { payload: encryptedPayload };
            const headers = {
                "X-Api-Key": API_KEY,
                "X-Secret-Key": SECRET_KEY,
                "Content-Type": "application/json",
                "Accept": "application/json"
            };

            const response = await axios.post(PAYOUT_URL, requestBody, { headers });

            if (response.data.message !== 'success') {
                txn.lock = false;
                await txn.save({ session });
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ status: false, msg: response.data.message });
            }

            let txnData = response.data.data;
            if (txnData.status === 'Initiated') {
                txn.status = 'pending';
            } else if (txnData.status === 'Success') {
                txn.status = 'success';
                if (user.withdraw_holdbalance >= txn.amount) {
                    user.totalWithdrawl += txn.amount;
                    user.withdraw_holdbalance -= txn.amount;
                }
                user.lastWitdrawl = Date.now();
                withdraw.status = 'success';
            } else {
                txn.status = 'failed';
                txn.txn_msg = 'failed by gateway';
                if (user.withdraw_holdbalance >= txn.amount) {
                    user.Wallet_balance += txn.amount;
                    user.withdrawAmount += txn.amount;
                    user.withdraw_holdbalance -= txn.amount;
                }
                // user.lastWitdrawl = updatesetting.withdrawTime || 0;
                withdraw.status = 'failed';
                txn.closing_balance += txn.amount;
                withdraw.closing_balance += txn.amount;
            }
        } else {
            txn.status = 'reject';
            txn.txn_msg = 'Rejected by the admin or agent';
            if (user.withdraw_holdbalance >= txn.amount) {
                user.Wallet_balance += txn.amount;
                user.withdrawAmount += txn.amount;
                user.withdraw_holdbalance -= txn.amount;
            }
            user.lastWitdrawl = updatesetting.withdrawTime || 0;
            withdraw.status = 'failed';
            txn.closing_balance += txn.amount;
            withdraw.closing_balance += txn.amount;
        }

        // ---- Step 5: Unlock transaction, save documents, and commit ----
        txn.lock = false;
        await txn.save({ session });
        await user.save({ session });
        await withdraw.save({ session });

        await session.commitTransaction();
        session.endSession();

        // ---- Step 6: Socket update ----
        const socketId = liveUsers.get(user._id.toString());
        if (socketId) {
            io.to(socketId).emit('setUserProfile', {
                status: true,
                msg: 'success',
                data: user,
            });
        }

        return res.status(200).json({
            status: true,
            msg: trans_status === 'success' ? 'success' : 'rejected',
            data: null,
        });

    } catch (error) {
        try {
            await session.abortTransaction();
        } catch (abortErr) {
            console.error('Error aborting transaction:', abortErr);
        }
        session.endSession();

        // Unlock the transaction if it was locked
        const txn = await Transaction.findById(txnID);
        if (txn && txn.lock) {
            txn.lock = false;
            await txn.save();
        }

        console.error('Transaction error:', error);
        return res.status(500).json({
            status: false,
            msg: error.response?.data?.errors || 'Technical issue',
            error: error.message,
        });
    }
});

exports.balanceCheckPaywize = catchAsync(async (req, res) => {
    try {
        const url = "https://app.paywize.in/api/v1/payout/check-balance";

        const headers = {
            "X-Api-Key": API_KEY,
            "X-Secret-Key": SECRET_KEY,
            "Content-Type": "application/json",
            "Accept": "application/json",
        };

        const response = await axios.get(url, { headers });

        return res.status(200).json({ status: true, data: response.data });
    } catch (error) {
        console.error("Error fetching balance:", error);
        return res.status(500).json({ status: false, message: "Internal Server Error" });
    }
})

exports.callbackPayOutPaywize = catchAsync(async (req, res) => {
    try {
        const { payload: encryptedPayload } = req.body;
        const decryptedData = decryptData(encryptedPayload, API_KEY, SECRET_KEY);

        console.error("Decrypted Data:", decryptedData);

        if (decryptedData?.message !== "success") {
            return res.status(400).json({ status: false, message: "Invalid message" });
        }

        const { data } = decryptedData;
        const txn = await Transaction.findOne({ referenceId: data.sender_id, status: "pending" });

        if (!txn) return res.status(400).json({ status: false, message: "Transaction not found" });

        const temp = await Temp.findOne({ txn_id: txn._id, status: "pending" });
        if (!temp) return res.status(400).json({ status: false, message: "Temp data not found" });

        const user = await User.findById(txn.User_id);
        if (!user) return res.status(404).json({ status: false, message: "User not found" });

        const updateBalances = (amount, status) => {
            if (user.withdraw_holdbalance >= amount) {
                if (status === 'success') {
                    user.totalWithdrawl += amount;
                    user.withdraw_holdbalance -= amount;
                } else if (status === 'failed') {
                    user.Wallet_balance += amount;
                    user.withdrawAmount += amount;
                    user.withdraw_holdbalance -= amount;
                }
            }
        };

        switch (data.status) {
            case 'Success':
                txn.status = 'success';
                txn.order_token = data.utr_number;
                temp.status = 'success';
                updateBalances(txn.amount, 'success');
                user.lastWitdrawl = Date.now();
                break;

            case 'Failed':
                txn.status = 'failed';
                txn.txn_msg = 'failed by gateway';
                temp.status = 'failed';
                updateBalances(txn.amount, 'failed');
                txn.closing_balance += txn.amount;
                temp.closing_balance += txn.amount;
                user.lastWitdrawl = updatesetting.withdrawTime || 0;
                break;

            case 'Pending':
            case 'Initiated':
                return res.status(400).json({ status: false, message: "Transaction still pending" });

            default:
                txn.status = 'failed';
                txn.txn_msg = 'failed by gateway';
                temp.status = 'failed';
                updateBalances(txn.amount, 'failed');
                txn.closing_balance += txn.amount;
                temp.closing_balance += txn.amount;
                user.lastWitdrawl = updatesetting.withdrawTime || 0;
                break;
        }

        await Promise.all([user.save(), temp.save(), txn.save()]);

        res.status(200).send({ success: true });

    } catch (error) {
        console.error("Decryption Error:", error);
        res.status(500).send({ success: false, message: "Decryption failed" });
    }
});


  