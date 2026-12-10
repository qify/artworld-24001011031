/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_commentModel = require('../models/qfy_commentModel');

// GET /api/comment?gallery_id=21 查询某作品的全部评论
const qfy_getComments = async (req, res) => {
  const qfy_galleryId = parseInt(req.query.gallery_id, 10);
  if (!qfy_galleryId) {
    return res.json({ code: 5001, msg: '缺少有效的作品 id', data: null });
  }
  try {
    const qfy_list = await qfy_commentModel.qfy_findByGallery(qfy_galleryId);
    res.json({ code: 0, msg: '查询成功', data: { total: qfy_list.length, list: qfy_list } });
  } catch (qfy_err) {
    console.error('查询评论失败：', qfy_err.message);
    res.json({ code: 5002, msg: '查询评论失败：' + qfy_err.message, data: null });
  }
};

// POST /api/comment 发表评论（需登录）
const qfy_addComment = async (req, res) => {
  const qfy_galleryId = parseInt(req.body.gallery_id, 10);
  const qfy_content = String(req.body.content || '').trim();

  if (!qfy_galleryId) {
    return res.json({ code: 5001, msg: '缺少有效的作品 id', data: null });
  }
  if (!qfy_content) {
    return res.json({ code: 5003, msg: '评论内容不能为空', data: null });
  }
  if (qfy_content.length > 200) {
    return res.json({ code: 5004, msg: '评论最多 200 个字', data: null });
  }

  try {
    const qfy_id = await qfy_commentModel.qfy_create(qfy_galleryId, req.qfy_user.qfy_id, qfy_content);
    res.json({
      code: 0,
      msg: '评论成功',
      data: {
        qfy_id,
        qfy_gallery_id: qfy_galleryId,
        qfy_content,
        qfy_nickname: req.qfy_user.qfy_nickname || req.qfy_user.qfy_username
      }
    });
  } catch (qfy_err) {
    console.error('发表评论失败：', qfy_err.message);
    res.json({ code: 5005, msg: '发表评论失败：' + qfy_err.message, data: null });
  }
};

module.exports = { qfy_getComments, qfy_addComment };
