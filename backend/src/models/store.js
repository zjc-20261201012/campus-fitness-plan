/**
 * 内存数据存储（演示用）。
 * 保持与 MySQL 表结构一致的字段命名，接入数据库后仅替换 service 层的数据访问即可。
 */
const bcrypt = require('bcryptjs')
const seed = require('../data/seed')

function now() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}:${pad(d.getSeconds())}`
}

const store = {
  users: [],
  categories: [],
  plans: [],
  logs: [],
  nextIds: { user: 1, plan: 1, log: 1 },
}

function init() {
  const hash = bcrypt.hashSync('123456', 10)

  store.categories = seed.categories.map((c) => ({ ...c }))
  store.users = seed.users.map((u) => ({ ...u, password_hash: hash, created_at: '2026-11-20 10:00:00' }))
  store.plans = seed.plans.map((p) => ({
    ...p,
    created_at: '2026-12-01 09:00:00',
    updated_at: '2026-12-01 09:00:00',
  }))
  store.logs = seed.logs.map((l, index) => ({
    id: index + 1,
    ...l,
    created_at: `2026-12-0${(index % 8) + 1} 10:00:00`,
  }))

  store.nextIds.user = Math.max(0, ...store.users.map((u) => u.id)) + 1
  store.nextIds.plan = Math.max(0, ...store.plans.map((p) => p.id)) + 1
  store.nextIds.log = store.logs.length + 1
}

init()

module.exports = { store, now }
