// 统一返回格式：{ code, message, data }
// 成功 code = 0；业务错误 code = 1；未登录 401；无权限 403
function ok(res, data = null, message = 'success') {
  res.json({ code: 0, message, data })
}

function fail(res, message = '请求失败', code = 1, httpStatus = 200) {
  res.status(httpStatus).json({ code, message, data: null })
}

module.exports = { ok, fail }
