import request from '@/utils/request'

// 运动分类查询（公开）
export function fetchCategories() {
  return request.get('/categories')
}

// 难度：值与文案一一对应，后端存 level 字段
export const LEVEL_OPTIONS = [
  { value: 'beginner', label: '入门' },
  { value: 'intermediate', label: '进阶' },
  { value: 'advanced', label: '高级' },
]

export const LEVEL_MAP = LEVEL_OPTIONS.reduce((map, item) => {
  map[item.value] = item.label
  return map
}, {})

// 计划状态：标签颜色与文案
export const PLAN_STATUS_MAP = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待审核', type: 'warning' },
  published: { label: '已发布', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' },
  offline: { label: '已下架', type: 'info' },
}

// 我的计划里可供筛选的状态
export const STATUS_OPTIONS = [
  { value: 'draft', label: '草稿' },
  { value: 'pending', label: '待审核' },
  { value: 'published', label: '已发布' },
  { value: 'rejected', label: '已驳回' },
  { value: 'offline', label: '已下架' },
]
