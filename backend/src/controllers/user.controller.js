const userService = require("../services/user.service");
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/index");

// 注册
const register = async (req, res) => {
  try {
    const { username, password, nickname, email } = req.body;
    if (!username || !password) {
      return res.fail("用户名和密码不能为空！");
    }
    const existUser = await userService.findByUsername(username);
    if (existUser) {
      return res.fail("该用户名已经注册！");
    }
    const userInfo = {
      username,
      password,
      nickname: nickname || "",
      email: email || "",
      role: "student"
    };
    await userService.createUser(userInfo);
    return res.ok(null, "注册成功！");
  } catch (err) {
    return res.fail("注册失败：" + err.message);
  }
};

// 登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.fail("用户名和密码不能为空！");
    }
    const user = await userService.findByUsername(username);
    if (!user) {
      return res.fail("用户名不存在！");
    }
    const passOk = await userService.comparePwd(password, user.password);
    if (!passOk) {
      return res.fail("密码错误！");
    }
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role
    };
    const token = jwt.sign(payload, jwtSecret, { expiresIn: "24h" });
    return res.ok({ token }, "登录成功");
  } catch (err) {
    return res.fail("登录失败：" + err.message);
  }
};

module.exports = {
  register,
  login
};