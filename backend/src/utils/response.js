/**
 * 统一成功响应格式：{ code: 0, message, data }
 */
function success(res, data = null, message = 'ok', status = 200) {
  return res.status(status).json({ code: 0, message, data });
}

/**
 * 分页响应：{ list, total, page, pageSize }
 */
function pageResult(list, total, page, pageSize) {
  return {
    list,
    total: Number(total),
    page: Number(page),
    pageSize: Number(pageSize),
  };
}

module.exports = { success, pageResult };
