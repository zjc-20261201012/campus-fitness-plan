const path = require('path')

// 环境配置（演示用内存存储，接 MySQL 后在此补充数据库配置）
module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'campus-fit-secret-please-change',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // 上传目录：backend/uploads，通过 /uploads 静态访问
  uploadDir: path.join(__dirname, '..', '..', 'uploads'),
  maxUploadSize: 2 * 1024 * 1024, // 2MB
}
