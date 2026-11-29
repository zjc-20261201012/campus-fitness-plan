const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/index');
const userService = require('../services/user.service');

// 注册
async function register(req, res) {
  const { username, password, email, nickname } = req.body;
  if (!username || username.length < 3) {
    return res.fail('用户名至少3位');
  }
  if (!password || password.length < 6) {
    return res.fail('密码至少6位');
  }
  const exist = await userService.findByUsername(username);
  if (exist) {
    return res.fail('用户名已存在');
  }
  await userService.createUser({ username, password, email, nickname });
  res.ok(null, '注册成功');
}

// 登录
async function login(req, res) {
  const { username, password } = req.body;
  const user = await userService.findByUsername(username);
  if (!user) return res.fail('账号不存在');
  const ok = await userService.comparePwd(password, user.password);
  if (!ok) return res.fail('密码错误');
  const token = jwt.sign({
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    role: user.role
  }, jwtSecret, { expiresIn: '24h' });
  res.ok({ token, user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role } }, '登录成功');
}

// 获取当前登录用户信息
async function getMe(req, res) {
  try {
    const info = await userService.findById(req.user.id);
    if (!info) {
      return res.fail("用户不存在");
    }
    res.ok(info, "获取当前用户信息成功");
  } catch (err) {
    res.fail("获取用户信息失败");
  }
}

module.exports = { register, login, getMe };