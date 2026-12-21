import request from '@/utils/request'

/**
 * 计划列表（公开访问，带 token 时可查自己的草稿）
 * 参数：{ page, pageSize, keyword, categoryId, level, sort, scope }
 * 返回：{ list, total, page, pageSize }
 */
export function fetchPlans(params) {
  return request.get('/plans', { params })
}

// 我的发布：scope=mine 只返回当前登录用户的计划
export function fetchMyPlans(params) {
  return request.get('/plans', { params: { ...params, scope: 'mine' } })
}

// 计划详情（含状态流转日志）
export function fetchPlanDetail(id) {
  return request.get(`/plans/${id}`)
}

// 新增计划：submit=true 直接提交审核，否则存为草稿
export function createPlan(data) {
  return request.post('/plans', data)
}

// 编辑计划
export function updatePlan(id, data) {
  return request.put(`/plans/${id}`, data)
}

// 删除计划
export function deletePlan(id) {
  return request.delete(`/plans/${id}`)
}

// 状态流转：submit 提交审核 / offline 下架 / republish 重新提交
export function changePlanStatus(id, action) {
  return request.patch(`/plans/${id}/status`, { action })
}
