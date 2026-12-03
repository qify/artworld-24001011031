/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_galleryModel = require('../models/qfy_galleryModel');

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

// GET /api/gallery/list?page=1&size=8&category=人物 分页列表
const qfy_getGalleryPage = async (req, res) => {
  try {
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_galleryModel.qfy_findPage(
      qfy_page, qfy_size, String(req.query.kw || '').trim(), req.query.category || ''
    );
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: qfy_data.qfy_total, page: qfy_page, size: qfy_size, list: qfy_data.qfy_list }
    });
  } catch (qfy_err) {
    console.error('分页查询作品失败：', qfy_err.message);
    res.json({ code: 3002, msg: '分页查询作品失败：' + qfy_err.message, data: null });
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

module.exports = {
  qfy_getGalleryList,
  qfy_getGalleryPage,
  qfy_getGalleryDetail,
  qfy_searchGallery
};
