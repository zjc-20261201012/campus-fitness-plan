const db = require("../config/db");


// 新增训练计划
async function createPlan(title, content, coverImage, userId) {
  const sql = `INSERT INTO fitness_plan(title,content,cover_image,user_id) VALUES (?,?,?,?)`;
  const [res] = await db.query(sql, [title, content, coverImage, userId]);
  return res.insertId;
}

// 获取全部计划，附带点赞数、收藏数和当前用户状态
const getAllPlan = async (userId) => {
  const [plans] = await db.query(`
  SELECT
    p.*,
    u.nickname AS publisher_name,
    u.username AS publisher_username
  FROM fitness_plan p
  LEFT JOIN user u ON p.user_id = u.id
  ORDER BY p.create_time DESC
`);

  for (const plan of plans) {
    const [likeRows] = await db.query(
      "SELECT COUNT(*) AS num FROM plan_like WHERE plan_id = ?",
      [plan.id]
    );
    plan.likeNum = likeRows[0].num;

    const [collectRows] = await db.query(
      "SELECT COUNT(*) AS num FROM plan_collect WHERE plan_id = ?",
      [plan.id]
    );
    plan.collectNum = collectRows[0].num;

    if (userId) {
      const [likeRecord] = await db.query(
        "SELECT id FROM plan_like WHERE plan_id = ? AND user_id = ?",
        [plan.id, userId]
      );
      plan.isLike = likeRecord.length > 0;

      const [collectRecord] = await db.query(
        "SELECT id FROM plan_collect WHERE plan_id = ? AND user_id = ?",
        [plan.id, userId]
      );
      plan.isCollect = collectRecord.length > 0;
    } else {
      plan.isLike = false;
      plan.isCollect = false;
    }
  }

  return plans;
};

// 获取单个计划，附带点赞数、收藏数和当前用户状态
const getPlanById = async (id, userId) => {
 const [plans] = await db.query(`
  SELECT
    p.*,
    u.nickname AS publisher_name,
    u.username AS publisher_username
  FROM fitness_plan p
  LEFT JOIN user u ON p.user_id = u.id
  WHERE p.id = ?
`, [id]);

  if (plans.length === 0) return null;

  const plan = plans[0];

  const [likeRows] = await db.query(
    "SELECT COUNT(*) AS num FROM plan_like WHERE plan_id = ?",
    [id]
  );
  plan.likeNum = likeRows[0].num;

  const [collectRows] = await db.query(
    "SELECT COUNT(*) AS num FROM plan_collect WHERE plan_id = ?",
    [id]
  );
  plan.collectNum = collectRows[0].num;

  if (userId) {
    const [likeRecord] = await db.query(
      "SELECT id FROM plan_like WHERE plan_id = ? AND user_id = ?",
      [id, userId]
    );
    plan.isLike = likeRecord.length > 0;

    const [collectRecord] = await db.query(
      "SELECT id FROM plan_collect WHERE plan_id = ? AND user_id = ?",
      [id, userId]
    );
    plan.isCollect = collectRecord.length > 0;
  } else {
    plan.isLike = false;
    plan.isCollect = false;
  }

  return plan;
};

// 修改计划，校验是谁发布的
async function updatePlan(id, title, content, coverImage, userId) {
  const sql = `UPDATE fitness_plan SET title=?,content=?,cover_image=? WHERE id=? AND user_id=?`;
  const [res] = await db.query(sql, [title, content, coverImage, id, userId]);
  return res.affectedRows;
}

// 删除自己的计划
async function deletePlan(id, userId) {
  const sql = `DELETE FROM fitness_plan WHERE id=? AND user_id=?`;
  const [res] = await db.query(sql, [id, userId]);
  return res.affectedRows;
}

// 点赞：已点赞则取消，未点赞则添加
async function likePlan(planId, userId) {
  const checkSql = "SELECT * FROM plan_like WHERE plan_id = ? AND user_id = ?";
  const [exist] = await db.query(checkSql, [planId, userId]);

  if (exist.length > 0) {
    const delSql = "DELETE FROM plan_like WHERE plan_id = ? AND user_id = ?";
    await db.query(delSql, [planId, userId]);
    return { liked: false, message: "已取消点赞" };
  }

  const insertSql = "INSERT INTO plan_like (plan_id, user_id) VALUES (?, ?)";
  await db.query(insertSql, [planId, userId]);
  return { liked: true, message: "点赞成功" };
}

// 收藏：已收藏则取消，未收藏则添加
async function collectPlan(planId, userId) {
  const checkSql = "SELECT * FROM plan_collect WHERE plan_id = ? AND user_id = ?";
  const [exist] = await db.query(checkSql, [planId, userId]);

  if (exist.length > 0) {
    const delSql = "DELETE FROM plan_collect WHERE plan_id = ? AND user_id = ?";
    await db.query(delSql, [planId, userId]);
    return { collected: false, message: "已取消收藏" };
  }

  const insertSql = "INSERT INTO plan_collect (plan_id, user_id) VALUES (?, ?)";
  await db.query(insertSql, [planId, userId]);
  return { collected: true, message: "收藏成功" };
}

module.exports = {
  createPlan,
  getAllPlan,
  getPlanById,
  updatePlan,
  deletePlan,
  likePlan,
  collectPlan
}