const GameType = require('./../../schema/gameType')
let ObjectID = require('mongodb').ObjectId;
const { liveUsers } = require('./../../socketServer');

//Delete Game Type By GameTypeID And VariantId
exports.deleteGameType = (socket, io, liveUsers) => {
    if (socket.listenerCount('deleteGameType') > 0) {
        return;
    }
    try {
        socket.on('deleteGameType', async ({ id, gameTypeId, variantId }) => {
            const socketId = liveUsers.get(id);


            // Validate IDs
            if (!ObjectID.isValid(gameTypeId) || !ObjectID.isValid(variantId)) {
                io.to(socketId).emit('deleteGameTypeError', {
                    status: false,
                    msg: 'Invalid ID',

                });
                return;
            }

            const gameType = await GameType.findById(gameTypeId);
            if (!gameType) {
                io.to(socketId).emit('deleteGameTypeError', {
                    status: false,
                    msg: 'GameType not found',

                });
                return;
            }

            // Find the index of the variant to delete
            const variantIndex = gameType.variant.findIndex(variant => variant._id.equals(variantId));
            if (variantIndex === -1) {
                io.to(socketId).emit('deleteGameTypeError', {
                    status: false,
                    msg: "Variant not found",

                });
                return;
            }

            // Remove the variant from the array
            gameType.variant.splice(variantIndex, 1);

            // Save the updated GameType
            await gameType.save();
            io.to(socketId).emit('setdeleteGameType', {
                status: true,
                msg: "Variant deleted",
                gameType
            });
            return;
        })

    } catch (error) {
        socket.emit('deleteGameTypeError', { status: false, message: 'Error In Delete Game Type' });
        return;
    }

};

//Game Type List
// exports.adminGameTypeList = (socket, io, liveUsers) => {
//     if (socket.listenerCount('adminGameTypeList') > 0) {
//         console.log('Event listener for adminGameTypeList is already attached.');
//         return;
//     }
//     try {
//         socket.on('adminGameTypeList', async ({adminId}) => {
            
//             const socketId = liveUsers.get(adminId);
//             const queryObj = {};
//             let data = [];
//             data = await GameType.find(queryObj)
//             io.to(socketId).emit('setadminGameTypeList', {
//                 status: true,
//                 msg: 'success',
//                 data

//             });
//             return;
//         })

//     } catch (error) {
//         console.error('Error In Fetching Game Type List:', error);
//         socket.emit('adminGameTypeListError', { status: false, message: 'Error In Fetching Game Type List' });
//         return;
//     }
// }



