const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/jwt');
const { query } = require('../db/pool');

/**
 * 登录校验：解析 JWT 并实时查询用户状态（禁用后立即失效）
 */
const authRequired = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) {
    throw new AppError('未登录或登录已过期，请重新登录', 401);
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    throw new AppError('登录凭证无效或已过期，请重新登录', 401);
  }

  const rows = await query(
    'SELECT id, username, nickname, avatar, role, status FROM users WHERE id = ? LIMIT 1',
    [payload.id]
  );
  const user = rows[0];
  if (!user) throw new AppError('用户不存在', 401);
  if (user.status !== 1) throw new AppError('账号已被禁用，请联系管理员', 403);

  req.user = user;
  next();
});

/**
 * 角色校验：只能放在 authRequired 之后
 * @param {...string} roles 允许访问的角色
 */
function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError('未登录', 401));
    if (!roles.includes(req.user.role)) {
      return next(new AppError('没有操作权限', 403));
    }
    next();
  };
}

/**
 * 可选登录：有 token 则解析，无 token 也放行（用于计划列表的点赞/收藏状态）
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next();

  try {
    const payload = verifyToken(token);
    const rows = await query(
      'SELECT id, username, nickname, avatar, role, status FROM users WHERE id = ? LIMIT 1',
      [payload.id]
    );
    if (rows[0] && rows[0].status === 1) req.user = rows[0];
  } catch (err) {
    // 忽略无效 token，按未登录处理
  }
  next();
});

module.exports = { authRequired, roleRequired, optionalAuth };
