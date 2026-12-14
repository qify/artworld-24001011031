/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_galleryModel = require('../models/qfy_galleryModel');
const qfy_pool = require('../config/qfy_db');

// 解析分页参数
function qfy_pager(req) {
  const qfy_page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const qfy_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  return { qfy_page, qfy_size };
}

// GET /api/gallery 全部作品（兼容原瀑布流页面）
const qfy_getGalleryList = async (req, res) => {
  try {
    const qfy_list = await qfy_galleryModel.qfy_findAllGallery();
    res.json({ code: 0, msg: '查询成功', data: { total: qfy_list.length, list: qfy_list } });
  } catch (qfy_err) {
    console.error('查询作品失败：', qfy_err.message);
    res.json({ code: 3001, msg: '查询作品失败：' + qfy_err.message, data: null });
  }
};

// GET /api/gallery/detail?id=3 作品详情
const qfy_getGalleryDetail = async (req, res) => {
  try {
    const qfy_id = parseInt(req.query.id, 10);
    if (!qfy_id) {
      return res.json({ code: 4001, msg: '缺少有效的作品 id', data: null });
    }
    const qfy_item = await qfy_galleryModel.qfy_findById(qfy_id);
    if (!qfy_item) {
      return res.json({ code: 4002, msg: '作品不存在或已下架', data: null });
    }
    const qfy_related = await qfy_galleryModel.qfy_findRelated(qfy_item.qfy_category, qfy_id, 3);
    res.json({ code: 0, msg: '查询成功', data: { item: qfy_item, related: qfy_related } });
  } catch (qfy_err) {
    console.error('查询作品详情失败：', qfy_err.message);
    res.json({ code: 3003, msg: '查询作品详情失败：' + qfy_err.message, data: null });
  }
};

// GET /api/gallery/search?kw=银蓝&page=1 作品搜索
const qfy_searchGallery = async (req, res) => {
  try {
    const qfy_kw = String(req.query.kw || '').trim();
    if (!qfy_kw) {
      return res.json({ code: 4003, msg: '请输入搜索关键词', data: null });
    }
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_galleryModel.qfy_findPage(qfy_page, qfy_size, qfy_kw, '');
    res.json({
      code: 0,
      msg: '搜索成功',
      data: {
        kw: qfy_kw,
        total: qfy_data.qfy_total,
        page: qfy_page,
        size: qfy_size,
        list: qfy_data.qfy_list
      }
    });
  } catch (qfy_err) {
    console.error('搜索作品失败：', qfy_err.message);
    res.json({ code: 3004, msg: '搜索作品失败：' + qfy_err.message, data: null });
  }
};

// GET /api/gallery/image/:token  读取云端上传的图片（优先 Netlify Blobs，其次 qfy_image 表）
const qfy_getImage = async (req, res) => {
  try {
    // 1. Netlify Blobs（上传时以 base64 文本存储）
    try {
      const { getStore } = require('@netlify/blobs');
      const qfy_store = getStore('qfy_images');
      const qfy_b64 = await qfy_store.get(req.params.token, { type: 'text' });
      if (qfy_b64) {
        const qfy_meta = await qfy_store.getMetadata(req.params.token);
        res.set('Content-Type', (qfy_meta && qfy_meta.metadata && qfy_meta.metadata.mime) || 'image/jpeg');
        res.set('Cache-Control', 'public, max-age=86400');
        return res.send(Buffer.from(qfy_b64, 'base64'));
      }
    } catch (qfy_blobErr) {
      console.error('Blobs 读取失败，回退数据库：', qfy_blobErr.message);
    }

    // 2. 数据库 base64
    const [qfy_rows] = await qfy_pool.query(
      'SELECT qfy_mime, qfy_data FROM qfy_image WHERE qfy_token = ? LIMIT 1',
      [req.params.token]
    );
    if (!qfy_rows.length) {
      return res.status(404).json({ code: 4004, msg: '图片不存在', data: null });
    }
    res.set('Content-Type', qfy_rows[0].qfy_mime);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(Buffer.from(qfy_rows[0].qfy_data, 'base64'));
  } catch (qfy_err) {
    res.status(500).json({ code: 5006, msg: '读取图片失败：' + qfy_err.message, data: null });
  }
};

module.exports = {
  qfy_getGalleryList,
  qfy_getGalleryDetail,
  qfy_searchGallery,
  qfy_getImage
};
