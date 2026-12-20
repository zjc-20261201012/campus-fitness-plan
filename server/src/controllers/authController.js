const bcrypt = require('bcryptjs');
const { query } = require('../db/pool');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');
const { success } = require('../utils/response');

function toSafeUser(row) {
  return {
    id: row.id,
    username: row.username,
    nickname: row.nickname,
    avatar: row.avatar,
    role: row.role,
    status: row.status,
    bio: row.bio,
    createdAt: row.created_at,
  };
}

async function register(req, res) {
  const { username, password, nickname } = req.body;

  const exists = await query('SELECT id FROM users WHERE username = ? LIMIT 1', [username]);
  if (exists.length) throw new AppError('该账号已被注册，请更换一个', 400);

  const hash = await bcrypt.hash(password, 10);
  const result = await query(
    'INSERT INTO users (username, password, nickname, role) VALUES (?, ?, ?, "user")',
    [username, hash, nickname]
  );

  const rows = await query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  const user = rows[0];
  return success(res, { token: signToken(user), user: toSafeUser(user) }, '注册成功', 201);
}

async function login(req, res) {
  const { username, password } = req.body;

  const rows = await query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
  const user = rows[0];
  if (!user) throw new AppError('账号或密码错误', 401);

  const matched = await bcrypt.compare(password, user.password);
  if (!matched) throw new AppError('账号或密码错误', 401);
  if (user.status !== 1) throw new AppError('账号已被禁用，请联系管理员', 403);

  return success(res, { token: signToken(user), user: toSafeUser(user) }, '登录成功');
}

async function profile(req, res) {
  const rows = await query(
    `SELECT u.*,
            (SELECT COUNT(*) FROM plans p WHERE p.author_id = u.id AND p.status = 'published') AS plan_count,
            (SELECT COALESCE(SUM(p.like_count), 0) FROM plans p WHERE p.author_id = u.id) AS like_total,
            (SELECT COUNT(*) FROM plan_collects pc WHERE pc.user_id = u.id) AS collect_count
       FROM users u WHERE u.id = ? LIMIT 1`,
    [req.user.id]
  );
  const user = rows[0];
  if (!user) throw new AppError('用户不存在', 404);

  return success(res, {
    ...toSafeUser(user),
    stats: {
      planCount: Number(user.plan_count),
      likeTotal: Number(user.like_total),
      collectCount: Number(user.collect_count),
    },
  });
}

async function updateProfile(req, res) {
  const { nickname, avatar, bio } = req.body;
  await query('UPDATE users SET nickname = ?, avatar = ?, bio = ? WHERE id = ?', [
    nickname,
    avatar || null,
    bio || null,
    req.user.id,
  ]);
  const rows = await query('SELECT * FROM users WHERE id = ?', [req.user.id]);
  return success(res, toSafeUser(rows[0]), '资料已更新');
}

async function changePassword(req, res) {
  const { oldPassword, newPassword } = req.body;
  const rows = await query('SELECT password FROM users WHERE id = ?', [req.user.id]);
  const ok = await bcrypt.compare(oldPassword, rows[0].password);
  if (!ok) throw new AppError('原密码不正确', 400);

  const hash = await bcrypt.hash(newPassword, 10);
  await query('UPDATE users SET password = ? WHERE id = ?', [hash, req.user.id]);
  return success(res, null, '密码修改成功，请重新登录');
}

module.exports = { register, login, profile, updateProfile, changePassword, toSafeUser };
