const express = require('express');
const { body, param } = require('express-validator');
const controller = require('../controllers/categoryController');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const { authRequired, roleRequired, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, asyncHandler(controller.listCategories));

const categoryRules = [
  body('name').trim().isLength({ min: 2, max: 16 }).withMessage('分类名称需为 2-16 个字'),
  body('description').optional({ values: 'falsy' }).isLength({ max: 200 }).withMessage('分类说明最多 200 字'),
  body('sort').optional().isInt({ min: 0, max: 999 }).withMessage('排序值需为 0-999 的整数'),
];

router.post(
  '/',
  authRequired,
  roleRequired('admin'),
  categoryRules,
  validate,
  asyncHandler(controller.createCategory)
);

router.put(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }).withMessage('分类 ID 不合法'), ...categoryRules],
  validate,
  asyncHandler(controller.updateCategory)
);

router.delete(
  '/:id',
  authRequired,
  roleRequired('admin'),
  [param('id').isInt({ min: 1 }).withMessage('分类 ID 不合法')],
  validate,
  asyncHandler(controller.removeCategory)
);

module.exports = router;
