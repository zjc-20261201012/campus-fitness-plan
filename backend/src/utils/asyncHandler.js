/**
 * 异步处理器包装：统一把 Promise 异常交给 Express 全局异常中间件
 */
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
