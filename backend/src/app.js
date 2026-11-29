const express = require('express');
const cors = require('cors');
const responseMiddleware = require('./middlewares/response');
const errorHandler = require('./middlewares/errorHandler');
const authRouter = require('./routes/auth.routes');
const { port } = require('./config/index');

const app = express();

app.use(cors());
app.use(express.json());
app.use(responseMiddleware);

app.use('/api/auth', authRouter);

// 404
app.use((req, res) => {
  res.fail('接口不存在', 404);
});
app.use(errorHandler);

app.listen(port, () => {
  console.log(`服务启动成功，地址：http://127.0.0.1:${port}`);
});