// 内存数据存储（演示用）。接 MySQL 后替换为 DAO 层读写，保持 service 接口不变。
const bcrypt = require('bcryptjs')
const seed = require('../data/seed')

const store = {
  users: [],
  plans: [],
  categories: [],
  nextUserId: 1,
  nextPlanId: 1,
}

function init() {
  store.categories = seed.categories.map((c) => ({ ...c }))
  store.users = seed.users.map((u) => ({ ...u }))
  store.plans = seed.plans.map((p) => ({ ...p }))
  store.nextUserId = Math.max(...store.users.map((u) => u.id), 0) + 1
  store.nextPlanId = Math.max(...store.plans.map((p) => p.id), 0) + 1

  // 为演示账号生成 123456 的哈希，避免种子里写死无效哈希
  const hash = bcrypt.hashSync('123456', 10)
  store.users.forEach((u) => {
    u.passwordHash = hash
  })
}

init()

module.exports = store
