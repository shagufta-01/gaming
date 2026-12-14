const Setting = require('../../schema/settings');
const GatewaySettings = require('../../schema/gateway')
const { responseCb } = require('../../utils/commonService');

exports.settingList =  (socket,io,liveUsers) =>{
  if (socket.listenerCount('settingList') > 0) {
    return;
}
    socket.on('settingList', async ()=>{
       const list = await Setting.find({})
        io.emit('setSettingList',responseCb(true,'success',list))
    })
};

exports.gateWaySettingList =  (socket,io,liveUsers) =>{
  if (socket.listenerCount('gateWaySettingList') > 0) {
    return;
}
    socket.on('gateWaySettingList', async ()=>{
      const data = await GatewaySettings.findOne();
        io.emit('setGateWaySettingList',responseCb(true,'success',data))
    })
};
