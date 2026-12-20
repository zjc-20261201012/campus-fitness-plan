const { query } = require('../db/pool');
const AppError = require('../utils/AppError');
const { success } = require('../utils/response');

/**
 * 分类列表：普通接口只返回启用的分类；管理员可带 all=1 查看全部
 */
async function listCategories(req, res) {
  const isAdmin = req.user && req.user.role === 'admin';
  const showAll = isAdmin && req.query.all === '1';

  const rows = await query(
    `SELECT c.id, c.name, c.description, c.sort, c.status,
            COUNT(p.id) AS plan_count
       FROM categories c
       LEFT JOIN plans p ON p.category_id = c.id AND p.status = 'published'
      ${showAll ? '' : 'WHERE c.status = 1'}
      GROUP BY c.id
      ORDER BY c.sort ASC, c.id ASC`
  );

  return success(
    res,
    rows.map((r) => ({ ...r, plan_count: Number(r.plan_count) }))
  );
}

async function createCategory(req, res) {
  const { name, description, sort } = req.body;
  const exists = await query('SELECT id FROM categories WHERE name = ? LIMIT 1', [name]);
  if (exists.length) throw new AppError('分类名称已存在', 400);

  const result = await query(
    'INSERT INTO categories (name, description, sort, status) VALUES (?, ?, ?, 1)',
    [name, description || null, Number(sort) || 0]
  );
  return success(res, { id: result.insertId }, '分类创建成功', 201);
}

async function updateCategory(req, res) {
  const id = Number(req.params.id);
  const rows = await query('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) throw new AppError('分类不存在', 404);

  const { name, description, sort, status } = req.body;
  const dup = await query('SELECT id FROM categories WHERE name = ? AND id <> ? LIMIT 1', [name, id]);
  if (dup.length) throw new AppError('分类名称已存在', 400);

  await query('UPDATE categories SET name = ?, description = ?, sort = ?, status = ? WHERE id = ?', [
    name,
    description || null,
    Number(sort) || 0,
    Number(status) === 0 ? 0 : 1,
    id,
  ]);
  return success(res, { id }, '分类已更新');
}

async function removeCategory(req, res) {
  const id = Number(req.params.id);
  const rows = await query('SELECT COUNT(*) AS c FROM plans WHERE category_id = ?', [id]);
  if (Number(rows[0].c) > 0) {
    throw new AppError('该分类下仍有训练计划，不能删除，可改为停用', 400);
  }
  await query('DELETE FROM categories WHERE id = ?', [id]);
  return success(res, null, '分类已删除');
}

module.exports = { listCategories, createCategory, updateCategory, removeCategory };
