const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/index');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log("收到header：", authHeader);
  if (!authHeader) {
    return res.fail('缺少token', 401);
  }
  const token = authHeader.split(' ')[1];
  console.log("提取的token：", token);
  if (!token) {
    return res.fail('token格式错误', 401);
  }
  try {
    const user = jwt.verify(token, jwtSecret);
    console.log("解析成功：", user);
    req.user = user;
    next();
  } catch (err) {
    console.error("jwt解析报错：", err.message);
    return res.fail('token无效或已过期', 401);
  }
};