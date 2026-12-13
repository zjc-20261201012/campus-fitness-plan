const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/index');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 没有 token：不拦截，继续执行
  if (!authHeader) {
    return next();
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.fail('token格式错误', 401);
  }

  try {
    const user = jwt.verify(token, jwtSecret);
    req.user = user;
    next();
  } catch (err) {
    console.error('jwt解析报错：', err.message);
    return res.fail('token无效或已过期', 401);
  }
};