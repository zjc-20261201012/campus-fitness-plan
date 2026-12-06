const userService = require('../services/userService')
const { ok, fail } = require('../middlewares/response')

exports.register = (req, res) => {
  try {
    const user = userService.register(req.body)
    ok(res, user, '注册成功')
  } catch (err) {
    fail(res, err.message, err.status || 400, err.status || 400)
  }
}

exports.login = (req, res) => {
  try {
    const data = userService.login(req.body)
    ok(res, data, '登录成功')
  } catch (err) {
    fail(res, err.message, err.status || 400, err.status || 400)
  }
}

exports.profile = (req, res) => {
  const user = userService.profile(req.user.id)
  if (!user) return fail(res, '用户不存在', 404, 404)
  ok(res, user)
}
