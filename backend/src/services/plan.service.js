const pool = require("../config/db");

// 新增训练计划
async function createPlan(title, content, coverImage, userId) {
  const sql = `INSERT INTO fitness_plan(title,content,cover_image,user_id) VALUES (?,?,?,?)`;
  const [res] = await pool.execute(sql, [title, content, coverImage, userId]);
  return res.insertId;
}

// 获取全部计划，附带发布者昵称、点赞数量
async function getAllPlan() {
  const sql = `
  SELECT fp.*,u.nickname,
  (SELECT COUNT(*) FROM plan_like pl WHERE pl.plan_id = fp.id) like_count
  FROM fitness_plan fp
  LEFT JOIN user u ON fp.user_id = u.id
  ORDER BY fp.create_time DESC
  `;
  const [rows] = await pool.execute(sql);
  return rows;
}

// 根据id查询单条计划
async function getPlanById(id) {
  const sql = `
  SELECT fp.*,u.nickname,
  (SELECT COUNT(*) FROM plan_like pl WHERE pl.plan_id = fp.id) like_count
  FROM fitness_plan fp
  LEFT JOIN user u ON fp.user_id = u.id
  WHERE fp.id = ?
  `;
  const [rows] = await pool.execute(sql, [id]);
  return rows[0];
}

// 修改计划，校验是谁发布的
async function updatePlan(id, title, content, coverImage, userId) {
  const sql = `UPDATE fitness_plan SET title=?,content=?,cover_image=? WHERE id=? AND user_id=?`;
  const [res] = await pool.execute(sql, [title, content, coverImage, id, userId]);
  return res.affectedRows;
}

// 删除自己的计划
async function deletePlan(id, userId) {
  const sql = `DELETE FROM fitness_plan WHERE id=? AND user_id=?`;
  const [res] = await pool.execute(sql, [id, userId]);
  return res.affectedRows;
}

// 点赞：判断是否已经点赞，存在就删除（取消点赞），没有就新增
async function toggleLike(planId, userId) {
  const checkSql = `SELECT * FROM plan_like WHERE plan_id=? AND user_id=?`;
  const [checkRows] = await pool.execute(checkSql, [planId, userId]);
  if(checkRows.length>0){
    // 取消点赞
    const delSql = `DELETE FROM plan_like WHERE plan_id=? AND user_id=?`;
    await pool.execute(delSql,[planId,userId]);
    return false;
  }else{
    // 新增点赞
    const addSql = `INSERT INTO plan_like(plan_id,user_id) VALUES (?,?)`;
    await pool.execute(addSql,[planId,userId]);
    return true;
  }
}

// 收藏切换
async function toggleCollect(planId, userId) {
  const checkSql = `SELECT * FROM plan_collect WHERE plan_id=? AND user_id=?`;
  const [checkRows] = await pool.execute(checkSql, [planId, userId]);
  if(checkRows.length>0){
    const delSql = `DELETE FROM plan_collect WHERE plan_id=? AND user_id=?`;
    await pool.execute(delSql,[planId,userId]);
    return false;
  }else{
    const addSql = `INSERT INTO plan_collect(plan_id,user_id) VALUES (?,?)`;
    await pool.execute(addSql,[planId,userId]);
    return true;
  }
}

module.exports = {
  createPlan,
  getAllPlan,
  getPlanById,
  updatePlan,
  deletePlan,
  toggleLike,
  toggleCollect
}