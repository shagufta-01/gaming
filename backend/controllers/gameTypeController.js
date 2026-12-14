
const GameType = require("../schema/gameType")
let ObjectID = require('mongodb').ObjectId;
const helper = require('../utils/commonService')
const catchAsync = require('./../utils/catchAsync');
const AppError = require('../utils/appError');
const {liveUsers} = require('./../socketServer')

exports.gameType = catchAsync(async (req, res) => {
   
        const isExist = await GameType.findOne({ Game: req.body.Game });
        if (isExist) {
            const variantExists = isExist.variant.some(variant => variant.variant_type === req.body.variant);
            if (variantExists) {
                return res.status(400).send(helper.responseCb(false,'Game variant should not be same'));
            }

            isExist.variant.push({
                variant_type: req.body.variant,
                file: req.file.path
            });
            await isExist.save();
            return res.status(200).send(helper.responseCb(true,'success',isExist));
        } else {
            const game = new GameType({
                Game: req.body.Game,
                variant: [{
                    variant_type: req.body.variant,
                    file: req.file.path
                }]
            });
            await game.save();
            return res.status(200).send(helper.responseCb(true,'success',game));
        }
  
});

exports.updateVariant = catchAsync(async (req, res) => {
        const io = req.app.get('socketio')
        const gameTypeId = req.params.id;
        const variantId = req.params.variantId;
        
        if (!ObjectID.isValid(gameTypeId) || !ObjectID.isValid(variantId)) {
            return res.status(400).send(helper.responseCb(false,'Invalid ID'));
        }

        const gameType = await GameType.findById(gameTypeId);
        if (!gameType) {
            return res.status(404).send(helper.responseCb(false,'GameType not found'));
        }
        const variantIndex = gameType.variant.findIndex(variant => variant._id.equals(variantId));
        if (variantIndex === -1) {
            return res.status(404).send(helper.responseCb(false,'Variant not found'));
        }

        gameType.variant[variantIndex].variant_type = req.body.variant;
        gameType.variant[variantIndex].file = req.file.path;
        gameType.variant[variantIndex].coming_soon = req.body.coming_soon === 'live' ? true : false;

        await gameType.save();
        const updatedGame = await GameType.find({_id:gameTypeId})
        io.emit('setGameTypeList',updatedGame)
        return res.status(200).send(helper.responseCb(true,'Variant updated',gameType));
 
});

exports.deleteVariant = catchAsync(async (req, res) => {
   
        const gameTypeId = req.params.id;
        const variantId = req.params.variantId;
        
        // Validate IDs
        if (!ObjectID.isValid(gameTypeId) || !ObjectID.isValid(variantId)) {
            return res.status(400).send(helper.responseCb(false,'Invalid ID'));
        }

        const gameType = await GameType.findById(gameTypeId);
        if (!gameType) {
            return res.status(404).send(helper.responseCb(false,'GameType not found'));
        }

        // Find the index of the variant to delete
        const variantIndex = gameType.variant.findIndex(variant => variant._id.equals(variantId));
        if (variantIndex === -1) {
            return res.status(404).send(helper.responseCb(false,"Variant not found"));
        }

        // Remove the variant from the array
        gameType.variant.splice(variantIndex, 1);

        // Save the updated GameType
        await gameType.save();
        
        return res.status(200).send(helper.responseCb(true,"Variant deleted",gameType));
   
});

exports.gameList = catchAsync(async (req, res) => {
    
        // console.log(req.user)
        const queryObj = {};
        let data = [];
        if(req.query.game_type){
            queryObj.Game = req.query.game_type
             data = await GameType.find(queryObj)
        } else{
             data = await GameType.find(queryObj) 
        }
       
        res.status(200).send(helper.responseCb('true','success',data))
   
});

exports.lockGame = catchAsync(async (req, res) => {
    const io =  req.app.get('socketio');
        const socket = req.app.get("socketio")
        const gameTypeId = req.params.id;
        const variantId = req.params.variantId;
        const currStatus = req.body.status;
        
        
        if (!ObjectID.isValid(gameTypeId) || !ObjectID.isValid(variantId)) {
            return res.status(400).send(helper.responseCb(false,'Invalid ID'));
        }
        
        const gameType = await GameType.findById(gameTypeId);
        if (!gameType) {
            return res.status(404).send(helper.responseCb(false,'GameType not found'));
        }
        const variantIndex = gameType.variant.findIndex(variant => variant._id.equals(variantId));
        if (variantIndex === -1) {
            return res.status(404).send(helper.responseCb(false,'Variant not found'));
        }
        if(req.body.gameLock){
            gameType.lock = currStatus === true ? false : true;
        }
        gameType.variant[variantIndex].lock = currStatus;
        

        await gameType.save();
        const updatedGame = await GameType.find({_id:gameTypeId})
        io.emit('setGameTypeList',updatedGame)

        return res.status(200).send(helper.responseCb(true,'variant updated',gameType.variant[variantIndex]));

});




