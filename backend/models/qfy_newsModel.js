/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_pool = require('../config/qfy_db');

const qfy_selectFields = `qfy_id, qfy_title, qfy_summary, qfy_content, qfy_source,
        qfy_author, qfy_category,
        DATE_FORMAT(qfy_publish_time, '%Y-%m-%d %H:%i:%s') AS qfy_publish_time`;

// 查询全部资讯，按发布时间倒序
const qfy_findAllNews = async () => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT ${qfy_selectFields} FROM qfy_news ORDER BY qfy_publish_time DESC, qfy_id DESC`
  );
  return qfy_rows;
};

// 分页 + 关键词 + 分类
const qfy_findPage = async (qfy_page, qfy_size, qfy_kw, qfy_category) => {
  const qfy_offset = (qfy_page - 1) * qfy_size;
  const qfy_conditions = [];
  const qfy_params = [];

  if (qfy_kw) {
    qfy_conditions.push('(qfy_title LIKE ? OR qfy_summary LIKE ? OR qfy_author LIKE ?)');
    const qfy_like = '%' + qfy_kw + '%';
    qfy_params.push(qfy_like, qfy_like, qfy_like);
  }
  if (qfy_category && qfy_category !== '全部') {
    qfy_conditions.push('qfy_category = ?');
    qfy_params.push(qfy_category);
  }
  const qfy_where = qfy_conditions.length ? 'WHERE ' + qfy_conditions.join(' AND ') : '';

  const [qfy_rows] = await qfy_pool.query(
    `SELECT ${qfy_selectFields} FROM qfy_news ${qfy_where}
      ORDER BY qfy_publish_time DESC, qfy_id DESC LIMIT ? OFFSET ?`,
    [...qfy_params, qfy_size, qfy_offset]
  );
  const [qfy_countRows] = await qfy_pool.query(
    `SELECT COUNT(*) AS qfy_total FROM qfy_news ${qfy_where}`,
    qfy_params
  );
  return { qfy_total: qfy_countRows[0].qfy_total, qfy_list: qfy_rows };
};

// 按 ID 查询详情
const qfy_findById = async (qfy_id) => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT ${qfy_selectFields},
            DATE_FORMAT(qfy_created_at, '%Y-%m-%d %H:%i:%s') AS qfy_created_at
       FROM qfy_news WHERE qfy_id = ? LIMIT 1`,
    [qfy_id]
  );
  return qfy_rows[0] || null;
};

// 新增资讯
const qfy_create = async (qfy_data) => {
  const [qfy_result] = await qfy_pool.query(
    `INSERT INTO qfy_news
       (qfy_title, qfy_summary, qfy_content, qfy_source, qfy_author, qfy_category, qfy_publish_time)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      qfy_data.qfy_title,
      qfy_data.qfy_summary || '',
      qfy_data.qfy_content || qfy_data.qfy_summary || '',
      qfy_data.qfy_source || '画世界官方',
      qfy_data.qfy_author || '画世界团队',
      qfy_data.qfy_category || '公告',
      qfy_data.qfy_publish_time || new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]
  );
  return qfy_result.insertId;
};

// 修改资讯
const qfy_update = async (qfy_id, qfy_data) => {
  const [qfy_result] = await qfy_pool.query(
    `UPDATE qfy_news
        SET qfy_title = ?, qfy_summary = ?, qfy_content = ?, qfy_source = ?,
            qfy_author = ?, qfy_category = ?, qfy_publish_time = ?
      WHERE qfy_id = ?`,
    [
      qfy_data.qfy_title,
      qfy_data.qfy_summary || '',
      qfy_data.qfy_content || qfy_data.qfy_summary || '',
      qfy_data.qfy_source || '画世界官方',
      qfy_data.qfy_author || '画世界团队',
      qfy_data.qfy_category || '公告',
      qfy_data.qfy_publish_time || new Date().toISOString().slice(0, 19).replace('T', ' '),
      qfy_id
    ]
  );
  return qfy_result.affectedRows;
};

// 删除资讯
const qfy_remove = async (qfy_id) => {
  const [qfy_result] = await qfy_pool.query('DELETE FROM qfy_news WHERE qfy_id = ?', [qfy_id]);
  return qfy_result.affectedRows;
};

// 分类数量统计（仪表盘）
const qfy_statByCategory = async () => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_category AS qfy_name, COUNT(*) AS qfy_count
       FROM qfy_news GROUP BY qfy_category ORDER BY qfy_count DESC`
  );
  return qfy_rows;
};

module.exports = {
  qfy_findAllNews,
  qfy_findPage,
  qfy_findById,
  qfy_create,
  qfy_update,
  qfy_remove,
  qfy_statByCategory
};
