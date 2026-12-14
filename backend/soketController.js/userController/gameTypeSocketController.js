const GameType = require('../../schema/gameType');
const { responseCb } = require('../../utils/commonService');
const mongoose = require('mongoose')



exports.gameTypeList =  (socket,io,liveUsers) =>{
  if (socket.listenerCount('gameTypeList') > 0) {
    return;
}
    socket.on('gameList', async (id,type)=>{
      let query = {};
      if(type){
        query["Game"] = type;
      }
       const gameList = await GameType.find(query);
        for (const [user, socketId] of liveUsers.entries()) {
          // console.log(role);
            if (user === id) {
              socketId && io.to(`${socketId}`).emit("setGameTypeList", gameList);
            }
          }
    })
}

exports.variantList =  (socket,io,liveUsers) =>{
  if (socket.listenerCount('variantList') > 0) {
    return;
}
    socket.on('variantList', async ({gameId,variantId,adminId})=>{
      // let id = mongoose.Types.ObjectId(gameId);
      const socketId = liveUsers.get(adminId);
      const gameList = await GameType.findById(gameId);
      if(!gameList){
        io.to(socketId).emit('setVariantList',responseCb(true,'no game found',null));
      }
      const variantIndex = gameList.variant.findIndex(variant => variant._id.equals(variantId));
      const finalList =  gameList.variant[variantIndex];
      io.to(socketId).emit('setVariantList',responseCb(true,'success',finalList));
      return;
    })
}