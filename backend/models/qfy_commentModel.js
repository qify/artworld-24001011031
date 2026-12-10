/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_pool = require('../config/qfy_db');

// 按作品查评论（带评论人昵称），按时间倒序
const qfy_findByGallery = async (qfy_galleryId) => {
  const [qfy_rows] = await qfy_pool.query(
    `SELECT c.qfy_id, c.qfy_gallery_id, c.qfy_user_id, c.qfy_content,
            DATE_FORMAT(c.qfy_created_at, '%Y-%m-%d %H:%i') AS qfy_created_at,
            u.qfy_nickname, u.qfy_username
       FROM qfy_comment c
       LEFT JOIN qfy_user u ON u.qfy_id = c.qfy_user_id
      WHERE c.qfy_gallery_id = ?
      ORDER BY c.qfy_created_at DESC, c.qfy_id DESC`,
    [qfy_galleryId]
  );
  return qfy_rows;
};

// 新增一条评论，返回新评论 id
const qfy_create = async (qfy_galleryId, qfy_userId, qfy_content) => {
  const [qfy_res] = await qfy_pool.query(
    'INSERT INTO qfy_comment (qfy_gallery_id, qfy_user_id, qfy_content) VALUES (?, ?, ?)',
    [qfy_galleryId, qfy_userId, qfy_content]
  );
  return qfy_res.insertId;
};

module.exports = { qfy_findByGallery, qfy_create };
