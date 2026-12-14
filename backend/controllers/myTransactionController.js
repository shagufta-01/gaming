const myTransaction = require("./../schema/myTransaction");
const User = require("./../schema/user");
const catchAsync = require("./../utils/catchAsync");
const AppError = require("../utils/appError");

exports.myTransaction = catchAsync(async (req, res ,next) => {
  const { Game_id, Remark, amount ,User_id} = req.body;
  
  const game = new myTransaction({
    Game_id,
    amount,
    Remark,
    User_id
  });

  game.save();
  res.send(game);
});

exports.myTransactionBonusById = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  const Wbalance = user.Wallet_balance;
  const totalBalance = Wbalance + req.body.amount;
  await User.findByIdAndUpdate(
    req.params.id,
    { Wallet_balance: totalBalance },
    { new: true }
  );
  const newVar = new myTransaction({
    amount: req.body.amount,
    season: req.body.season,
    User_id: req.params.id,
  });
  newVar.save();
  res.status(200).send(newVar);
});

exports.myTransactioPenaltyById = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  const Wbalance = user.Wallet_balance;
  const totalBalance = Wbalance - req.body.amount;
  await User.findByIdAndUpdate(
    req.params.id,
    { Wallet_balance: totalBalance },
    { new: true }
  );
  const newVar = new myTransaction({
    amount: req.body.amount,
    season: req.body.season,
    User_id: req.params.id,
  });
  newVar.save();
  res.status(200).send(newVar);
});

exports.myTransactionUserById = catchAsync(async (req, res) => {
  const User_id = req.params.id;
  const User2_id = req.params.id;

  const my = await myTransaction
    .find({ $or: [{ User_id }, { User2_id }] })
    .populate("User_id", "Phone Name")
    .populate("User2_id", "Phone Name");
  res.status(200).send(my);
});
