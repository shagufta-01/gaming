const Pancard = require('../../schema/kyc/panCard');
const User = require('../../schema/user')
const { responseCb } = require('../../utils/commonService');

exports.panKycList = (socket, io, liveUsers) => {
    if (socket.listenerCount('panKycList') > 0) {
        return;
    }
    
    socket.on('panKycList', async ({ adminId,status }) => {
        let query = {};
    if (status === 'pending') {
        query['verified'] = 'pending';
    }
    if (status === 'verified') {
        query['verified'] = 'verified';
    }
    if (status === 'reject') {
        query['verified'] = 'reject';
    }
        const socketId = liveUsers.get(adminId.toString())
        const list = await Pancard.find(query).populate('User').select("-Mobile_varified_at -Email_varified_at -otp -Register_by -device_key -temp_token -firebaseToken -rzp_fund_acc -rzp_contact -tokens -Permissions -Password");
        io.to(socketId).emit('setPanKycList', responseCb(true, 'success', list))
    })
};

exports.approvePanKyc = (socket, io, liveUsers) => {
    if (socket.listenerCount('approvePanKyc') > 0) {
        return;
    }
    socket.on('approvePanKyc', async ({ adminId, id }) => {
        const socketId = liveUsers.get(adminId)
        const list = await Pancard.findById(id);
        const userSocketId = liveUsers.get(list.User.toString())
        list.verified = 'verified';
        const user = await User.findById(list.User);
        user.pan_kyc = 'verified';
        await list.save();
        await user.save();
        io.to(socketId).emit('setApprovePanKyc', responseCb(true, 'success', list));
        io.to(userSocketId).emit('setUserProfile', responseCb(true, 'success', list));

    })
};

exports.rejectPanKyc = (socket, io, liveUsers) => {
    if (socket.listenerCount('rejectPanKyc') > 0) {
        return;
    }
    socket.on('rejectPanKyc', async ({ adminId, id }) => {
        const socketId = liveUsers.get(adminId)
        const list = await Pancard.findById(id);
        const userSocketId = liveUsers.get(list.User.toString())
        list.verified = 'reject';
        const user = await User.findById(list.User);
        user.pan_kyc = 'reject';
        await list.save();
        await user.save();
        io.to(socketId).emit('setRejectPanKyc', responseCb(true, 'success', list));
        io.to(userSocketId).emit('setUserProfile', responseCb(true, 'success', list));

    })
};
