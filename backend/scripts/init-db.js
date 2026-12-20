/* eslint-disable no-console */
/**
 * 数据库一键初始化：建库、建表、写入演示数据
 * 用法：npm run db:init
 * 读取 server/.env 中的连接配置，执行 sql/init.sql
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const SQL_FILE = path.resolve(__dirname, '../../sql/init.sql');

async function main() {
  if (!fs.existsSync(SQL_FILE)) {
    console.error(`[db:init] 找不到 SQL 文件：${SQL_FILE}`);
    process.exit(1);
  }

  const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
  };

  console.log(`[db:init] 连接 MySQL ${config.host}:${config.port} ...`);
  let conn;
  try {
    conn = await mysql.createConnection(config);
  } catch (err) {
    console.error('[db:init] 连接失败：', err.message);
    console.error('请确认 MySQL 已启动，并检查 server/.env 中的 DB_USER / DB_PASSWORD');
    process.exit(1);
  }

  try {
    const sql = fs.readFileSync(SQL_FILE, 'utf8');
    await conn.query(sql);
    console.log('[db:init] 数据库 campus_fit 初始化完成');
    console.log('  管理员：admin / 123456');
    console.log('  普通用户：linxiaoyu / 123456、chenhao / 123456');
  } catch (err) {
    console.error('[db:init] 执行 SQL 失败：', err.message);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

main();
