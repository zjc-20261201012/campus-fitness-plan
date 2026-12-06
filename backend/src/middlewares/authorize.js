module.exports = (...roles) => {
  return (req, res, next) => {
    // 前面auth.js已经保证req.user存在，这里再做一层保护
    if (!req.user) {
      return res.fail("请先登录", 401);
    }
    if (!roles.includes(req.user.role)) {
      return res.fail("权限不足，禁止访问", 403);
    }
    next();
  };
};