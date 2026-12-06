import request from '@/utils/request'

// 计划分页列表：{ page, pageSize, categoryId, keyword, status }
export function fetchPlans(params) {
  return request.get('/plans', { params })
}

// 我的发布（仅当前登录用户）
export function fetchMyPlans(params) {
  return request.get('/plans/mine', { params })
}

// 计划详情
export function fetchPlanDetail(id) {
  return request.get(`/plans/${id}`)
}

// 发布新计划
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

// 状态流转：draft / pending / published / rejected
export function changePlanStatus(id, status) {
  return request.patch(`/plans/${id}/status`, { status })
}
