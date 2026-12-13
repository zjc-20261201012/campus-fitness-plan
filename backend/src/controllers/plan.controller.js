const planService = require("../services/plan.service");

// 获取全部计划
const getAllPlan = async (req, res) => {
  try {
    const userId = req.user?.id || null;
    const list = await planService.getAllPlan(userId);
    return res.ok(list, "查询成功");
  } catch (err) {
    return res.fail("查询失败：" + err.message);
  }
};

// 获取单个计划
const getPlanById = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user?.id || null;
    const plan = await planService.getPlanById(id, userId);

    if (!plan) {
      return res.fail("该训练计划不存在！");
    }

    return res.ok(plan, "查询成功");
  } catch (err) {
    return res.fail("查询失败：" + err.message);
  }
};

// 创建计划
const createPlan = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        code: 401,
        msg: "请先登录"
      });
    }

    const planData = {
      ...req.body,
      user_id: req.user.id
    };

    const plan = await planService.createPlan(planData);
    return res.ok(plan, "发布成功");
  } catch (err) {
    return res.fail("发布失败：" + err.message);
  }
};

// 修改计划
const updatePlan = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        code: 401,
        msg: "请先登录"
      });
    }

    const id = req.params.id;
    const plan = await planService.updatePlan(id, req.user.id, req.body);
    return res.ok(plan, "修改成功");
  } catch (err) {
    return res.fail("修改失败：" + err.message);
  }
};

// 删除计划
const deletePlan = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        code: 401,
        msg: "请先登录"
      });
    }

    const id = req.params.id;
    await planService.deletePlan(id, req.user.id);
    return res.ok(null, "删除成功");
  } catch (err) {
    return res.fail("删除失败：" + err.message);
  }
};

// 点赞
const likePlan = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        code: 401,
        msg: "请先登录"
      });
    }

    const planId = req.params.id;
    const userId = req.user.id;

    const result = await planService.likePlan(planId, userId);
    return res.ok(result, "点赞成功");
  } catch (err) {
    return res.fail("点赞失败：" + err.message);
  }
};

// 收藏
const collectPlan = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        code: 401,
        msg: "请先登录"
      });
    }

    const planId = req.params.id;
    const userId = req.user.id;

    const result = await planService.collectPlan(planId, userId);
    return res.ok(result, "收藏成功");
  } catch (err) {
    return res.fail("收藏失败：" + err.message);
  }
};

module.exports = {
  getAllPlan,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  likePlan,
  collectPlan
};