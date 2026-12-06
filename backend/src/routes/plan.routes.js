const express = require("express");
const router = express.Router();
const planController = require("../controllers/plan.controller");
const authMiddleware = require("../middlewares/auth");

// 获取所有计划（可以不用登录也能浏览）
router.get("/", planController.getAllPlan);
// 获取单条详情
router.get("/:id", planController.getPlanById);

// 下面都需要登录鉴权！
router.use(authMiddleware);

router.post("/", planController.createPlan);
router.put("/:id", planController.updatePlan);
router.delete("/:id", planController.deletePlan);
router.post("/:id/like", planController.likePlan);
router.post("/:id/collect", planController.collectPlan);

module.exports = router;