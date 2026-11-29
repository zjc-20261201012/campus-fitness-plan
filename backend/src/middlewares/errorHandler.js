module.exports = (err, req, res, next) => {
  console.error(err);
  res.json({
    code: 500,
    message: "服务器异常",
    data: null
  });
};