const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * 参数校验中间件：汇总 express-validator 的结果，统一返回 400
 */
module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const first = errors.array()[0];
  const detail = errors
    .array()
    .map((item) => item.msg)
    .join('；');
  next(new AppError(detail || first.msg, 400));
};
