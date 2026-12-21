/**
 * 统一返回格式：{ code, message, data }
 * 成功 code = 0；失败由全局异常中间件输出非 0 的 code 与对应 HTTP 状态码。
 */
function success(res, data = null, message = 'ok', status = 200) {
  return res.status(status).json({ code: 0, message, data })
}

module.exports = { success }
