const app = require('./app');
const config = require('./config');
const { testConnection, pool } = require('./db/pool');

async function bootstrap() {
  try {
    await testConnection();
    console.log(`[db] 已连接 MySQL：${config.db.host}:${config.db.port}/${config.db.database}`);
  } catch (err) {
    console.error('\n[db] 数据库连接失败：', err.message);
    console.error('请检查：1) MySQL 服务是否启动 2) server/.env 中的账号密码 3) 是否已执行 npm run db:init\n');
  }

  const server = app.listen(config.port, () => {
    console.log(`[api] 服务已启动：http://localhost:${config.port}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[api] 端口 ${config.port} 已被占用，请修改 server/.env 中的 PORT`);
      process.exit(1);
    }
    throw err;
  });

  const shutdown = async () => {
    console.log('\n[api] 正在关闭服务...');
    server.close();
    await pool.end();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
