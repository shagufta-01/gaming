const { liveUsers } = require('../../socketServer');
const pageSetting = require('./../../schema/pageSttings');


exports.updatePageSetting = (socket, io, liveUsers) => {
    if (socket.listenerCount('updatePageSetting') > 0) {
        return;
      }
    socket.on('updatePageSetting', async ({ adminId,aboutPageTitle ,aboutPageDesc,privacyPageTitle,privacyPageDesc,refPageTitle,refPageDesc,tcPageTitle,tcPageDesc,tdsPageTitle,tdsPageDesc,resGamePageTitle,resGamePageDesc,gameRulesDesc,fiarplayTitle,fairplayDesc ,gstPageTitle,gstPageDesc,platformPageTitle,platformPageDesc , depositDesc,withdrawDesc,referDesc}) => {
        // const {c } = data
        // ,privacyPageTitle,privacyPageDesc,refPageTitle,refPageDesc,tcPageTitle,tcPageDesc,tdsPageTitle,tdsPageDesc,resGamePageTitle,resGamePageDesc
        const socketId = liveUsers.get(adminId)
        let updatesetting = await pageSetting.findOne({}) || new pageSetting();
       

        const updateField = (field, value) => {
            if (value !== undefined && value !== null && value !== '' && value !== 'undefined') {
                updatesetting[field] = value;
            }
        };
        updateField('action_by', adminId);
        updateField('aboutPageTitle', aboutPageTitle);
        updateField('aboutPageDesc', aboutPageDesc);
        updateField('privacyPageTitle', privacyPageTitle);
        updateField('privacyPageDesc', privacyPageDesc);
        updateField('refPageTitle', refPageTitle);
        updateField('refPageDesc', refPageDesc);
        updateField('tcPageTitle', tcPageTitle);
        updateField('tcPageDesc', tcPageDesc);
        updateField('tdsPageTitle', tdsPageTitle);
        updateField('tdsPageDesc', tdsPageDesc);
        updateField('resGamePageTitle', resGamePageTitle);
        updateField('resGamePageDesc', resGamePageDesc);
        updateField('gameRulesDesc' , gameRulesDesc);
        updateField('fiarplayTitle',fiarplayTitle);
        updateField('fairplayDesc',fairplayDesc);
        updateField('gstPageTitle', gstPageTitle);
        updateField('gstPageDesc',gstPageDesc);
        updateField('platformPageTitle',platformPageTitle);
        updateField('platformPageDesc',platformPageDesc);
         updateField('depositDesc',depositDesc);
        updateField('withdrawDesc',withdrawDesc);
        updateField('referDesc',referDesc);


        await updatesetting.save();
        const pageData = await pageSetting.findOne({});
        // console.log(pageData)
        io.to(socketId).emit('setupdatePageSetting',{
            status : true,
            msg:"success",
            data :pageData   
            })
            return;
    })
    
}