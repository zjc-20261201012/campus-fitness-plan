const statsService = require('../services/statsService');
const { success } = require('../utils/response');

async function overview(req, res) {
  return success(res, await statsService.getOverview());
}

async function charts(req, res) {
  return success(res, await statsService.getChartData());
}

module.exports = { overview, charts };
