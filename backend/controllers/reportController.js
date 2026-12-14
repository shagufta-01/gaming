const Transaction = require("./../schema/transaction/transaction")
const User = require("./../schema/user")
const Temp = require('./../schema/temp/temp')
const Game = require("./../schema/games");
const catchAsync = require('./../utils/catchAsync')
const multer = require('multer');
const upload = multer();
const axios = require("axios").default;
const mongoose = require('mongoose');


//Transaction All Bonus Report By Admin.... 
exports.getTransBonusReportsAll = catchAsync(async (req, res) => {
  const PAGE_SIZE = req.query._limit || 10;
  const page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;

  let query = { Req_type: "bonus" };
  if (searchq) {
    const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
    });
    query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
 }

 if(req.query.FROM_DATE && req.query.TO_DATE){
  query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
 }

  const data = await Transaction.find(
       query
      )
      .populate("User_id", 'Name Phone')
      .populate("action_by", 'Name')
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * page);

  const total = await Transaction.countDocuments({
   query
  });
  const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ?  Math.ceil(total / PAGE_SIZE) : 0

  res.status(200).send({status: true , totalPages :totalPages, currentPage: page + 1 ,msg: "success" , data });
});


//Transaction Penalty Report List By Admin
exports.getTransacAllPenaltyReport = catchAsync( async (req, res) => {
   
  const PAGE_SIZE = req.query._limit || 10;
  const page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;

  let query = { Req_type: "penalty" };
  if (searchq) {
    const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
    });
    query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
 }
 
 if(req.query.FROM_DATE && req.query.TO_DATE){
  query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
 }

  const data = await Transaction.find(
       query
      )
      .populate("User_id", 'Name Phone')
      .populate("action_by", 'Name')
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * page);

  const total = await Transaction.countDocuments({
   query
  });
  const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ?  Math.ceil(total / PAGE_SIZE) : 0

  res.status(200).send({status: true , msg:"Success", totalPages :totalPages, currentPage: page + 1  , data });

   
});

//Get All Deposte Transaction report .....
exports.getAllTransacDepositeReport = catchAsync( async (req, res) => {
  const PAGE_SIZE = req.query._limit || 10;
  const page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;

  let query = { Req_type: "deposit" };
  if (searchq) {
    const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
    });
    query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
 }
 
 if(req.query.FROM_DATE && req.query.TO_DATE){
  query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
 }

  const data = await Transaction.find(
       query
      )
      .populate("User_id", 'Name Phone')
      .populate("action_by", 'Name')
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * page);

  const total = await Transaction.countDocuments({
   query
  });
  const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ?  Math.ceil(total / PAGE_SIZE) : 0

  res.status(200).send({status : true ,  msg:"success" , totalPages :totalPages, currentPage: page + 1  , data });

});

exports.getAllTransacWtihdrawlReport = catchAsync( async (req, res) => {
  const PAGE_SIZE = req.query._limit || 10;
  const page = (req.query.page == 0) ? 0 : parseInt(req.query.page - 1);
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;

  let query = { Req_type: "withdraw" };
  if (searchq) {
    const stringFields = Object.keys(Transaction.schema.paths).filter(key => {
        const field = Transaction.schema.paths[key];
        return field instanceof mongoose.Schema.Types.String || field.instance === 'String';
    });
    query.$or = stringFields.map(key => ({ [key]: { $regex: searchq, $options: 'i' } }));
 }
 
 if(req.query.FROM_DATE && req.query.TO_DATE){
  query.createdAt = { "$gte": new Date(FROM_DATE), "$lt": new Date(TO_DATE) };
 }

  const data = await Transaction.find(
       query
      )
      .populate("User_id", 'Name Phone')
      .populate("action_by", 'Name')
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * page);

  const total = await Transaction.countDocuments({
   query
  });
  const totalPages = Math.ceil(total / PAGE_SIZE) > 0 ?  Math.ceil(total / PAGE_SIZE) : 0

  res.status(200).send({status: true , msg:"success", totalPages :totalPages, currentPage: page + 1  , data });

});


