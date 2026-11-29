module.exports = (req, res, next) => {
  res.ok = (data, msg = 'success') => {
    res.json({ code: 0, message: msg, data });
  };
  res.fail = (msg = 'error', code = 500) => {
    res.json({ code, message: msg, data: null });
  };
  next();
};