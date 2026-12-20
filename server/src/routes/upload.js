const express = require('express');
const controller = require('../controllers/uploadController');
const upload = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.post('/', authRequired, upload.single('file'), asyncHandler(controller.uploadImage));

module.exports = router;
