const categoryService = require('../services/categoryService')
const { ok } = require('../middlewares/response')

exports.list = (req, res) => {
  ok(res, categoryService.list())
}
