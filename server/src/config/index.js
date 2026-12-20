const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campus_fit',
    connectionLimit: 10,
    charset: 'utf8mb4',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'campus-fit-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  uploadDir: path.resolve(__dirname, '../../uploads'),
  maxUploadSize: 2 * 1024 * 1024, // 2MB
};

module.exports = config;
