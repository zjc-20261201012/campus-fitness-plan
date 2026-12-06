import request from '@/utils/request'

// 运动分类查询
export function fetchCategories() {
  return request.get('/categories')
}

// 计划状态展示映射：标签类型与文案
export const PLAN_STATUS_MAP = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待审核', type: 'warning' },
  published: { label: '已发布', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' },
}

// 难度选项
export const DIFFICULTY_OPTIONS = ['初级', '中级', '高级']
