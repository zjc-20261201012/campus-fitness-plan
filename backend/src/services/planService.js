const store = require('../models/store')

// 计划状态：draft 草稿 / pending 待审核 / published 已发布 / rejected 驳回
const VALID_STATUS = ['draft', 'pending', 'published', 'rejected']

function now() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * 分页查询计划
 * @param {Object} query { page, pageSize, categoryId, keyword, authorId, status }
 */
function list(query = {}) {
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = Math.max(1, Number(query.pageSize) || 10)
  const { categoryId, keyword, authorId, status } = query

  let rows = [...store.plans]

  if (categoryId) {
    rows = rows.filter((p) => p.categoryId === Number(categoryId))
  }
  if (authorId) {
    rows = rows.filter((p) => p.authorId === Number(authorId))
  }
  if (status) {
    rows = rows.filter((p) => p.status === status)
  }
  if (keyword) {
    const kw = String(keyword).trim().toLowerCase()
    rows = rows.filter(
      (p) =>
        p.title.toLowerCase().includes(kw) ||
        p.content.toLowerCase().includes(kw) ||
        p.goal.toLowerCase().includes(kw),
    )
  }

  // 最新发布在前
  rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

  const total = rows.length
  const start = (page - 1) * pageSize
  const records = rows.slice(start, start + pageSize)

  return { records, total, page, pageSize }
}

function getById(id) {
  return store.plans.find((p) => p.id === Number(id)) || null
}

function create(data, user) {
  const plan = {
    id: store.nextPlanId++,
    title: data.title,
    categoryId: Number(data.categoryId),
    difficulty: data.difficulty || '初级',
    duration: Number(data.duration) || 0,
    goal: data.goal || '',
    content: data.content,
    status: data.status === 'draft' ? 'draft' : 'pending',
    authorId: user.id,
    authorName: user.username,
    createdAt: now(),
    updatedAt: now(),
  }
  store.plans.push(plan)
  return plan
}

function update(id, data, user) {
  const plan = getById(id)
  if (!plan) return null
  // 仅作者本人或管理员可编辑
  if (plan.authorId !== user.id && user.role !== 'admin') {
    const err = new Error('无权编辑该计划')
    err.status = 403
    throw err
  }
  Object.assign(plan, {
    title: data.title ?? plan.title,
    categoryId: data.categoryId ? Number(data.categoryId) : plan.categoryId,
    difficulty: data.difficulty ?? plan.difficulty,
    duration: data.duration != null ? Number(data.duration) : plan.duration,
    goal: data.goal ?? plan.goal,
    content: data.content ?? plan.content,
    updatedAt: now(),
  })
  return plan
}

function remove(id, user) {
  const plan = getById(id)
  if (!plan) return false
  if (plan.authorId !== user.id && user.role !== 'admin') {
    const err = new Error('无权删除该计划')
    err.status = 403
    throw err
  }
  const idx = store.plans.findIndex((p) => p.id === Number(id))
  store.plans.splice(idx, 1)
  return true
}

// 状态流转（与组员 C 的审核流程对接）：草稿→待审核→已发布/驳回
function changeStatus(id, status, user) {
  if (!VALID_STATUS.includes(status)) {
    const err = new Error('非法的状态值')
    err.status = 400
    throw err
  }
  const plan = getById(id)
  if (!plan) return null
  plan.status = status
  plan.updatedAt = now()
  return plan
}

module.exports = { list, getById, create, update, remove, changeStatus, VALID_STATUS }
