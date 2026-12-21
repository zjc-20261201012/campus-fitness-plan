const AppError = require('../utils/AppError')
const { store, now } = require('../models/store')
const categoryService = require('./categoryService')

const SORT = {
  latest: (a, b) => (a.created_at < b.created_at ? 1 : -1),
  hot: (a, b) =>
    b.like_count * 3 + b.collect_count * 2 + b.view_count - (a.like_count * 3 + a.collect_count * 2 + a.view_count),
}

const STATUS_TEXT = {
  draft: '草稿',
  pending: '待审核',
  published: '已发布',
  rejected: '已驳回',
  offline: '已下架',
}

function normalizeTags(tags) {
  if (!tags) return []
  return String(tags)
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 6)
}

function formatPlan(plan) {
  const category = categoryService.findById(plan.category_id)
  const author = store.users.find((u) => u.id === plan.author_id)

  return {
    ...plan,
    tags: normalizeTags(plan.tags),
    statusText: STATUS_TEXT[plan.status] || plan.status,
    category_name: category ? category.name : '未分类',
    author_name: author ? author.nickname : '未知用户',
    author_avatar: author ? author.avatar : '',
    author_bio: author ? author.bio : '',
    like_count: Number(plan.like_count),
    collect_count: Number(plan.collect_count),
    view_count: Number(plan.view_count),
    // 点赞/收藏明细不在本次范围，统一按未操作返回，保证前端字段完整
    isLiked: false,
    isCollected: false,
  }
}

function assertCategory(categoryId) {
  const category = categoryService.findById(categoryId)
  if (!category) throw new AppError('所选分类不存在', 400)
  if (category.status !== 1) throw new AppError('该分类已停用，请选择其他分类', 400)
  return category
}

/**
 * 计划列表：分页 + 关键字 + 分类 + 难度 + 状态 + 排序 + 可见范围
 */
function listPlans(params = {}, currentUser) {
  const page = Math.max(1, Number(params.page) || 1)
  const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 8))

  let rows = [...store.plans]

  if (params.scope === 'mine') {
    if (!currentUser) throw new AppError('请先登录', 401)
    rows = rows.filter((p) => p.author_id === currentUser.id)
  } else if (params.scope === 'collected') {
    // 收藏模块不在本次交付范围
    throw new AppError('收藏功能暂未开放', 400)
  } else {
    rows = rows.filter((p) => p.status === 'published')
  }

  if (params.keyword) {
    const kw = String(params.keyword).trim().toLowerCase()
    rows = rows.filter((p) =>
      [p.title, p.tags, p.target].some((field) => String(field || '').toLowerCase().includes(kw)),
    )
  }
  if (params.categoryId) rows = rows.filter((p) => p.category_id === Number(params.categoryId))
  if (params.level) rows = rows.filter((p) => p.level === params.level)
  if (params.status) rows = rows.filter((p) => p.status === params.status)
  if (params.authorId) rows = rows.filter((p) => p.author_id === Number(params.authorId))

  rows.sort(SORT[params.sort] || SORT.latest)

  const total = rows.length
  const start = (page - 1) * pageSize
  const list = rows.slice(start, start + pageSize).map(formatPlan)

  return { list, total, page, pageSize }
}

function getPlanDetail(id, currentUser) {
  const plan = store.plans.find((p) => p.id === Number(id))
  if (!plan) throw new AppError('计划不存在或已被删除', 404)

  const isOwner = currentUser && currentUser.id === plan.author_id
  const isAdmin = currentUser && currentUser.role === 'admin'
  if (plan.status !== 'published' && !isOwner && !isAdmin) {
    throw new AppError('该计划尚未发布，暂不可查看', 403)
  }

  // 只有已发布的计划累计浏览量
  if (plan.status === 'published') plan.view_count += 1

  const logs = store.logs
    .filter((l) => l.plan_id === plan.id)
    .sort((a, b) => b.id - a.id)
    .map((l) => {
      const operator = store.users.find((u) => u.id === l.operator_id)
      return {
        from_status: l.from_status,
        to_status: l.to_status,
        remark: l.remark,
        created_at: l.created_at,
        operator_name: operator ? operator.nickname : '系统',
      }
    })

  return { ...formatPlan(plan), logs }
}

function pickPlanFields(body) {
  return {
    title: (body.title || '').trim(),
    cover: body.cover || '',
    category_id: Number(body.categoryId),
    level: body.level || 'beginner',
    duration: Number(body.duration) || 0,
    frequency: (body.frequency || '').trim(),
    target: (body.target || '').trim(),
    content: (body.content || '').trim(),
    tags: normalizeTags(body.tags).join(','),
  }
}

