/**
 * 包装 async 控制器，自动把 Promise 异常交给 Express 错误中间件
 */
module.exports = function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