//Report To withdraw emergency charges
exports.getAllWithdrawCharges = catchAsync( async (req, res) => {
  const PAGE_SIZE = req.query._limit || 10;
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;
  const status = req.query.status;
   const page = req.query.page;
  const currentPage = parseInt(page) || 1;

  let query = { Req_type: "withdraw" ,withdrawCharges :{$ne : 0}, payment_gatway:"BINGPAY"};


  if (FROM_DATE && TO_DATE) {
    query.createdAt = {
        $eq: new Date(FROM_DATE),
        $lte: new Date(TO_DATE)
    };
}

if (status) {
    query.status = status;
}

const pipeline = [
  { $match: query },
  {
      $lookup: {
          from: 'users', // Ensure the collection name is correct
          localField: 'User_id',
          foreignField: '_id',
          as: 'user'
      }
  },
  { $unwind: '$user' },
  { $sort: { createdAt: -1 } },
  { $skip: PAGE_SIZE * (currentPage - 1) },
  { $limit: PAGE_SIZE },
  {
      $project: {
          User_id: 1,
          Phone: '$user.Phone',
          Name: '$user.Name',
          withdrawCharges: 1,
          closing_balance: 1,
          amount: 1,
          status: 1,
          createdAt: 1
      }
  }
];

if (searchq) {
  const searchRegex = { $regex: searchq, $options: 'i' };
  pipeline.splice(3, 0, { // Insert search match stage before sort, skip, and limit stages
      $match: {
          $or: [
              { 'user.Phone': parseInt(searchq) },
              { 'user.Name': searchRegex }
          ]
      }
  });
}


const [totalResults, data,aggregateResult] = await Promise.all([
  Transaction.aggregate([
      { $match: query },
      {
          $lookup: {
              from: 'users',
              localField: 'User_id',
              foreignField: '_id',
              as: 'user'
          }
      },
      { $unwind: '$user' },
      ...(searchq ? [{ $match: { $or: [
          { 'user.Phone': parseInt(searchq) },
          { 'user.Name': { $regex: searchq, $options: 'i' } },
          { 'withdrawCharges': { $regex: searchq, $options: 'i' } },
          { 'closing_balance': { $regex: searchq, $options: 'i' } },
          { 'status': { $regex: searchq, $options: 'i' } }
      ] } }] : []),
      { $count: 'total' }
  ]),
  Transaction.aggregate(pipeline),
  Transaction.aggregate([
    { $match: query },
    {
        $group: {
            _id: null,
            totalAmount: { $sum: "$amount" }
        }
    }
])
]);

const total = totalResults.length > 0 ? totalResults[0].total : 0;
const totalPages = Math.ceil(total / PAGE_SIZE);
const totalAmount = aggregateResult.length > 0 ? aggregateResult[0].totalAmount : 0;


  res.status(200).send({status: true , msg:"success", totalPages :totalPages, currentPage: page, data ,totalAmount:totalAmount });

});

//Report To withdraw emergency charges
exports. getEmergencyCharges = catchAsync( async (req, res) => {
  const PAGE_SIZE = req.query._limit || 10;
  const FROM_DATE = req.query.FROM_DATE;
  const TO_DATE = req.query.TO_DATE;
  const searchq = req.query._q;
  const status = req.query.status;
  const page = req.query.page;
  const currentPage = parseInt(page) || 1;

  let query = { Req_type: "withdraw" ,emergencyCharges :{$ne : 0}, payment_gatway:"BINGPAY"};



  if (FROM_DATE && TO_DATE) {
    query.createdAt = {
      $eq: new Date(FROM_DATE),
      $lte: new Date(TO_DATE)
    };
  }

if (status) {
    query.status = status;
}

const pipeline = [
  { $match: query },
  {
      $lookup: {
          from: 'users', // Ensure the collection name is correct
          localField: 'User_id',
          foreignField: '_id',
          as: 'user'
      }
  },
  { $unwind: '$user' },
  { $sort: { createdAt: -1 } },
  { $skip: PAGE_SIZE * (currentPage - 1) },
  { $limit: PAGE_SIZE },
  {
      $project: {
          User_id: 1,
          Phone: '$user.Phone',
          Name: '$user.Name',
          emergencyCharges: 1,
          closing_balance: 1,
          amount: 1,
          status: 1,
          createdAt: 1
      }
  }
];

if (searchq) {
  const searchRegex = { $regex: searchq, $options: 'i' };
  pipeline.splice(3, 0, { // Insert search match stage before sort, skip, and limit stages
      $match: {
          $or: [
              { 'user.Phone': parseInt(searchq) },
              { 'user.Name': searchRegex }
          ]
      }
  });
}

const [totalResults, data,aggregateResult] = await Promise.all([
  Transaction.aggregate([
      { $match: query },
      {
          $lookup: {
              from: 'users',
              localField: 'User_id',
              foreignField: '_id',
              as: 'user'
          }
      },
      { $unwind: '$user' },
      ...(searchq ? [{ $match: { $or: [
          { 'user.Phone': parseInt(searchq) },
          { 'user.Name': { $regex: searchq, $options: 'i' } },
          { 'emergencyCharges': { $regex: searchq, $options: 'i' } },
          { 'closing_balance': { $regex: searchq, $options: 'i' } },
          { 'status': { $regex: searchq, $options: 'i' } }
      ] } }] : []),
      { $count: 'total' }
  ]),
  Transaction.aggregate(pipeline),
  Transaction.aggregate([
    { $match: query },
    {
        $group: {
            _id: null,
            totalAmount: { $sum: "$amount" }
        }
    }
])
]);

const total = totalResults.length > 0 ? totalResults[0].total : 0;
const totalPages = Math.ceil(total / PAGE_SIZE);
const totalAmount = aggregateResult.length > 0 ? aggregateResult[0].totalAmount : 0;

  res.status(200).send({status: true , msg:"success", totalPages :totalPages, currentPage: page  , data ,totalAmount: totalAmount});

}); 