function createPlan(body, user) {
  assertCategory(body.categoryId)
  const fields = pickPlanFields(body)
  const submit = body.submit === true
  const status = submit ? 'pending' : 'draft'

  const plan = {
    id: store.nextIds.plan++,
    ...fields,
    author_id: user.id,
    status,
    reject_reason: null,
    view_count: 0,
    like_count: 0,
    collect_count: 0,
    created_at: now(),
    updated_at: now(),
  }
  store.plans.push(plan)

  // 草稿保存不写流转日志，仅在提交审核时留痕
  if (submit) {
    store.logs.push({
      id: store.nextIds.log++,
      plan_id: plan.id,
      operator_id: user.id,
      from_status: 'draft',
      to_status: status,
      remark: '新建并提交审核',
      created_at: now(),
    })
  }

  return { id: plan.id, status }
}

function updatePlan(id, body, user) {
  const plan = store.plans.find((p) => p.id === Number(id))
  if (!plan) throw new AppError('计划不存在', 404)

  const isOwner = plan.author_id === user.id
  if (!isOwner && user.role !== 'admin') throw new AppError('只能编辑自己发布的计划', 403)
  if (!['draft', 'rejected'].includes(plan.status) && user.role !== 'admin') {
    throw new AppError(`「${STATUS_TEXT[plan.status]}」状态的计划不能编辑，请先下架`, 400)
  }

  assertCategory(body.categoryId)
  const fields = pickPlanFields(body)
  const submit = body.submit === true
  const fromStatus = plan.status
  const nextStatus = submit && ['draft', 'rejected'].includes(plan.status) ? 'pending' : plan.status

  Object.assign(plan, fields, {
    status: nextStatus,
    reject_reason: nextStatus === 'pending' ? null : plan.reject_reason,
    updated_at: now(),
  })

  if (nextStatus !== fromStatus) {
    store.logs.push({
      id: store.nextIds.log++,
      plan_id: plan.id,
      operator_id: user.id,
      from_status: fromStatus,
      to_status: nextStatus,
      remark: '编辑后提交审核',
      created_at: now(),
    })
  }

  return { id: plan.id, status: nextStatus }
}

function deletePlan(id, user) {
  const index = store.plans.findIndex((p) => p.id === Number(id))
  if (index === -1) throw new AppError('计划不存在', 404)

  const plan = store.plans[index]
  if (plan.author_id !== user.id && user.role !== 'admin') {
    throw new AppError('只能删除自己发布的计划', 403)
  }
  if (user.role !== 'admin' && !['draft', 'rejected', 'offline'].includes(plan.status)) {
    throw new AppError('只有草稿、已驳回或已下架的计划才能删除', 400)
  }

  store.plans.splice(index, 1)
  store.logs = store.logs.filter((l) => l.plan_id !== plan.id)
}

/**
 * 状态流转：submit 提交审核 / offline 下架 / republish 重新提交
 */
function changeStatus(id, action, user) {
  const plan = store.plans.find((p) => p.id === Number(id))
  if (!plan) throw new AppError('计划不存在', 404)

  const isOwner = plan.author_id === user.id
  const isAdmin = user.role === 'admin'
  if (!isOwner && !isAdmin) throw new AppError('没有操作权限', 403)

  const flow = {
    submit: { from: ['draft', 'rejected'], to: 'pending', remark: '作者提交审核' },
    offline: { from: ['published'], to: 'offline', remark: '作者下架计划' },
    republish: { from: ['offline'], to: 'pending', remark: '作者重新提交审核' },
  }[action]

  if (!flow) throw new AppError('不支持的状态操作', 400)
  if (!flow.from.includes(plan.status) && !isAdmin) {
    throw new AppError(`当前状态（${STATUS_TEXT[plan.status]}）不能执行该操作`, 400)
  }

  const fromStatus = plan.status
  plan.status = flow.to
  plan.reject_reason = null
  plan.updated_at = now()

  store.logs.push({
    id: store.nextIds.log++,
    plan_id: plan.id,
    operator_id: user.id,
    from_status: fromStatus,
    to_status: flow.to,
    remark: flow.remark,
    created_at: now(),
  })

  return { id: plan.id, status: flow.to }
}

module.exports = {
  listPlans,
  getPlanDetail,
  createPlan,
  updatePlan,
  deletePlan,
  changeStatus,
  STATUS_TEXT,
}
