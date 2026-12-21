const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const config = require('./config/env')
const AppError = require('./utils/AppError')

const authRoutes = require('./routes/auth')
const planRoutes = require('./routes/plans')
const categoryRoutes = require('./routes/categories')
const uploadRoutes = require('./routes/upload')

const app = express()

app.use(cors())
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))

// 上传的图片静态访问：http://localhost:3000/uploads/xxx.jpg
app.use('/uploads', express.static(config.uploadDir))

app.get('/api/health', (req, res) => res.json({ code: 0, message: 'ok', data: { time: new Date().toISOString() } }))

app.use('/api/auth', authRoutes)
app.use('/api/plans', planRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/upload', uploadRoutes)

// 404
app.use((req, res) => {
  res.status(404).json({ code: 404, message: `接口不存在：${req.method} ${req.originalUrl}`, data: null })
})

// 全局异常处理：统一 { code, message, data } 格式
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? '图片大小不能超过 2MB' : `上传失败：${err.message}`
    return res.status(400).json({ code: 400, message, data: null })
  }

  const status = err.status || 500
  if (status >= 500) console.error('[server error]', err)

  return res.status(status).json({
    code: status,
    message: err.message || '服务器内部错误',
    data: null,
  })
})

app.listen(config.port, () => {
  console.log(`CampusFit API 已启动: http://localhost:${config.port}`)
  console.log(`上传目录: ${path.relative(process.cwd(), config.uploadDir)}`)
})
