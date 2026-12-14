const { liveUsers } = require('../../socketServer');
const { responseCb } = require('../../utils/commonService');
const aadharCard = require('./../../schema/kyc/aadhar')
const User = require('./../../schema/user')
const fs = require("fs").promises;
const mongoose = require('mongoose')


exports.verifyOfflineKycAadhar = (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('verifyOfflineKycAadhar') > 0) {
        return;
    }
    try {
        socket.on('verifyOfflineKycAadhar', async ({ adminId, id, verified }) => {
            const socketId = liveUsers.get(adminId);
            const role = auth.get(adminId);
            if(role !== 'Admin' && role !== 'Agent'){
            socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
            return;
      }
            const data = await aadharCard.findByIdAndUpdate(id, {
                verified: verified,
                action_by: adminId
            }, { new: true });
            const user = await User.findById(data.User);
            const userSocketId = liveUsers.get(data.User.toString())
            user.verified = verified == "verified" ? "verified" : "unverified";
            user.save();
            io.to(socketId).emit('setverifyOfflineKycAadhar', {
                status: true,
                msg: 'success',
                data,
                adminId
            })
            io.to(userSocketId).emit('setUserProfile',responseCb(true,'success',user))
            return;
        })
    } catch (error) {
        console.error('Error In Updating Kyc Detail:', error);
        socket.emit('verifyOfflineKycAadharError', {
            status: false,
            message: 'Error In Updating Kyc Detail'
        });
    }
};




