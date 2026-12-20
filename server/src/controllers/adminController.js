const { query } = require('../db/pool');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');

/**
 * 用户列表（分页 + 关键字 + 角色 + 状态）
 */
async function listUsers(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 10));
  const offset = (page - 1) * pageSize;

  const where = [];
  const args = [];
  if (req.query.keyword) {
    where.push('(username LIKE ? OR nickname LIKE ?)');
    const like = `%${req.query.keyword.trim()}%`;
    args.push(like, like);
  }
  if (req.query.role) {
    where.push('role = ?');
    args.push(req.query.role);
  }
  if (req.query.status !== undefined && req.query.status !== '') {
    where.push('status = ?');
    args.push(Number(req.query.status));
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const countRows = await query(`SELECT COUNT(*) AS total FROM users ${whereSql}`, args);
  const rows = await query(
    `SELECT id, username, nickname, avatar, role, status, bio, created_at,
            (SELECT COUNT(*) FROM plans p WHERE p.author_id = users.id) AS plan_count
       FROM users ${whereSql}
      ORDER BY id ASC
      LIMIT ${pageSize} OFFSET ${offset}`,
    args
  );

  return success(res, {
    list: rows.map((r) => ({ ...r, plan_count: Number(r.plan_count) })),
    total: Number(countRows[0].total),
    page,
    pageSize,
  });
}

/**
 * 启用 / 禁用用户
 */
async function toggleUserStatus(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) throw new AppError('不能禁用当前登录的管理员账号', 400);

  const rows = await query('SELECT id, role, status FROM users WHERE id = ? LIMIT 1', [id]);
  const target = rows[0];
  if (!target) throw new AppError('用户不存在', 404);
  if (target.role === 'admin') throw new AppError('管理员账号不能禁用', 400);

  const next = target.status === 1 ? 0 : 1;
  await query('UPDATE users SET status = ? WHERE id = ?', [next, id]);
  return success(res, { id, status: next }, next === 1 ? '账号已启用' : '账号已禁用');
}

module.exports = { listUsers, toggleUserStatus };
