const User = require('../../schema/user');
const {responseCb} = require('../../utils/commonService')
exports.editAgent = async (socket, io, liveUsers,auth) => {
    if (socket.listenerCount('editAgent') > 0) {
      return;
    }
      socket.on('editAgent', async (body) => {
    try {
        const {agentId,adminId,otpMobile,Phone,Name} = body;
        const socketId = liveUsers.get(adminId);
        const role = auth.get(adminId);
        if(role !== 'Admin' && role !== 'Agent'){
          socket.to(socketId).emit({status:false,msg:"Unauthorized",data:null})
          return;
        }
        const agent = await User.findOne({ user_type: 'Agent', _id:agentId });
        if(!otpMobile || otpMobile.toString().length > 10 || otpMobile.toString().length < 10){
         io.to(socketId).emit('setEditAgent',responseCb(false,'Invalid mobile number',null))
         return;
        }
        if(otpMobile){
            agent.otpMobile = parseFloat(otpMobile);
            await agent.save()
        }
        if(Phone){
            agent.Phone = parseFloat(Phone);
            await agent.save()
        }
        if(Name){
            agent.Name = Name;
            await agent.save()
        }
        io.to(socketId).emit("setEditAgent", responseCb(true, "success", null));
        return
    } catch (error) {
        console.log(error)
        const socketId = liveUsers.get(body.adminId);
        io.to(socketId).emit('setEditAgent', { status: false, message: 'Error fetching admin list' });
      return;
    }
});
  };