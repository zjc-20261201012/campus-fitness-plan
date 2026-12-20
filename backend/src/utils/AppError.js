/**
 * 业务异常类：controller / service 中主动抛出，由全局错误中间件统一转换为 JSON
 */
class AppError extends Error {
  constructor(message, status = 400, code = status) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.expected = true; // 标记为可预期异常，日志中不打印堆栈
  }
}

module.exports = AppError;
