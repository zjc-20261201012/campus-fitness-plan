const express = require('express')
const planController = require('../controllers/planController')
const { authRequired, optionalAuth } = require('../middlewares/auth')

const router = express.Router()

// 列表与详情公开，携带 token 时可按作者/管理员查看未发布计划
router.get('/', optionalAuth, planController.listPlans)
router.get('/:id', optionalAuth, planController.getPlan)

router.post('/', authRequired, planController.createPlan)
router.put('/:id', authRequired, planController.updatePlan)
router.delete('/:id', authRequired, planController.removePlan)
// 作者状态流转：提交审核 / 下架 / 重新提交
router.patch('/:id/status', authRequired, planController.changeStatus)

module.exports = router
