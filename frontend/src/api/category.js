import request from '@/utils/request'

// 运动分类查询（组员3 提供初版接口，前端先预留调用）
export function fetchCategories() {
  return request.get('/categories')
}
