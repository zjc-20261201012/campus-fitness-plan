const { success } = require('../utils/response');
const AppError = require('../utils/AppError');

/**
 * 图片上传：返回可直接用于 <img src> 的相对地址
 */
async function uploadImage(req, res) {
  if (!req.file) throw new AppError('请选择要上传的图片', 400);
  return success(res, { url: `/uploads/${req.file.filename}` }, '上传成功', 201);
}

module.exports = { uploadImage };
