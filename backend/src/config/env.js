// 环境配置（后续可迁移到 .env）
module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'campus-fitness-dev-secret',
  jwtExpiresIn: '7d',
  // 演示用内存存储开关：true 时重启后数据重置；接 MySQL 后改为数据库读写
  useMemoryStore: true,
}
