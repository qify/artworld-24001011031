/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const express = require('express');
const qfy_router = express.Router();
const qfy_galleryController = require('../controllers/qfy_galleryController');

// GET /api/gallery            全部作品
qfy_router.get('/', qfy_galleryController.qfy_getGalleryList);
// GET /api/gallery/detail?id= 作品详情
qfy_router.get('/detail', qfy_galleryController.qfy_getGalleryDetail);
// GET /api/gallery/search?kw= 作品搜索
qfy_router.get('/search', qfy_galleryController.qfy_searchGallery);
// GET /api/gallery/image/:token 读取云端上传的图片
qfy_router.get('/image/:token', qfy_galleryController.qfy_getImage);

module.exports = qfy_router;
