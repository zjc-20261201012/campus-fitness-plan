const mysql = require('mysql2/promise');
const config = require('../config');

// 全局连接池：整个应用共用一个池，避免每次请求新建连接
const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  queueLimit: 0,
  timezone: '+08:00',
  dateStrings: true,
});

/**
 * 简单查询封装，统一打印慢 SQL 与错误
 * @param {string} sql
 * @param {Array} params
 */
async function query(sql, params = []) {
  const start = Date.now();
  try {
    const [rows] = await pool.execute(sql, params);
    const cost = Date.now() - start;
    if (cost > 500) {
      console.warn(`[slow-sql] ${cost}ms ${sql}`);
    }
    return rows;
  } catch (err) {
    console.error('[sql-error]', sql, params, err.message);
    throw err;
  }
}

async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.query('SELECT 1');
  } finally {
    conn.release();
  }
}

module.exports = { pool, query, testConnection };
