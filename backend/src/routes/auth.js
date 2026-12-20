const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/authController');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 20 })
      .withMessage('账号长度需为 3-20 位')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('账号只能包含字母、数字和下划线'),
    body('password')
      .isLength({ min: 6, max: 20 })
      .withMessage('密码长度需为 6-20 位'),
    body('nickname')
      .trim()
      .isLength({ min: 2, max: 16 })
      .withMessage('昵称长度需为 2-16 位'),
  ],
  validate,
  asyncHandler(controller.register)
);

router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('请输入账号'),
    body('password').notEmpty().withMessage('请输入密码'),
  ],
  validate,
  asyncHandler(controller.login)
);

router.get('/profile', authRequired, asyncHandler(controller.profile));

router.put(
  '/profile',
  authRequired,
  [
    body('nickname')
      .trim()
      .isLength({ min: 2, max: 16 })
      .withMessage('昵称长度需为 2-16 位'),
    body('bio').optional({ values: 'falsy' }).isLength({ max: 200 }).withMessage('简介最多 200 字'),
  ],
  validate,
  asyncHandler(controller.updateProfile)
);

router.put(
  '/password',
  authRequired,
  [
    body('oldPassword').notEmpty().withMessage('请输入原密码'),
    body('newPassword')
      .isLength({ min: 6, max: 20 })
      .withMessage('新密码长度需为 6-20 位'),
  ],
  validate,
  asyncHandler(controller.changePassword)
);

module.exports = router;
