/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_pool = require('../config/qfy_db');

// 查询全部作品，按发布日期倒序（供瀑布流、搜索页复用）
const qfy_findAllGallery = async () => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_title, qfy_description, qfy_image_url, qfy_category,
            qfy_author, qfy_likes,
            DATE_FORMAT(qfy_publish_date, '%Y-%m-%d') AS qfy_publish_date
       FROM qfy_gallery
      ORDER BY qfy_publish_date DESC, qfy_id DESC`
  );
  return qfy_rows;
};

// 分页 + 关键词 + 分类查询
const qfy_findPage = async (qfy_page, qfy_size, qfy_kw, qfy_category) => {
  const qfy_offset = (qfy_page - 1) * qfy_size;
  const qfy_conditions = [];
  const qfy_params = [];

  if (qfy_kw) {
    qfy_conditions.push('(qfy_title LIKE ? OR qfy_author LIKE ? OR qfy_description LIKE ?)');
    const qfy_like = '%' + qfy_kw + '%';
    qfy_params.push(qfy_like, qfy_like, qfy_like);
  }
  if (qfy_category && qfy_category !== '全部') {
    qfy_conditions.push('qfy_category = ?');
    qfy_params.push(qfy_category);
  }
  const qfy_where = qfy_conditions.length ? 'WHERE ' + qfy_conditions.join(' AND ') : '';

  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_title, qfy_description, qfy_image_url, qfy_category,
            qfy_author, qfy_likes,
            DATE_FORMAT(qfy_publish_date, '%Y-%m-%d') AS qfy_publish_date
       FROM qfy_gallery ${qfy_where}
      ORDER BY qfy_publish_date DESC, qfy_id DESC
      LIMIT ? OFFSET ?`,
    [...qfy_params, qfy_size, qfy_offset]
  );
  const [qfy_countRows] = await qfy_pool.query(
    `SELECT COUNT(*) AS qfy_total FROM qfy_gallery ${qfy_where}`,
    qfy_params
  );
  return { qfy_total: qfy_countRows[0].qfy_total, qfy_list: qfy_rows };
};

// 按 ID 查询作品详情
const qfy_findById = async (qfy_id) => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_title, qfy_description, qfy_image_url, qfy_category,
            qfy_author, qfy_likes,
            DATE_FORMAT(qfy_publish_date, '%Y-%m-%d') AS qfy_publish_date,
            DATE_FORMAT(qfy_created_at, '%Y-%m-%d %H:%i:%s') AS qfy_created_at
       FROM qfy_gallery WHERE qfy_id = ? LIMIT 1`,
    [qfy_id]
  );
  return qfy_rows[0] || null;
};

// 同分类推荐
const qfy_findRelated = async (qfy_category, qfy_excludeId, qfy_limit) => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_title, qfy_image_url, qfy_author, qfy_likes
       FROM qfy_gallery
      WHERE qfy_category = ? AND qfy_id <> ?
      ORDER BY qfy_likes DESC LIMIT ?`,
    [qfy_category, qfy_excludeId, qfy_limit]
  );
  return qfy_rows;
};

// 新增作品
const qfy_create = async (qfy_data) => {
  const [qfy_result] = await qfy_pool.query(
    `INSERT INTO qfy_gallery
       (qfy_title, qfy_description, qfy_image_url, qfy_category, qfy_author, qfy_likes, qfy_publish_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      qfy_data.qfy_title,
      qfy_data.qfy_description || '',
      qfy_data.qfy_image_url || 'images/art/1.jpg',
      qfy_data.qfy_category || '其他',
      qfy_data.qfy_author || '画世界',
      qfy_data.qfy_likes || 0,
      qfy_data.qfy_publish_date || new Date().toISOString().slice(0, 10)
    ]
  );
  return qfy_result.insertId;
};

// 修改作品
const qfy_update = async (qfy_id, qfy_data) => {
  const [qfy_result] = await qfy_pool.query(
    `UPDATE qfy_gallery
        SET qfy_title = ?, qfy_description = ?, qfy_image_url = ?,
            qfy_category = ?, qfy_author = ?, qfy_likes = ?, qfy_publish_date = ?
      WHERE qfy_id = ?`,
    [
      qfy_data.qfy_title,
      qfy_data.qfy_description || '',
      qfy_data.qfy_image_url || 'images/art/1.jpg',
      qfy_data.qfy_category || '其他',
      qfy_data.qfy_author || '画世界',
      qfy_data.qfy_likes || 0,
      qfy_data.qfy_publish_date || new Date().toISOString().slice(0, 10),
      qfy_id
    ]
  );
  return qfy_result.affectedRows;
};

// 删除作品
const qfy_remove = async (qfy_id) => {
  const [qfy_result] = await qfy_pool.query('DELETE FROM qfy_gallery WHERE qfy_id = ?', [qfy_id]);
  return qfy_result.affectedRows;
};

// 分类数量统计（仪表盘）
const qfy_statByCategory = async () => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_category AS qfy_name, COUNT(*) AS qfy_count
       FROM qfy_gallery GROUP BY qfy_category ORDER BY qfy_count DESC`
  );
  return qfy_rows;
};

module.exports = {
  qfy_findAllGallery,
  qfy_findPage,
  qfy_findById,
  qfy_findRelated,
  qfy_create,
  qfy_update,
  qfy_remove,
  qfy_statByCategory
};
