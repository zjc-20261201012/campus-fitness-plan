const { pool, query } = require('../db/pool');
const AppError = require('../utils/AppError');

const SORT_MAP = {
  latest: 'p.created_at DESC',
  hot: '(p.like_count * 3 + p.collect_count * 2 + p.view_count) DESC, p.created_at DESC',
};

const STATUS_TEXT = {
  draft: '草稿',
  pending: '待审核',
  published: '已发布',
  rejected: '已驳回',
  offline: '已下架',
};

function normalizeTags(tags) {
  if (!tags) return [];
  return String(tags)
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function formatPlan(row) {
  if (!row) return row;
  return {
    ...row,
    tags: normalizeTags(row.tags),
    statusText: STATUS_TEXT[row.status] || row.status,
    like_count: Number(row.like_count),
    collect_count: Number(row.collect_count),
    view_count: Number(row.view_count),
    isLiked: Boolean(row.is_liked),
    isCollected: Boolean(row.is_collected),
  };
}

/**
 * 计划列表（分页 + 关键字 + 分类 + 难度 + 状态 + 排序）
 * @param {object} params
 * @param {object} [currentUser]
 */
async function listPlans(params, currentUser) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(params.pageSize) || 8));
  const offset = (page - 1) * pageSize;

  const where = [];
  const args = [];

  // 可见范围：广场只看已发布；我的计划看自己的全部；管理员看全部
  if (params.scope === 'mine') {
    if (!currentUser) throw new AppError('请先登录', 401);
    where.push('p.author_id = ?');
    args.push(currentUser.id);
  } else if (params.scope === 'collected') {
    if (!currentUser) throw new AppError('请先登录', 401);
    where.push('p.status = "published"');
    where.push(
      'EXISTS (SELECT 1 FROM plan_collects pc WHERE pc.plan_id = p.id AND pc.user_id = ?)'
    );
    args.push(currentUser.id);
  } else if (params.scope === 'admin') {
    if (!currentUser || currentUser.role !== 'admin') throw new AppError('没有操作权限', 403);
  } else {
    where.push('p.status = "published"');
  }

  if (params.keyword) {
    where.push('(p.title LIKE ? OR p.tags LIKE ? OR p.target LIKE ?)');
    const like = `%${params.keyword.trim()}%`;
    args.push(like, like, like);
  }
  if (params.categoryId) {
    where.push('p.category_id = ?');
    args.push(Number(params.categoryId));
  }
  if (params.level) {
    where.push('p.level = ?');
    args.push(params.level);
  }
  if (params.status) {
    where.push('p.status = ?');
    args.push(params.status);
  }
  if (params.authorId) {
    where.push('p.author_id = ?');
    args.push(Number(params.authorId));
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderBy = SORT_MAP[params.sort] || SORT_MAP.latest;

  const countRows = await query(
    `SELECT COUNT(*) AS total FROM plans p ${whereSql}`,
    args
  );
  const total = Number(countRows[0].total);

  const rows = await query(
    `SELECT p.*, c.name AS category_name, u.nickname AS author_name, u.avatar AS author_avatar,
            EXISTS (SELECT 1 FROM plan_likes pl WHERE pl.plan_id = p.id AND pl.user_id = ?) AS is_liked,
            EXISTS (SELECT 1 FROM plan_collects pc2 WHERE pc2.plan_id = p.id AND pc2.user_id = ?) AS is_collected
       FROM plans p
       JOIN categories c ON c.id = p.category_id
       JOIN users u ON u.id = p.author_id
       ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ${pageSize} OFFSET ${offset}`,
    [currentUser?.id || 0, currentUser?.id || 0, ...args]
  );

  return {
    list: rows.map(formatPlan),
    total,
    page,
    pageSize,
  };
}

