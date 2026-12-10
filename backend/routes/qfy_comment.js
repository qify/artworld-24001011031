/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/

const express = require('express');
const qfy_router = express.Router();
const qfy_commentController = require('../controllers/qfy_commentController');
const { qfy_auth } = require('../middleware/qfy_auth');

// GET /api/comment?gallery_id= 作品评论列表
qfy_router.get('/', qfy_commentController.qfy_getComments);
// POST /api/comment 发表评论（需登录，未登录返回 401）
qfy_router.post('/', qfy_auth, qfy_commentController.qfy_addComment);

module.exports = qfy_router;
