const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// 根据用户名查询
async function findByUsername(username) {
  const [rows] = await pool.query('SELECT * FROM user WHERE username = ?', [username]);
  return rows[0];
}

// 根据id查询，不返回密码
async function findById(id) {
  const [rows] = await pool.query('SELECT id,username,nickname,role FROM user WHERE id = ?', [id]);
  return rows[0];
}

// 创建用户
async function createUser(userInfo) {
  const salt = await bcrypt.genSalt(10);
  const hashPwd = await bcrypt.hash(userInfo.password, salt);
  const sql = `INSERT INTO user(username, nickname, password, email, role) VALUES (?,?,?,?,?)`;
  await pool.query(sql, [userInfo.username, userInfo.nickname, hashPwd, userInfo.email, 0]);
}

// 密码比对
async function comparePwd(rawPwd, hashPwd) {
  return bcrypt.compare(rawPwd, hashPwd);
}

module.exports = {
  findByUsername,
  findById,
  createUser,
  comparePwd
};