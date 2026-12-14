/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const express = require('express');
const qfy_router = express.Router();
const qfy_adminController = require('../controllers/qfy_adminController');
const qfy_uploadController = require('../controllers/qfy_uploadController');
const { qfy_adminAuth } = require('../middleware/qfy_auth');

// 所有后台接口统一鉴权：未登录 401，非管理员 403
qfy_router.use(qfy_adminAuth);

// 图片上传（本地选图，前端读成 base64 后以 JSON 提交）
qfy_router.post('/upload', qfy_uploadController.qfy_saveImage);

// 仪表盘统计
qfy_router.get('/stat/overview', qfy_adminController.qfy_statOverview);

// 作品管理
qfy_router.get('/works', qfy_adminController.qfy_workList);
qfy_router.post('/works', qfy_adminController.qfy_workAdd);
qfy_router.put('/works/:id', qfy_adminController.qfy_workUpdate);
qfy_router.delete('/works/:id', qfy_adminController.qfy_workRemove);

// 资讯管理
qfy_router.get('/news', qfy_adminController.qfy_newsList);
qfy_router.post('/news', qfy_adminController.qfy_newsAdd);
qfy_router.put('/news/:id', qfy_adminController.qfy_newsUpdate);
qfy_router.delete('/news/:id', qfy_adminController.qfy_newsRemove);

// 用户管理
qfy_router.get('/users', qfy_adminController.qfy_userList);
qfy_router.post('/users', qfy_adminController.qfy_userAdd);
qfy_router.put('/users/:id', qfy_adminController.qfy_userUpdate);
qfy_router.delete('/users/:id', qfy_adminController.qfy_userRemove);

module.exports = qfy_router;
