const ExcelJS = require('exceljs');
const planService = require('../services/planService');
const { query } = require('../db/pool');
const { success } = require('../utils/response');

async function listPlans(req, res) {
  const data = await planService.listPlans(req.query, req.user);
  return success(res, data);
}

async function getPlan(req, res) {
  const data = await planService.getPlanDetail(Number(req.params.id), req.user);
  return success(res, data);
}

async function createPlan(req, res) {
  const data = await planService.createPlan(req.body, req.user);
  return success(res, data, req.body.submit ? '已提交审核' : '草稿保存成功', 201);
}

async function updatePlan(req, res) {
  const data = await planService.updatePlan(Number(req.params.id), req.body, req.user);
  return success(res, data, req.body.submit ? '已提交审核' : '计划已更新');
}

async function removePlan(req, res) {
  await planService.deletePlan(Number(req.params.id), req.user);
  return success(res, null, '计划已删除');
}

async function changeStatus(req, res) {
  const data = await planService.changeStatus(Number(req.params.id), req.body.action, req.user);
  return success(res, data, '状态更新成功');
}

async function auditPlan(req, res) {
  const data = await planService.auditPlan(
    Number(req.params.id),
    req.body.status,
    (req.body.reason || '').trim(),
    req.user
  );
  return success(res, data, req.body.status === 'published' ? '审核通过' : '已驳回');
}

async function toggleLike(req, res) {
  const data = await planService.toggleInteraction('like', Number(req.params.id), req.user);
  return success(res, data, data.active ? '点赞成功' : '已取消点赞');
}

async function toggleCollect(req, res) {
  const data = await planService.toggleInteraction('collect', Number(req.params.id), req.user);
  return success(res, data, data.active ? '收藏成功' : '已取消收藏');
}

/**
 * 导出计划列表为 Excel：管理员导出全平台，普通用户导出自己的计划
 */
async function exportPlans(req, res) {
  const isAdmin = req.user.role === 'admin';
  const where = [];
  const args = [];

  if (!(isAdmin && req.query.scope === 'all')) {
    where.push('p.author_id = ?');
    args.push(req.user.id);
  }
  if (req.query.keyword) {
    where.push('p.title LIKE ?');
    args.push(`%${req.query.keyword.trim()}%`);
  }
  if (req.query.status) {
    where.push('p.status = ?');
    args.push(req.query.status);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const rows = await query(
    `SELECT p.id, p.title, c.name AS category_name, p.level, p.duration, p.frequency, p.target,
            p.status, p.view_count, p.like_count, p.collect_count, u.nickname AS author_name, p.created_at
       FROM plans p
       JOIN categories c ON c.id = p.category_id
       JOIN users u ON u.id = p.author_id
       ${whereSql}
      ORDER BY p.created_at DESC
      LIMIT 1000`,
    args
  );

  const levelMap = { beginner: '初级', intermediate: '中级', advanced: '高级' };
  const statusMap = planService.STATUS_TEXT;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CampusFit';
  const sheet = workbook.addWorksheet('训练计划');
  sheet.columns = [
    { header: '编号', key: 'id', width: 8 },
    { header: '计划标题', key: 'title', width: 34 },
    { header: '分类', key: 'category', width: 12 },
    { header: '难度', key: 'level', width: 10 },
    { header: '时长(分钟)', key: 'duration', width: 12 },
    { header: '建议频率', key: 'frequency', width: 14 },
    { header: '训练部位', key: 'target', width: 14 },
    { header: '状态', key: 'status', width: 10 },
    { header: '浏览量', key: 'views', width: 10 },
    { header: '点赞数', key: 'likes', width: 10 },
    { header: '收藏数', key: 'collects', width: 10 },
    { header: '作者', key: 'author', width: 12 },
    { header: '创建时间', key: 'createdAt', width: 20 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F5E9' } };

  rows.forEach((r) => {
    sheet.addRow({
      id: r.id,
      title: r.title,
      category: r.category_name,
      level: levelMap[r.level] || r.level,
      duration: r.duration,
      frequency: r.frequency || '-',
      target: r.target || '-',
      status: statusMap[r.status] || r.status,
      views: r.view_count,
      likes: r.like_count,
      collects: r.collect_count,
      author: r.author_name,
      createdAt: r.created_at,
    });
  });

  const fileName = `训练计划_${new Date().toISOString().slice(0, 10)}.xlsx`;
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`);
  await workbook.xlsx.write(res);
  res.end();
}

module.exports = {
  listPlans,
  getPlan,
  createPlan,
  updatePlan,
  removePlan,
  changeStatus,
  auditPlan,
  toggleLike,
  toggleCollect,
  exportPlans,
};
