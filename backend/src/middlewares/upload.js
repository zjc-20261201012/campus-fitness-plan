const multer = require('multer')
const path = require('path')
const fs = require('fs')
const crypto = require('crypto')
const config = require('../config/env')
const AppError = require('../utils/AppError')

// 确保上传目录存在
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true })
}

const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    // 随机文件名 + 白名单后缀，避免中文名与路径穿越
    const ext = ALLOWED[file.mimetype] || path.extname(file.originalname)
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: config.maxUploadSize },
  fileFilter: (req, file, cb) => {
    // 部分客户端不带正确 MIME，按扩展名兜底，两者都不合法才拒绝
    const ext = (path.extname(file.originalname) || '').toLowerCase()
    const extOk = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)
    if (!ALLOWED[file.mimetype] && !extOk) {
      return cb(new AppError('仅支持 JPG / PNG / WEBP / GIF 格式的图片', 400))
    }
    cb(null, true)
  },
})

module.exports = upload
