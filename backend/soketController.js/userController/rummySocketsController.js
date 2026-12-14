const RunningGame = require('../../schema/runningGame');
const User = require('../../schema/user');
const { v4: uuidv4 } = require('uuid');
const {responseCb} = require('../../utils/commonService')
exports.autoRummyBattle = (socket, io, liveUsers) => {
    if (socket.listenerCount('autoRummyBattles') > 0) {
        return;
    }

    socket.on('autoRummyBattles', async () => {
        const battle = [
            {
                amount: 50,
                playing: Math.floor(Math.random() * 7),
                prize: 95
            },
            {
                amount: 100,
                playing: Math.floor(Math.random() * 7),
                prize: 190
            },
            {
                amount: 250,
                playing: Math.floor(Math.random() * 7),
                prize: 475
            },
            {
                amount: 500,
                playing: Math.floor(Math.random() * 7),
                prize: 950
            },
            {
                amount: 1000,
                playing: Math.floor(Math.random() * 7),
                prize: 950
            },
            {
                amount: 2500,
                playing: Math.floor(Math.random() * 7),
                prize: 2350
            },
            {
                amount: 5000,
                playing: Math.floor(Math.random() * 7),
                prize: 4700
            }
        ];
        io.emit('setAutoRummyBattles', { status: true, msg: "success", data: battle });
    });
};

// const battle = [
//     {
//         amount: 50,
//         playing: Math.floor(Math.random() * 7),
//         prize: 95,
//         roomCode: generateRoomCode(),
//         status:"new",
//         game_type:"carom"
//     },
//     {
//         amount: 100,
//         playing: Math.floor(Math.random() * 7),
//         prize: 190,
//         roomCode: generateRoomCode(),
//         status:"new",
//         game_type:"carom"
//     },
//     {
//         amount: 250,
//         playing: Math.floor(Math.random() * 7),
//         prize: 475,
//         roomCode: generateRoomCode(),
//         status:"new",
//         game_type:"carom"
//     },
//     {
//         amount: 500,
//         playing: Math.floor(Math.random() * 7),
//         prize: 950,
//         roomCode: generateRoomCode()
//     },
//     {
//         amount: 1000,
//         playing: Math.floor(Math.random() * 7),
//         prize: 950,
//         roomCode: generateRoomCode()
//     },
//     {
//         amount: 2500,
//         playing: Math.floor(Math.random() * 7),
//         prize: 2350,
//         roomCode: generateRoomCode()
//     },
//     {
//         amount: 5000,
//         playing: Math.floor(Math.random() * 7),
//         prize: 4700,
//         roomCode: generateRoomCode()
//     }
// ];




exports.autoCaromBatles = (socket, io, liveUsers) => {
    if (socket.listenerCount('autoCaromBatles') > 0) {
        console.log('Event listener for autoCaromBatles is already attached.');
        return;
    }

    socket.on('autoCaromBatles', async () => {
        const gameAmounts = [50, 100];
        const maxNewBattles = 2;

        for (let amount of gameAmounts) {
            const runningGames = await RunningGame.find({ Game_Ammount: amount, Game_type: "carom", Status: 'running' });
            const newGames = await RunningGame.find({ Game_Ammount: amount, Game_type: "carom", Status: 'new' });

            while (newGames.length < maxNewBattles) {
                const newGame = new RunningGame({
                    Game_Ammount: amount,
                    Game_type: "carom",
                    Created_by: null,
                    Accepted_by: null,
                    Status: "new",
                });
                await newGame.save();
                newGames.push(newGame);
            }

            if (newGames.length > maxNewBattles) {
                const excessNewGames = newGames.slice(maxNewBattles);
                for (let game of excessNewGames) {
                    await RunningGame.deleteOne({ _id: game._id });
                }
            }
        }

        const allGames = await RunningGame.find({ Game_type: "carom" });

        io.emit('setAutoCaromBattles', { status: true, msg: "success", data: allGames });
        return;
    });
};


