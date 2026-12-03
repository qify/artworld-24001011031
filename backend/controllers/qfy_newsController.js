/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_newsModel = require('../models/qfy_newsModel');

// 解析分页参数
function qfy_pager(req) {
  const qfy_page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const qfy_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 8));
  return { qfy_page, qfy_size };
}

// GET /api/news 全部资讯（兼容原资讯页）
const qfy_getNewsList = async (req, res) => {
  try {
    const qfy_list = await qfy_newsModel.qfy_findAllNews();
    res.json({ code: 0, msg: '查询成功', data: { total: qfy_list.length, list: qfy_list } });
  } catch (qfy_err) {
    console.error('查询资讯失败：', qfy_err.message);
    res.json({ code: 2001, msg: '查询资讯失败：' + qfy_err.message, data: null });
  }
};

// GET /api/news/list?page=1&size=5 分页列表
const qfy_getNewsPage = async (req, res) => {
  try {
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_newsModel.qfy_findPage(
      qfy_page, qfy_size, String(req.query.kw || '').trim(), req.query.category || ''
    );
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: qfy_data.qfy_total, page: qfy_page, size: qfy_size, list: qfy_data.qfy_list }
    });
  } catch (qfy_err) {
    console.error('分页查询资讯失败：', qfy_err.message);
    res.json({ code: 2002, msg: '分页查询资讯失败：' + qfy_err.message, data: null });
  }
};

// GET /api/news/detail?id=3 资讯详情
const qfy_getNewsDetail = async (req, res) => {
  try {
    const qfy_id = parseInt(req.query.id, 10);
    if (!qfy_id) {
      return res.json({ code: 4001, msg: '缺少有效的资讯 id', data: null });
    }
    const qfy_item = await qfy_newsModel.qfy_findById(qfy_id);
    if (!qfy_item) {
      return res.json({ code: 4002, msg: '资讯不存在或已删除', data: null });
    }
    res.json({ code: 0, msg: '查询成功', data: { item: qfy_item } });
  } catch (qfy_err) {
    console.error('查询资讯详情失败：', qfy_err.message);
    res.json({ code: 2003, msg: '查询资讯详情失败：' + qfy_err.message, data: null });
  }
};

// GET /api/news/search?kw=笔刷&page=1 资讯搜索
const qfy_searchNews = async (req, res) => {
  try {
    const qfy_kw = String(req.query.kw || '').trim();
    if (!qfy_kw) {
      return res.json({ code: 4003, msg: '请输入搜索关键词', data: null });
    }
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_newsModel.qfy_findPage(qfy_page, qfy_size, qfy_kw, '');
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
    console.error('搜索资讯失败：', qfy_err.message);
    res.json({ code: 2004, msg: '搜索资讯失败：' + qfy_err.message, data: null });
  }
};

module.exports = {
  qfy_getNewsList,
  qfy_getNewsPage,
  qfy_getNewsDetail,
  qfy_searchNews
};
