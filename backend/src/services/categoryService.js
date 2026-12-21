const { store } = require('../models/store')

/**
 * 分类列表：附带该分类下已发布计划数（用于广场分类筛选的角标）
 */
function list({ all = false } = {}) {
  const rows = store.categories
    .filter((c) => (all ? true : c.status === 1))
    .sort((a, b) => a.sort - b.sort)
    .map((c) => ({
      ...c,
      plan_count: store.plans.filter((p) => p.category_id === c.id && p.status === 'published').length,
    }))
  return rows
}

function findById(id) {
  return store.categories.find((c) => c.id === Number(id)) || null
}

module.exports = { list, findById }
