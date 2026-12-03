/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_pool = require('../config/qfy_db');

// 按 ID 查询用户（含密码字段，仅供鉴权/登录内部使用）
const qfy_findById = async (qfy_id) => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_username, qfy_password, qfy_nickname, qfy_email,
            qfy_avatar, qfy_role, qfy_status,
            DATE_FORMAT(qfy_created_at, '%Y-%m-%d %H:%i:%s') AS qfy_created_at
       FROM qfy_user WHERE qfy_id = ? LIMIT 1`,
    [qfy_id]
  );
  return qfy_rows[0] || null;
};

// 按用户名查询（登录、注册查重）
const qfy_findByUsername = async (qfy_username) => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_username, qfy_password, qfy_nickname, qfy_email,
            qfy_avatar, qfy_role, qfy_status,
            DATE_FORMAT(qfy_created_at, '%Y-%m-%d %H:%i:%s') AS qfy_created_at
       FROM qfy_user WHERE qfy_username = ? LIMIT 1`,
    [qfy_username]
  );
  return qfy_rows[0] || null;
};

// 新增用户
const qfy_create = async (qfy_data) => {
  const [qfy_result] = await qfy_pool.query(
    `INSERT INTO qfy_user (qfy_username, qfy_password, qfy_nickname, qfy_email, qfy_avatar, qfy_role, qfy_status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      qfy_data.qfy_username,
      qfy_data.qfy_password,
      qfy_data.qfy_nickname || qfy_data.qfy_username,
      qfy_data.qfy_email || '',
      qfy_data.qfy_avatar || 'images/art/avatar.png',
      qfy_data.qfy_role || 'user',
      qfy_data.qfy_status === undefined ? 1 : qfy_data.qfy_status
    ]
  );
  return qfy_result.insertId;
};

// 后台用户列表（搜索 + 分页）
const qfy_findPage = async (qfy_page, qfy_size, qfy_kw) => {
  const qfy_offset = (qfy_page - 1) * qfy_size;
  const qfy_like = '%' + qfy_kw + '%';
  const qfy_where = qfy_kw
    ? 'WHERE qfy_username LIKE ? OR qfy_nickname LIKE ? OR qfy_email LIKE ?'
    : '';
  const qfy_params = qfy_kw ? [qfy_like, qfy_like, qfy_like] : [];

  const [qfy_rows] = await qfy_pool.query(
    `SELECT qfy_id, qfy_username, qfy_nickname, qfy_email, qfy_avatar, qfy_role, qfy_status,
            DATE_FORMAT(qfy_created_at, '%Y-%m-%d %H:%i:%s') AS qfy_created_at
       FROM qfy_user ${qfy_where}
      ORDER BY qfy_id DESC
      LIMIT ? OFFSET ?`,
    [...qfy_params, qfy_size, qfy_offset]
  );
  const [qfy_countRows] = await qfy_pool.query(
    `SELECT COUNT(*) AS qfy_total FROM qfy_user ${qfy_where}`,
    qfy_params
  );
  return { qfy_total: qfy_countRows[0].qfy_total, qfy_list: qfy_rows };
};

// 更新用户（昵称/邮箱/角色/状态，可选改密码）
const qfy_update = async (qfy_id, qfy_data) => {
  const qfy_fields = [];
  const qfy_params = [];
  ['qfy_nickname', 'qfy_email', 'qfy_avatar', 'qfy_role', 'qfy_status'].forEach((qfy_key) => {
    if (qfy_data[qfy_key] !== undefined) {
      qfy_fields.push(qfy_key + ' = ?');
      qfy_params.push(qfy_data[qfy_key]);
    }
  });
  if (qfy_data.qfy_password) {
    qfy_fields.push('qfy_password = ?');
    qfy_params.push(qfy_data.qfy_password);
  }
  if (!qfy_fields.length) return 0;
  qfy_params.push(qfy_id);
  const [qfy_result] = await qfy_pool.query(
    `UPDATE qfy_user SET ${qfy_fields.join(', ')} WHERE qfy_id = ?`,
    qfy_params
  );
  return qfy_result.affectedRows;
};

// 删除用户
const qfy_remove = async (qfy_id) => {
  const [qfy_result] = await qfy_pool.query('DELETE FROM qfy_user WHERE qfy_id = ?', [qfy_id]);
  return qfy_result.affectedRows;
};

// 近 7 天注册趋势
const qfy_statTrend = async () => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT DATE_FORMAT(qfy_created_at, '%m-%d') AS qfy_day, COUNT(*) AS qfy_count
       FROM qfy_user
      WHERE qfy_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY DATE_FORMAT(qfy_created_at, '%m-%d')
      ORDER BY qfy_day`
  );
  return qfy_rows;
};

module.exports = {
  qfy_findById,
  qfy_findByUsername,
  qfy_create,
  qfy_findPage,
  qfy_update,
  qfy_remove,
  qfy_statTrend
};
