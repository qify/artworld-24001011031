/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const express = require('express');
const qfy_router = express.Router();
const qfy_newsController = require('../controllers/qfy_newsController');

// GET /api/news             全部资讯
qfy_router.get('/', qfy_newsController.qfy_getNewsList);

module.exports = qfy_router;
