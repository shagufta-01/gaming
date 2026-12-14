const Battle = require("../schema/botBattleSchema");
const { emitUpdatedBattles } = require("../socketServer");
const catchAsync = require("../utils/catchAsync");
const { generateRandomBattle } = require("../utils/helper");
const User = require("./../schema/user");

// Generate battles if needed
const generateBattle = async (req, res) => {
    try {
        const runningBattlesCount = await Battle.countDocuments({ Status: "running" });
        const newBattlesCount = await Battle.countDocuments({ Status: "new" });

        let battlesToInsert = [];

        // ✅ Ensure 5 permanent running battles
        if (runningBattlesCount < 5) {
            for (let i = runningBattlesCount; i < 5; i++) {
                const newBattle = generateRandomBattle("running");
                console.log(`✅ Generated Running Battle`);
                battlesToInsert.push(newBattle);
            }
        }

        // ✅ Generate 5 new battles ONLY IF:
        //    - There are ≤ 5 running battles (to prevent exceeding 10)
        //    - There are NO "new" battles left
        if (runningBattlesCount <= 5 && newBattlesCount === 0) {
            for (let i = 0; i < 5; i++) {
                const newBattle = generateRandomBattle("new");
                console.log(`✅ Generated New Battle`);
                battlesToInsert.push(newBattle);
            }
        }

        // ✅ Insert new battles if needed
        if (battlesToInsert.length > 0) {
            await Battle.insertMany(battlesToInsert);
            console.log(`✅ Inserted Battles:`, battlesToInsert);
        } else {
            console.log(`⚠️ No new battles needed.`);
        }

        // Fetch updated list of battles
        const allBattles = await Battle.find({});
        
        // Emit updated battle list
        await emitUpdatedBattles();

        // Send response with all battles
        res.json({ message: "Battles generated successfully!", battles: allBattles });
    } catch (error) {
        console.log(`❌ Error: `, error);
        res.status(500).json({ error: error.message });
    }
};

// API Endpoint
exports.generateBattles = catchAsync(async (req, res) => {
    await generateBattle(req, res);
});


exports.updateBotRunning = catchAsync(async (req, res) => {
    const io = req.app.get('socketio');
    const id = req.params.id;
    const data = await Battle.findById(id);
    
    if (!data) {
        return res.status(404).json({ status: false, msg: "No battle found" });
    }
    let user = await User.findById(req.user.id);
    if(user.Wallet_balance < data.Game_Ammount){
        return res.status(400).json({status:false,msg:"Insufficient balance"})
    }
    data.Status = 'running';
    await data.save();
    
    const allBattles = await Battle.find({});
    io.emit("battlesUpdated", { message: "Updated battles list", battles: allBattles });
    
    res.json({ status: true, msg: "Success" });
});
