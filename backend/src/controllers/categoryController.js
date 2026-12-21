const categoryService = require('../services/categoryService')
const { success } = require('../middlewares/response')

// 分类列表（公开）。分类的增删改属于后台维护，不在本次范围
function list(req, res) {
  return success(res, categoryService.list({ all: req.query.all === '1' }))
}

module.exports = { list }
