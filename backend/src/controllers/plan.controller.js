const planService = require("../services/plan.service");

// 发布计划
const createPlan = async (req, res) => {
  try {
    const { title, content, coverImage } = req.body;
    const userId = req.user.id;
    if(!title || !content){
      return res.fail("标题和内容不能为空！");
    }
    const newId = await planService.createPlan(title, content, coverImage || "", userId);
    return res.ok({id:newId}, "训练计划发布成功！");
  } catch (err) {
    return res.fail("发布失败："+err.message);
  }
};

// 获取全部计划
const getAllPlan = async (req, res) => {
  try {
    const list = await planService.getAllPlan();
    return res.ok(list, "查询成功");
  } catch (err) {
    return res.fail("查询失败："+err.message);
  }
};

// 获取单个计划
const getPlanById = async (req, res) => {
  try {
    const id = req.params.id;
    const plan = await planService.getPlanById(id);
    if(!plan){
      return res.fail("该训练计划不存在！");
    }
    return res.ok(plan, "查询成功");
  } catch (err) {
    return res.fail("查询失败："+err.message);
  }
};

// 修改计划
const updatePlan = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, content, coverImage } = req.body;
    const userId = req.user.id;
    if(!title || !content){
      return res.fail("标题和内容不能为空！");
    }
    const rows = await planService.updatePlan(id, title, content, coverImage || "", userId);
    if(rows === 0){
      return res.fail("修改失败！不存在或者不是你发布的计划！");
    }
    return res.ok(null, "修改成功！");
  } catch (err) {
    return res.fail("修改失败："+err.message);
  }
};

// 删除计划
const deletePlan = async (req, res) => {
  try {
    const id = req.params.id;
    const userId = req.user.id;
    const rows = await planService.deletePlan(id, userId);
    if(rows ===0){
      return res.fail("删除失败！不存在或者不是你发布的计划！");
    }
    return res.ok(null,"删除成功！");
  } catch (err) {
    return res.fail("删除失败："+err.message);
  }
};

// 点赞切换
const likePlan = async (req, res) => {
  try {
    const planId = req.params.id;
    const userId = req.user.id;
    const result = await planService.toggleLike(planId, userId);
    if(result){
      return res.ok(null,"点赞成功！");
    }else{
      return res.ok(null,"已取消点赞！");
    }
  } catch (err) {
    return res.fail("点赞操作失败："+err.message);
  }
};

// 收藏切换
const collectPlan = async (req, res) => {
  try {
    const planId = req.params.id;
    const userId = req.user.id;
    const result = await planService.toggleCollect(planId, userId);
    if(result){
      return res.ok(null,"收藏成功！");
    }else{
      return res.ok(null,"取消收藏！");
    }
  } catch (err) {
    return res.fail("收藏操作失败："+err.message);
  }
};

module.exports = {
  createPlan,
  getAllPlan,
  getPlanById,
  updatePlan,
  deletePlan,
  likePlan,
  collectPlan
}