exports.requestToPlay = (socket, io, liveUsers) => {
    if (socket.listenerCount('requestToPlay') > 0) {
        console.log('Event listener for requestToPlay is already attached.');
        return;
    }

    socket.on('requestToPlay', async ({ userId, game_id }) => {
        console.log(139, 'k');
        
        try {
            const game = await RunningGame.findById(game_id).populate("Created_by",'Name avatar').populate("Accepetd_By",'Name avatar');

            if (!game) {
                io.emit('setRequestToPlay', { status: false, msg: "no game found", data: null,reqId : userId });
                return;
            }

            if (game.Status === 'running') {
                io.emit('setRequestToPlay', { status: false, msg: "game is already running", data: null , reqId : userId});
                return;
            }
            const prevGames1 = await RunningGame.findOne({Status:"requested",Created_by:userId});
            const prevGames2 = await RunningGame.findOne({Status:"running",Accepetd_By:userId});
            const prevGames3 = await RunningGame.findOne({Status:"running",Created_by:userId});
            if(prevGames1 || prevGames2 || prevGames3){
                io.emit('setRequestToPlay', { status: false, msg: "you are already enrolled", data: null,reqId : userId });
                return;
            }
            const allGames = await RunningGame.find({Game_type:'carom'})
            if (game.Status === 'new' && !game.Created_by && !game.Accepetd_By) {
                game.Status = "requested";
                game.Created_by = userId;
                game.initiatedAt = Date.now()
                await game.save();

                setTimeout(async (gameId) => {
                    const game = await RunningGame.findById(gameId);
                    if (game && game.Status === 'requested') {
                        game.Status = 'new';
                        game.Created_by = null;
                        await game.save();
                        io.emit('setAutoCaromBattles', { status: true, msg: "success", data: allGames })
                        io.emit('setCaromById', { status: true, msg: "success", data: game });
                    }
                }, 20000, game_id);
                io.emit('setRequestToPlay', { status: true, msg: "success", data: game });
                // io.emit('setAutoCaromBattles', { status: true, msg: "success", data: allGames })
                return;
            }

            if (game.Status === 'requested' && game.Created_by !== userId) {
                game.Status = "running";
                game.Accepetd_By = userId;
                game.consentedAt = Date.now()
                // await deduct_wallet(game.Accepetd_By, game.Created_by, game.Game_Ammount, game, io,liveUsers);
                await game.save();
                io.emit('setRequestToPlay', { status: true, msg: "success", data: game });
                io.emit('setAutoCaromBattles', { status: true, msg: "success", data: allGames })
                return;
            }

            // If none of the above conditions are met, send a generic response
            io.emit('setRequestToPlay', { status: false, msg: "Invalid game state or request", data: null,reqId : userId });
        } catch (error) {
            console.error('Error handling requestToPlay:', error);
            io.emit('setRequestToPlay', { status: false, msg: "server error", data: null,reqId : userId });
        }
    });
};



exports.getCaromById = (socket, io, liveUsers) => {
    if (socket.listenerCount('getCaromById') > 0) {
        console.log('Event listener for getCaromById is already attached.');
        return;
    }

    socket.on('getCaromById', async ({game_id}) => {
        
        const game = await RunningGame.findById(game_id).populate("Created_by",'Name avatar').populate("Accepetd_By",'Name avatar');
       
        io.emit('setCaromById', { status: true, msg: "success", data: game });
        return;
    });
};


async function deduct_wallet(user1_id, user2_id, gameAmount, Game, io, liveUsers) {
    const [user1, user2] = await Promise.all([
      User.findById(user1_id),
      User.findById(user2_id)
    ]);
  
    user2.Wallet_balance -= gameAmount;
    user1.Wallet_balance -= gameAmount;
    user2.hold_balance += gameAmount;
    user1.hold_balance += gameAmount;
  
    Game.acceptorWithdrawDeducted = Math.min(user1.withdrawAmount, gameAmount);
    Game.creatorWithdrawDeducted = Math.min(user2.withdrawAmount, gameAmount);
  
    user1.withdrawAmount -= Game.acceptorWithdrawDeducted;
    user2.withdrawAmount -= Game.creatorWithdrawDeducted;
  
    await Promise.all([
      user1.save(),
      user2.save(),
      Game.save()
    ]);
  
    for (const [user, socketId] of liveUsers.entries()) {
      if (user === user2_id.toString()) {
        socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user2));
      } else if (user === user1_id.toString()) {
        socketId && io.to(`${socketId}`).emit('setUserProfile', responseCb(true, 'success', user1));
      }
    }
  
    return { acceptorClosingBalance: user1.Wallet_balance, creatorClosingBalance: user2.Wallet_balance };
  }