async function getPlanDetail(id, currentUser) {
  const rows = await query(
    `SELECT p.*, c.name AS category_name, u.nickname AS author_name, u.avatar AS author_avatar,
            u.bio AS author_bio,
            EXISTS (SELECT 1 FROM plan_likes pl WHERE pl.plan_id = p.id AND pl.user_id = ?) AS is_liked,
            EXISTS (SELECT 1 FROM plan_collects pc WHERE pc.plan_id = p.id AND pc.user_id = ?) AS is_collected
       FROM plans p
       JOIN categories c ON c.id = p.category_id
       JOIN users u ON u.id = p.author_id
      WHERE p.id = ? LIMIT 1`,
    [currentUser?.id || 0, currentUser?.id || 0, id]
  );
  const plan = rows[0];
  if (!plan) throw new AppError('计划不存在或已被删除', 404);

  const isOwner = currentUser && currentUser.id === plan.author_id;
  const isAdmin = currentUser && currentUser.role === 'admin';
  if (plan.status !== 'published' && !isOwner && !isAdmin) {
    throw new AppError('该计划尚未发布，暂不可查看', 403);
  }

  // 只有已发布的计划才累计浏览量
  if (plan.status === 'published') {
    await query('UPDATE plans SET view_count = view_count + 1 WHERE id = ?', [id]);
    plan.view_count += 1;
  }

  const logs = await query(
    `SELECT l.from_status, l.to_status, l.remark, l.created_at, u.nickname AS operator_name
       FROM plan_logs l JOIN users u ON u.id = l.operator_id
      WHERE l.plan_id = ? ORDER BY l.id DESC`,
    [id]
  );

  return { ...formatPlan(plan), logs };
}

async function assertCategory(categoryId) {
  const rows = await query('SELECT id, status FROM categories WHERE id = ? LIMIT 1', [categoryId]);
  if (!rows[0]) throw new AppError('所选分类不存在', 400);
  if (rows[0].status !== 1) throw new AppError('该分类已停用，请选择其他分类', 400);
}

function pickPlanFields(body) {
  return {
    title: (body.title || '').trim(),
    cover: body.cover || null,
    category_id: Number(body.categoryId),
    level: body.level || 'beginner',
    duration: Number(body.duration) || 0,
    frequency: (body.frequency || '').trim() || null,
    target: (body.target || '').trim() || null,
    content: (body.content || '').trim(),
    tags: normalizeTags(body.tags).join(','),
  };
}

