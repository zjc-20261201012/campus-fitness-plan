const AppError = require('../utils/AppError');

/**
 * 全局错误处理：所有异常统一输出 { code, message }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // 1. 业务异常
  if (err instanceof AppError) {
    return res.status(err.status).json({ code: err.code, message: err.message });
  }

  // 2. multer 上传异常
  if (err.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? '图片大小不能超过 2MB' : `文件上传失败：${err.message}`;
    return res.status(400).json({ code: 400, message });
  }

  // 3. JWT 异常（一般由 auth 中间件提前拦截，这里兜底）
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ code: 401, message: '登录凭证无效或已过期，请重新登录' });
  }

  // 4. 请求体不是合法 JSON
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ code: 400, message: '请求参数格式错误' });
  }

  // 5. 数据库异常
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ code: 400, message: '数据已存在，请勿重复提交' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ code: 400, message: '关联数据不存在，请刷新后重试' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({ code: 400, message: '该数据仍被其他业务引用，无法删除' });
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    console.error('[db]', err.message);
    return res.status(500).json({ code: 500, message: '数据库连接失败，请检查服务是否启动' });
  }

  // 6. 未预期异常：打印完整堆栈，对外只给通用提示
  console.error('[unhandled-error]', err);
  const message =
    process.env.NODE_ENV === 'production' ? '服务器开小差了，请稍后再试' : err.message;
  return res.status(500).json({ code: 500, message });
}

/**
 * 404 处理
 */
function notFound(req, res) {
  res.status(404).json({ code: 404, message: `接口不存在：${req.method} ${req.originalUrl}` });
}

module.exports = { errorHandler, notFound };
