const { monthlyReport } = require('../services/reportService.js');

const getMonthlyReport = async (req, res, next) => {
  try {
    res.json(await monthlyReport(req.user._id, req.query.month, req.query.today));
  } catch (error) {
    next(error);
  }
};

module.exports = { getMonthlyReport };
