const jwt = require('jsonwebtoken')
const config = require('../config/env')
const AppError = require('../utils/AppError')
const asyncHandler = require('../utils/asyncHandler')
const { store } = require('../models/store')

function readToken(req) {
  const header = req.headers.authorization || ''
  return header.startsWith('Bearer ') ? header.slice(7) : ''
}

/**
 * 登录校验：解析 JWT 并实时校验账号状态（禁用后立即失效）
 */
const authRequired = asyncHandler(async (req, res, next) => {
  const token = readToken(req)
  if (!token) throw new AppError('未登录或登录已过期，请重新登录', 401)

  let payload
  try {
    payload = jwt.verify(token, config.jwtSecret)
  } catch (err) {
    throw new AppError('登录凭证无效或已过期，请重新登录', 401)
  }

  const user = store.users.find((u) => u.id === payload.id)
  if (!user) throw new AppError('用户不存在', 401)
  if (user.status !== 1) throw new AppError('账号已被禁用，请联系管理员', 403)

  req.user = user
  next()
})

/**
 * 角色校验：只能放在 authRequired 之后
 */
function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new AppError('未登录', 401))
    if (!roles.includes(req.user.role)) return next(new AppError('没有操作权限', 403))
    next()
  }
}

/**
 * 可选登录：用于公开列表携带点赞/收藏状态，无 token 也放行
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = readToken(req)
  if (!token) return next()

  try {
    const payload = jwt.verify(token, config.jwtSecret)
    const user = store.users.find((u) => u.id === payload.id)
    if (user && user.status === 1) req.user = user
  } catch (err) {
    // 无效 token 按未登录处理
  }
  next()
})

module.exports = { authRequired, roleRequired, optionalAuth }
