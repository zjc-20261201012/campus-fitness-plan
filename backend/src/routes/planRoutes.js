const express = require('express')
const router = express.Router()
const planController = require('../controllers/planController')
const { authRequired } = require('../middlewares/auth')

// 公开：计划列表与详情
router.get('/', planController.list)
router.get('/mine', authRequired, planController.mine)
router.get('/:id', planController.detail)

// 需登录：增删改与状态流转
router.post('/', authRequired, planController.create)
router.put('/:id', authRequired, planController.update)
router.delete('/:id', authRequired, planController.remove)
router.patch('/:id/status', authRequired, planController.changeStatus)

module.exports = router
