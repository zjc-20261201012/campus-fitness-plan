const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const store = require('../models/store')
const config = require('../config/env')

function findByUsername(username) {
  return store.users.find((u) => u.username === username)
}

function register({ username, email, password, role }) {
  if (findByUsername(username)) {
    const err = new Error('用户名已存在')
    err.status = 409
    throw err
  }
  const user = {
    id: store.nextUserId++,
    username,
    email,
    role: role === 'admin' ? 'admin' : 'student',
    passwordHash: bcrypt.hashSync(password, 10),
  }
  store.users.push(user)
  return safeUser(user)
}

function login({ username, password }) {
  const user = findByUsername(username)
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    const err = new Error('用户名或密码错误')
    err.status = 401
    throw err
  }
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  )
  return { token, user: safeUser(user) }
}

function profile(userId) {
  const user = store.users.find((u) => u.id === userId)
  return user ? safeUser(user) : null
}

function safeUser(user) {
  return { id: user.id, username: user.username, email: user.email, role: user.role }
}

module.exports = { register, login, profile }
