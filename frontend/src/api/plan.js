import request from '@/utils/request'

// 获取全部训练计划
export const getAllPlan = () => {
  return request.get('/api/plan')
}
// 发布计划
export const createPlan = (data) => {
  return request.post('/api/plan', data)
}
// 点赞
export const likePlanApi = (id) => {
  return request.post(`/api/plan/${id}/like`)
}
// 收藏
export const collectPlanApi = (id) => {
  return request.post(`/api/plan/${id}/collect`)
}
// 修改计划
export const updatePlan = (id,data) => {
  return request.put(`/api/plan/${id}`,data)
}
// 删除计划
export const deletePlan = (id) => {
  return request.delete(`/api/plan/${id}`)
}