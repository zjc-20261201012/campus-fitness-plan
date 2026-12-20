const express = require('express');
const { body, param, query } = require('express-validator');
const controller = require('../controllers/planController');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const { authRequired, roleRequired, optionalAuth } = require('../middleware/auth');

const router = express.Router();

const planRules = [
  body('title').trim().isLength({ min: 4, max: 40 }).withMessage('计划标题需为 4-40 个字'),
  body('categoryId').isInt({ min: 1 }).withMessage('请选择训练分类'),
  body('level')
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('难度取值不合法'),
  body('duration')
    .isInt({ min: 0, max: 600 })
    .withMessage('单次时长需为 0-600 分钟的整数'),
  body('frequency').optional({ values: 'falsy' }).isLength({ max: 32 }).withMessage('建议频率最多 32 字'),
  body('target').optional({ values: 'falsy' }).isLength({ max: 64 }).withMessage('训练部位最多 64 字'),
  body('content').trim().isLength({ min: 10, max: 5000 }).withMessage('训练内容需为 10-5000 字'),
  body('tags').optional({ values: 'falsy' }).isLength({ max: 120 }).withMessage('标签最多 120 字'),
  body('cover').optional({ values: 'falsy' }).isLength({ max: 255 }),
];

// 注意：/export 必须放在 /:id 之前
router.get('/export', authRequired, asyncHandler(controller.exportPlans));

router.get(
  '/',
  optionalAuth,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码不合法'),
    query('pageSize').optional().isInt({ min: 1, max: 50 }).withMessage('每页条数需为 1-50'),
  ],
  validate,
  asyncHandler(controller.listPlans)
);

router.get(
  '/:id',
  optionalAuth,
  [param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法')],
  validate,
  asyncHandler(controller.getPlan)
);

router.post('/', authRequired, planRules, validate, asyncHandler(controller.createPlan));

router.put(
  '/:id',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法'), ...planRules],
  validate,
  asyncHandler(controller.updatePlan)
);

router.delete(
  '/:id',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法')],
  validate,
  asyncHandler(controller.removePlan)
);

router.patch(
  '/:id/status',
  authRequired,
  [
    param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法'),
    body('action').isIn(['submit', 'offline', 'republish']).withMessage('状态操作不合法'),
  ],
  validate,
  asyncHandler(controller.changeStatus)
);

router.patch(
  '/:id/audit',
  authRequired,
  roleRequired('admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法'),
    body('status').isIn(['published', 'rejected']).withMessage('审核结果不合法'),
    body('reason').optional({ values: 'falsy' }).isLength({ max: 200 }).withMessage('驳回原因最多 200 字'),
  ],
  validate,
  asyncHandler(controller.auditPlan)
);

router.post(
  '/:id/like',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法')],
  validate,
  asyncHandler(controller.toggleLike)
);

router.post(
  '/:id/collect',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('计划 ID 不合法')],
  validate,
  asyncHandler(controller.toggleCollect)
);

module.exports = router;
