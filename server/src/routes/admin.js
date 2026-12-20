const express = require('express');
const { param, query } = require('express-validator');
const controller = require('../controllers/adminController');
const statsController = require('../controllers/statsController');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const { authRequired, roleRequired } = require('../middleware/auth');

const router = express.Router();

// 整个后台路由都要求管理员身份（后端第二层校验）
router.use(authRequired, roleRequired('admin'));

router.get(
  '/users',
  [
    query('page').optional().isInt({ min: 1 }),
    query('pageSize').optional().isInt({ min: 1, max: 50 }),
    query('role').optional({ values: 'falsy' }).isIn(['user', 'admin']).withMessage('角色参数不合法'),
    query('status').optional({ values: 'falsy' }).isIn(['0', '1']).withMessage('状态参数不合法'),
  ],
  validate,
  asyncHandler(controller.listUsers)
);

router.patch(
  '/users/:id/status',
  [param('id').isInt({ min: 1 }).withMessage('用户 ID 不合法')],
  validate,
  asyncHandler(controller.toggleUserStatus)
);

router.get('/stats/overview', asyncHandler(statsController.overview));
router.get('/stats/charts', asyncHandler(statsController.charts));

module.exports = router;
