const express = require('express')
const cors = require('cors')
const config = require('./config/env')
const { fail } = require('./middlewares/response')

const authRoutes = require('./routes/authRoutes')
const planRoutes = require('./routes/planRoutes')
const categoryRoutes = require('./routes/categoryRoutes')

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { uptime: process.uptime() } })
})

// 业务路由
app.use('/api/auth', authRoutes)
app.use('/api/plans', planRoutes)
app.use('/api/categories', categoryRoutes)

// 404
app.use((req, res) => fail(res, '接口不存在', 404, 404))

// 全局异常中间件
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  fail(res, err.message || '服务器内部错误', 500, 500)
})

app.listen(config.port, () => {
  console.log(`后端服务已启动: http://localhost:${config.port}`)
})

module.exports = app
