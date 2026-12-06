const jwt = require('jsonwebtoken')
const config = require('../config/env')
const { fail } = require('./response')

// JWT 解析中间件：解析 Bearer Token，把用户信息挂到 req.user
// 与组长 A 的鉴权中间件对齐：未登录返回 401，Token 失效返回 401
function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''

  if (!token) {
    return fail(res, '未登录或缺少 Token', 401, 401)
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret)
    req.user = {
      id: payload.id,
      username: payload.username,
      role: payload.role,
    }
    next()
  } catch (err) {
    return fail(res, '登录已失效，请重新登录', 401, 401)
  }
}

// 角色权限中间件：仅允许指定角色访问
function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, '未登录', 401, 401)
    if (!roles.includes(req.user.role)) {
      return fail(res, '无权限访问该资源', 403, 403)
    }
    next()
  }
}

module.exports = { authRequired, roleRequired }
