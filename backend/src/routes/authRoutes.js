const express = require('express')
const router = express.Router()
const authController = require('../controllers/authController')
const { authRequired } = require('../middlewares/auth')

router.post('/register', authController.register)
router.post('/login', authController.login)
router.get('/profile', authRequired, authController.profile)

module.exports = router
