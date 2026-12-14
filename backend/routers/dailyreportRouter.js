const express = require('express');
const router = express.Router();
const dailyReport = require('../controllers/dailyreportctrl');

router.get("/daily-report-card", dailyReport.dailyReportCard);


module.exports = router;



