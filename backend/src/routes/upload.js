const express = require('express')
const upload = require('../middlewares/upload')
const { authRequired } = require('../middlewares/auth')
const uploadController = require('../controllers/uploadController')

const router = express.Router()

// 计划封面/内容图上传，字段名 file
router.post('/image', authRequired, upload.single('file'), uploadController.uploadImage)

module.exports = router