async function createPlan(body, user) {
  await assertCategory(body.categoryId);
  const p = pickPlanFields(body);
  const submit = body.submit === true;
  const status = submit ? 'pending' : 'draft';

  const result = await query(
    `INSERT INTO plans (title, cover, category_id, level, duration, frequency, target, content, tags, author_id, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.title, p.cover, p.category_id, p.level, p.duration, p.frequency, p.target, p.content, p.tags, user.id, status]
  );

  await query(
    'INSERT INTO plan_logs (plan_id, operator_id, from_status, to_status, remark) VALUES (?, ?, ?, ?, ?)',
    [result.insertId, user.id, 'draft', status, submit ? '新建并提交审核' : '保存草稿']
  );

  return { id: result.insertId, status };
}

async function updatePlan(id, body, user) {
  const rows = await query('SELECT * FROM plans WHERE id = ? LIMIT 1', [id]);
  const plan = rows[0];
  if (!plan) throw new AppError('计划不存在', 404);

  const isOwner = plan.author_id === user.id;
  if (!isOwner && user.role !== 'admin') throw new AppError('只能编辑自己发布的计划', 403);
  if (!['draft', 'rejected'].includes(plan.status) && user.role !== 'admin') {
    throw new AppError(`「${STATUS_TEXT[plan.status]}」状态的计划不能编辑，请先下架`, 400);
  }

  await assertCategory(body.categoryId);
  const p = pickPlanFields(body);
  const submit = body.submit === true;
  let nextStatus = plan.status;
  if (submit && ['draft', 'rejected'].includes(plan.status)) nextStatus = 'pending';

  await query(
    `UPDATE plans
        SET title = ?, cover = ?, category_id = ?, level = ?, duration = ?, frequency = ?,
            target = ?, content = ?, tags = ?, status = ?, reject_reason = ?
      WHERE id = ?`,
    [p.title, p.cover, p.category_id, p.level, p.duration, p.frequency, p.target, p.content, p.tags,
      nextStatus, nextStatus === 'pending' ? null : plan.reject_reason, id]
  );

  if (nextStatus !== plan.status) {
    await query(
      'INSERT INTO plan_logs (plan_id, operator_id, from_status, to_status, remark) VALUES (?, ?, ?, ?, ?)',
      [id, user.id, plan.status, nextStatus, '编辑后提交审核']
    );
  }
  return { id, status: nextStatus };
}

async function deletePlan(id, user) {
  const rows = await query('SELECT id, author_id, status FROM plans WHERE id = ? LIMIT 1', [id]);
  const plan = rows[0];
  if (!plan) throw new AppError('计划不存在', 404);
  if (plan.author_id !== user.id && user.role !== 'admin') {
    throw new AppError('只能删除自己发布的计划', 403);
  }
  if (user.role !== 'admin' && !['draft', 'rejected', 'offline'].includes(plan.status)) {
    throw new AppError('只有草稿、已驳回或已下架的计划才能删除', 400);
  }
  await query('DELETE FROM plans WHERE id = ?', [id]);
}

/**
 * 状态流转：submit 提交审核 / offline 下架
 */
async function changeStatus(id, action, user) {
  const rows = await query('SELECT * FROM plans WHERE id = ? LIMIT 1', [id]);
  const plan = rows[0];
  if (!plan) throw new AppError('计划不存在', 404);

  const isOwner = plan.author_id === user.id;
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) throw new AppError('没有操作权限', 403);

  const flow = {
    submit: { from: ['draft', 'rejected'], to: 'pending', remark: '作者提交审核' },
    offline: { from: ['published'], to: 'offline', remark: '作者下架计划' },
    republish: { from: ['offline'], to: 'pending', remark: '作者重新提交审核' },
  }[action];

  if (!flow) throw new AppError('不支持的状态操作', 400);
  if (!flow.from.includes(plan.status) && !isAdmin) {
    throw new AppError(`当前状态（${STATUS_TEXT[plan.status]}）不能执行该操作`, 400);
  }

  const from = plan.status;
  const to = flow.to;
  await query('UPDATE plans SET status = ?, reject_reason = NULL WHERE id = ?', [to, id]);
  await query(
    'INSERT INTO plan_logs (plan_id, operator_id, from_status, to_status, remark) VALUES (?, ?, ?, ?, ?)',
    [id, user.id, from, to, flow.remark]
  );
  return { id, status: to };
}

/**
 * 管理员审核：通过 / 驳回
 */
async function auditPlan(id, status, reason, admin) {
  if (!['published', 'rejected'].includes(status)) {
    throw new AppError('审核结果只能是 published 或 rejected', 400);
  }
  const rows = await query('SELECT * FROM plans WHERE id = ? LIMIT 1', [id]);
  const plan = rows[0];
  if (!plan) throw new AppError('计划不存在', 404);
  if (plan.status !== 'pending') throw new AppError('只有待审核的计划可以审核', 400);
  if (status === 'rejected' && !reason) throw new AppError('驳回时必须填写原因', 400);

  await query('UPDATE plans SET status = ?, reject_reason = ? WHERE id = ?', [
    status,
    status === 'rejected' ? reason : null,
    id,
  ]);
  await query(
    'INSERT INTO plan_logs (plan_id, operator_id, from_status, to_status, remark) VALUES (?, ?, ?, ?, ?)',
    [id, admin.id, 'pending', status, status === 'rejected' ? `驳回：${reason}` : '审核通过']
  );
  return { id, status };
}

/**
 * 点赞 / 收藏切换（事务保证计数与明细一致）
 */
async function toggleInteraction(type, planId, user) {
  const table = type === 'like' ? 'plan_likes' : 'plan_collects';
  const column = type === 'like' ? 'like_count' : 'collect_count';

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [plans] = await conn.execute('SELECT id, status FROM plans WHERE id = ? FOR UPDATE', [planId]);
    const plan = plans[0];
    if (!plan) throw new AppError('计划不存在', 404);
    if (plan.status !== 'published') throw new AppError('该计划尚未发布，无法操作', 400);

    const [exists] = await conn.execute(
      `SELECT id FROM ${table} WHERE plan_id = ? AND user_id = ? LIMIT 1`,
      [planId, user.id]
    );

    let active;
    if (exists.length) {
      await conn.execute(`DELETE FROM ${table} WHERE id = ?`, [exists[0].id]);
      await conn.execute(`UPDATE plans SET ${column} = GREATEST(${column} - 1, 0) WHERE id = ?`, [planId]);
      active = false;
    } else {
      await conn.execute(`INSERT INTO ${table} (plan_id, user_id) VALUES (?, ?)`, [planId, user.id]);
      await conn.execute(`UPDATE plans SET ${column} = ${column} + 1 WHERE id = ?`, [planId]);
      active = true;
    }

    const [countRows] = await conn.execute(`SELECT ${column} AS c FROM plans WHERE id = ?`, [planId]);
    await conn.commit();
    return { active, count: Number(countRows[0].c) };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = {
  listPlans,
  getPlanDetail,
  createPlan,
  updatePlan,
  deletePlan,
  changeStatus,
  auditPlan,
  toggleInteraction,
  STATUS_TEXT,
};
