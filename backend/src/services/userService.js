const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const config = require('../config/env')
const AppError = require('../utils/AppError')
const { store } = require('../models/store')

function safeUser(user) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    email: user.email || '',
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
    status: user.status,
  }
}

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  })
}

function register({ username, nickname, password, email }) {
  const exists = store.users.find((u) => u.username === username)
  if (exists) throw new AppError('该账号已被注册，换一个试试', 400)
  if (email && store.users.some((u) => u.email === email)) {
    throw new AppError('该邮箱已被注册', 400)
  }

  const user = {
    id: store.nextIds.user++,
    username,
    nickname: (nickname || '').trim() || username,
    email: (email || '').trim(),
    avatar: '',
    bio: '',
    role: 'user',
    status: 1,
    password_hash: bcrypt.hashSync(password, 10),
    created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
  }
  store.users.push(user)

  // 注册成功直接签发 token，前端可自动登录
  return { token: signToken(user), user: safeUser(user) }
}

function login({ username, password }) {
  const user = store.users.find((u) => u.username === username)
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    throw new AppError('账号或密码错误', 400)
  }
  if (user.status !== 1) throw new AppError('账号已被禁用，请联系管理员', 403)

  return { token: signToken(user), user: safeUser(user) }
}

function profile(userId) {
  const user = store.users.find((u) => u.id === userId)
  if (!user) throw new AppError('用户不存在', 404)

  const mine = store.plans.filter((p) => p.author_id === user.id)
  return {
    ...safeUser(user),
    stats: {
      planCount: mine.length,
      likeCount: mine.reduce((sum, p) => sum + p.like_count, 0),
      collectCount: mine.reduce((sum, p) => sum + p.collect_count, 0),
    },
  }
}

module.exports = { register, login, profile, safeUser, signToken }
