const userService = require('../services/userService')
const { success } = require('../middlewares/response')

function register(req, res) {
  const data = userService.register(req.body)
  return success(res, data, '注册成功', 201)
}

function login(req, res) {
  const data = userService.login(req.body)
  return success(res, data, '登录成功')
}

function profile(req, res) {
  return success(res, userService.profile(req.user.id))
}

module.exports = { register, login, profile }
