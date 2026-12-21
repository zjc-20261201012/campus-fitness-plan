const planService = require('../services/planService')
const { success } = require('../middlewares/response')

function listPlans(req, res) {
  return success(res, planService.listPlans(req.query, req.user))
}

function getPlan(req, res) {
  return success(res, planService.getPlanDetail(Number(req.params.id), req.user))
}

function createPlan(req, res) {
  const data = planService.createPlan(req.body, req.user)
  return success(res, data, req.body.submit ? '已提交审核' : '草稿保存成功', 201)
}

function updatePlan(req, res) {
  const data = planService.updatePlan(Number(req.params.id), req.body, req.user)
  return success(res, data, req.body.submit ? '已提交审核' : '计划已更新')
}

function removePlan(req, res) {
  planService.deletePlan(Number(req.params.id), req.user)
  return success(res, null, '计划已删除')
}

function changeStatus(req, res) {
  const data = planService.changeStatus(Number(req.params.id), req.body.action, req.user)
  return success(res, data, '状态更新成功')
}

module.exports = { listPlans, getPlan, createPlan, updatePlan, removePlan, changeStatus }
