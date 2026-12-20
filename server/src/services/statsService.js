const { query } = require('../db/pool');

function fillDates(days) {
  const list = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    list.push(key);
  }
  return list;
}

/**
 * 顶部概览卡片
 */
async function getOverview() {
  const [planRows, userRows, likeRows, pendingRows, collectRows] = await Promise.all([
    query("SELECT COUNT(*) AS c FROM plans WHERE status = 'published'"),
    query("SELECT COUNT(*) AS c FROM users WHERE role = 'user'"),
    query('SELECT COUNT(*) AS c FROM plan_likes'),
    query("SELECT COUNT(*) AS c FROM plans WHERE status = 'pending'"),
    query('SELECT COUNT(*) AS c FROM plan_collects'),
  ]);

  return {
    totalPlans: Number(planRows[0].c),
    totalUsers: Number(userRows[0].c),
    totalLikes: Number(likeRows[0].c),
    totalCollects: Number(collectRows[0].c),
    pendingPlans: Number(pendingRows[0].c),
  };
}

/**
 * 统计图表数据
 */
async function getChartData() {
  const days = fillDates(7);

  const [categoryRows, trendPlanRows, trendUserRows, statusRows, topRows, levelRows] =
    await Promise.all([
      query(
        `SELECT c.name, COUNT(p.id) AS value
           FROM categories c
           LEFT JOIN plans p ON p.category_id = c.id AND p.status = 'published'
          GROUP BY c.id, c.name
          ORDER BY value DESC, c.sort ASC`
      ),
      query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS value
           FROM plans
          WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
          GROUP BY day`
      ),
      query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS value
           FROM users
          WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
          GROUP BY day`
      ),
      query('SELECT status, COUNT(*) AS value FROM plans GROUP BY status'),
      query(
        `SELECT title, like_count AS likes, collect_count AS collects, view_count AS views
           FROM plans WHERE status = 'published'
          ORDER BY like_count DESC, collect_count DESC LIMIT 5`
      ),
      query(
        `SELECT level, COUNT(*) AS value FROM plans WHERE status = 'published' GROUP BY level`
      ),
    ]);

  const planMap = Object.fromEntries(trendPlanRows.map((r) => [r.day, Number(r.value)]));
  const userMap = Object.fromEntries(trendUserRows.map((r) => [r.day, Number(r.value)]));
  const statusMap = { draft: '草稿', pending: '待审核', published: '已发布', rejected: '已驳回', offline: '已下架' };
  const levelMap = { beginner: '初级', intermediate: '中级', advanced: '高级' };

  return {
    categoryStats: categoryRows.map((r) => ({ name: r.name, value: Number(r.value) })),
    trend: {
      days: days.map((d) => d.slice(5)),
      plans: days.map((d) => planMap[d] || 0),
      users: days.map((d) => userMap[d] || 0),
    },
    statusStats: statusRows.map((r) => ({
      name: statusMap[r.status] || r.status,
      value: Number(r.value),
    })),
    levelStats: levelRows.map((r) => ({
      name: levelMap[r.level] || r.level,
      value: Number(r.value),
    })),
    topPlans: topRows.map((r) => ({
      title: r.title,
      likes: Number(r.likes),
      collects: Number(r.collects),
      views: Number(r.views),
    })),
  };
}

module.exports = { getOverview, getChartData };
