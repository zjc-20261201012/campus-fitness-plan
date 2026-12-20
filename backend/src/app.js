const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const config = require('./config');
const { query } = require('./db/pool');
const { errorHandler, notFound } = require('./middleware/error');

const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const planRoutes = require('./routes/plans');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/upload');

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.corsOrigin.includes(origin)) return callback(null, true);
      return callback(null, true); // 开发环境放开，生产可改为 callback(new Error('CORS 不允许'))
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 静态资源：上传的图片
app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d' }));

// 健康检查（数据库异常时也能访问，方便排查）
app.get('/api/health', async (req, res) => {
  let db = 'ok';
  try {
    await query('SELECT 1');
  } catch (err) {
    db = 'error';
  }
  res.json({ code: 0, message: 'ok', data: { status: 'up', db, time: new Date().toISOString() } });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// 生产模式：若已执行 npm run build，则由后端直接托管前端页面（单端口部署）
const webDist = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get(/^\/(?!api|uploads).*/, (req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

app.use('/api', notFound);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
