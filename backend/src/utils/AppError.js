/**
 * 业务异常：带 HTTP 状态码，交由全局异常中间件统一输出
 */
class AppError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.name = 'AppError'
    this.status = status
  }
}

module.exports = AppError
