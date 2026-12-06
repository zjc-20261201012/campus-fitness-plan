const planService = require('../services/planService')
const { ok, fail } = require('../middlewares/response')

// GET /api/plans?page=&pageSize=&categoryId=&keyword=&status=
exports.list = (req, res) => {
  const data = planService.list(req.query)
  ok(res, data)
}

// GET /api/plans/mine —— 我的发布
exports.mine = (req, res) => {
  const data = planService.list({ ...req.query, authorId: req.user.id })
  ok(res, data)
}

// GET /api/plans/:id
exports.detail = (req, res) => {
  const plan = planService.getById(req.params.id)
  if (!plan) return fail(res, '计划不存在', 404, 404)
  ok(res, plan)
}

// POST /api/plans
exports.create = (req, res) => {
  const { title, content } = req.body
  if (!title || !content) return fail(res, '标题和内容不能为空')
  const plan = planService.create(req.body, req.user)
  ok(res, plan, '发布成功')
}

// PUT /api/plans/:id
exports.update = (req, res) => {
  try {
    const plan = planService.update(req.params.id, req.body, req.user)
    if (!plan) return fail(res, '计划不存在', 404, 404)
    ok(res, plan, '更新成功')
  } catch (err) {
    fail(res, err.message, err.status || 400, err.status || 400)
  }
}

// DELETE /api/plans/:id
exports.remove = (req, res) => {
  try {
    const success = planService.remove(req.params.id, req.user)
    if (!success) return fail(res, '计划不存在', 404, 404)
    ok(res, null, '删除成功')
  } catch (err) {
    fail(res, err.message, err.status || 400, err.status || 400)
  }
}

// PATCH /api/plans/:id/status —— 状态流转
exports.changeStatus = (req, res) => {
  try {
    const plan = planService.changeStatus(req.params.id, req.body.status, req.user)
    if (!plan) return fail(res, '计划不存在', 404, 404)
    ok(res, plan, '状态已更新')
  } catch (err) {
    fail(res, err.message, err.status || 400, err.status || 400)
  }
}
