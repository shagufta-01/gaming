const catchAsync = require("../utils/catchAsync");
const WalletSnap = require('../schema/walletSnap')

exports.dailyReportCard = catchAsync(async (req, res) => {
  // 1) parse page & limit from query (defaults: page 1, limit 10)
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
  const skip  = (page - 1) * limit;

  // 2) fire both count + paged find in parallel
  const [ total, data ] = await Promise.all([
    WalletSnap.countDocuments({}),
    WalletSnap
      .find({})
      .sort({ date: -1 })    // e.g. newest first
      .skip(skip)
      .limit(limit)
  ]);

  // 3) build meta and return
  res.json({
    status: true,
    data,
    meta: {
      total,                   // total number of docs
      page,                    // current page
      limit,                   // docs per page
      totalPages: Math.ceil(total / limit)
    }
  });
});

