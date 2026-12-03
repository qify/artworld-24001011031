/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const express = require('express');
const qfy_router = express.Router();
const qfy_userController = require('../controllers/qfy_userController');
const { qfy_auth } = require('../middleware/qfy_auth');

// POST /api/user/register
qfy_router.post('/register', qfy_userController.qfy_register);

// POST /api/user/login
qfy_router.post('/login', qfy_userController.qfy_login);

// GET /api/user/profile（需登录）
qfy_router.get('/profile', qfy_auth, qfy_userController.qfy_profile);

module.exports = qfy_router;
