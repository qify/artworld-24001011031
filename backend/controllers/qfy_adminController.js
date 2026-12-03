/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_galleryModel = require('../models/qfy_galleryModel');
const qfy_newsModel = require('../models/qfy_newsModel');
const qfy_userModel = require('../models/qfy_userModel');
const { qfy_hashPassword } = require('../utils/qfy_password');
const qfy_pool = require('../config/qfy_db');

// 解析分页参数
function qfy_pager(req) {
  const qfy_page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const qfy_size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 6));
  return { qfy_page, qfy_size };
}

// 补全最近 7 天日期，缺失补 0
function qfy_fillWeek(qfy_rows, qfy_key) {
  const qfy_map = {};
  qfy_rows.forEach((qfy_row) => { qfy_map[qfy_row.qfy_day] = Number(qfy_row.qfy_count); });
  const qfy_result = [];
  for (let qfy_i = 6; qfy_i >= 0; qfy_i -= 1) {
    const qfy_date = new Date();
    qfy_date.setDate(qfy_date.getDate() - qfy_i);
    const qfy_day = String(qfy_date.getMonth() + 1).padStart(2, '0') + '-' + String(qfy_date.getDate()).padStart(2, '0');
    qfy_result.push({ qfy_day, qfy_count: qfy_map[qfy_day] || 0, qfy_type: qfy_key });
  }
  return qfy_result;
}

// ============ 作品管理 ============
const qfy_workList = async (req, res) => {
  try {
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_galleryModel.qfy_findPage(qfy_page, qfy_size, String(req.query.kw || '').trim(), '');
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: qfy_data.qfy_total, page: qfy_page, size: qfy_size, list: qfy_data.qfy_list }
    });
  } catch (qfy_err) {
    res.json({ code: 5001, msg: '查询作品失败：' + qfy_err.message, data: null });
  }
};

const qfy_workAdd = async (req, res) => {
  try {
    if (!req.body.qfy_title) {
      return res.json({ code: 4001, msg: '作品标题不能为空', data: null });
    }
    const qfy_id = await qfy_galleryModel.qfy_create(req.body);
    res.json({ code: 0, msg: '新增作品成功', data: { id: qfy_id } });
  } catch (qfy_err) {
    res.json({ code: 5002, msg: '新增作品失败：' + qfy_err.message, data: null });
  }
};

const qfy_workUpdate = async (req, res) => {
  try {
    const qfy_rows = await qfy_galleryModel.qfy_update(parseInt(req.params.id, 10), req.body);
    if (!qfy_rows) return res.json({ code: 4002, msg: '作品不存在', data: null });
    res.json({ code: 0, msg: '修改作品成功', data: { affected: qfy_rows } });
  } catch (qfy_err) {
    res.json({ code: 5003, msg: '修改作品失败：' + qfy_err.message, data: null });
  }
};

const qfy_workRemove = async (req, res) => {
  try {
    const qfy_rows = await qfy_galleryModel.qfy_remove(parseInt(req.params.id, 10));
    if (!qfy_rows) return res.json({ code: 4003, msg: '作品不存在', data: null });
    res.json({ code: 0, msg: '删除作品成功', data: { affected: qfy_rows } });
  } catch (qfy_err) {
    res.json({ code: 5004, msg: '删除作品失败：' + qfy_err.message, data: null });
  }
};

// ============ 资讯管理 ============
const qfy_newsList = async (req, res) => {
  try {
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_newsModel.qfy_findPage(qfy_page, qfy_size, String(req.query.kw || '').trim(), '');
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: qfy_data.qfy_total, page: qfy_page, size: qfy_size, list: qfy_data.qfy_list }
    });
  } catch (qfy_err) {
    res.json({ code: 5101, msg: '查询资讯失败：' + qfy_err.message, data: null });
  }
};

const qfy_newsAdd = async (req, res) => {
  try {
    if (!req.body.qfy_title) {
      return res.json({ code: 4004, msg: '资讯标题不能为空', data: null });
    }
    const qfy_id = await qfy_newsModel.qfy_create(req.body);
    res.json({ code: 0, msg: '新增资讯成功', data: { id: qfy_id } });
  } catch (qfy_err) {
    res.json({ code: 5102, msg: '新增资讯失败：' + qfy_err.message, data: null });
  }
};

const qfy_newsUpdate = async (req, res) => {
  try {
    const qfy_rows = await qfy_newsModel.qfy_update(parseInt(req.params.id, 10), req.body);
    if (!qfy_rows) return res.json({ code: 4005, msg: '资讯不存在', data: null });
    res.json({ code: 0, msg: '修改资讯成功', data: { affected: qfy_rows } });
  } catch (qfy_err) {
    res.json({ code: 5103, msg: '修改资讯失败：' + qfy_err.message, data: null });
  }
};

const qfy_newsRemove = async (req, res) => {
  try {
    const qfy_rows = await qfy_newsModel.qfy_remove(parseInt(req.params.id, 10));
    if (!qfy_rows) return res.json({ code: 4006, msg: '资讯不存在', data: null });
    res.json({ code: 0, msg: '删除资讯成功', data: { affected: qfy_rows } });
  } catch (qfy_err) {
    res.json({ code: 5104, msg: '删除资讯失败：' + qfy_err.message, data: null });
  }
};

// ============ 用户管理 ============
const qfy_userList = async (req, res) => {
  try {
    const { qfy_page, qfy_size } = qfy_pager(req);
    const qfy_data = await qfy_userModel.qfy_findPage(qfy_page, qfy_size, String(req.query.kw || '').trim());
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: qfy_data.qfy_total, page: qfy_page, size: qfy_size, list: qfy_data.qfy_list }
    });
  } catch (qfy_err) {
    res.json({ code: 5201, msg: '查询用户失败：' + qfy_err.message, data: null });
  }
};

const qfy_userAdd = async (req, res) => {
  try {
    const qfy_name = String(req.body.qfy_username || '').trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(qfy_name)) {
      return res.json({ code: 4007, msg: '用户名需为 3-16 位字母、数字或下划线', data: null });
    }
    if (!req.body.qfy_password || String(req.body.qfy_password).length < 6) {
      return res.json({ code: 4008, msg: '密码长度至少 6 位', data: null });
    }
    const qfy_exist = await qfy_userModel.qfy_findByUsername(qfy_name);
    if (qfy_exist) return res.json({ code: 4009, msg: '用户名已存在', data: null });

    const qfy_id = await qfy_userModel.qfy_create({
      qfy_username: qfy_name,
      qfy_password: qfy_hashPassword(req.body.qfy_password),
      qfy_nickname: req.body.qfy_nickname || qfy_name,
      qfy_email: req.body.qfy_email || '',
      qfy_role: req.body.qfy_role === 'admin' ? 'admin' : 'user',
      qfy_status: req.body.qfy_status === 0 ? 0 : 1
    });
    res.json({ code: 0, msg: '新增用户成功', data: { id: qfy_id } });
  } catch (qfy_err) {
    res.json({ code: 5202, msg: '新增用户失败：' + qfy_err.message, data: null });
  }
};

const qfy_userUpdate = async (req, res) => {
  try {
    const qfy_id = parseInt(req.params.id, 10);
    const qfy_user = await qfy_userModel.qfy_findById(qfy_id);
    if (!qfy_user) return res.json({ code: 4010, msg: '用户不存在', data: null });

    const qfy_data = { ...req.body };
    if (qfy_data.qfy_password) qfy_data.qfy_password = qfy_hashPassword(qfy_data.qfy_password);
    if (qfy_data.qfy_status !== undefined) qfy_data.qfy_status = Number(qfy_data.qfy_status) === 0 ? 0 : 1;
    const qfy_rows = await qfy_userModel.qfy_update(qfy_id, qfy_data);
    res.json({ code: 0, msg: '修改用户成功', data: { affected: qfy_rows } });
  } catch (qfy_err) {
    res.json({ code: 5203, msg: '修改用户失败：' + qfy_err.message, data: null });
  }
};

const qfy_userRemove = async (req, res) => {
  try {
    const qfy_id = parseInt(req.params.id, 10);
    if (req.qfy_user && req.qfy_user.qfy_id === qfy_id) {
      return res.json({ code: 4011, msg: '不能删除当前登录账号', data: null });
    }
    const qfy_rows = await qfy_userModel.qfy_remove(qfy_id);
    if (!qfy_rows) return res.json({ code: 4012, msg: '用户不存在', data: null });
    res.json({ code: 0, msg: '删除用户成功', data: { affected: qfy_rows } });
  } catch (qfy_err) {
    res.json({ code: 5204, msg: '删除用户失败：' + qfy_err.message, data: null });
  }
};

// ============ 仪表盘统计 ============
const qfy_statOverview = async (req, res) => {
  try {
    const [[qfy_workCount]] = await qfy_pool.query(
      'SELECT COUNT(*) AS qfy_count, IFNULL(SUM(qfy_likes), 0) AS qfy_likes FROM qfy_gallery'
    );
    const [[qfy_newsCount]] = await qfy_pool.query('SELECT COUNT(*) AS qfy_count FROM qfy_news');
    const [[qfy_userCount]] = await qfy_pool.query('SELECT COUNT(*) AS qfy_count FROM qfy_user');
    const [qfy_userTrendRows] = await qfy_pool.query(
      `SELECT DATE_FORMAT(qfy_created_at, '%m-%d') AS qfy_day, COUNT(*) AS qfy_count
         FROM qfy_user WHERE qfy_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY DATE_FORMAT(qfy_created_at, '%m-%d')`
    );
    const [qfy_workTrendRows] = await qfy_pool.query(
      `SELECT DATE_FORMAT(qfy_publish_date, '%m-%d') AS qfy_day, COUNT(*) AS qfy_count
         FROM qfy_gallery WHERE qfy_publish_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY DATE_FORMAT(qfy_publish_date, '%m-%d')`
    );
    const qfy_galleryCategories = await qfy_galleryModel.qfy_statByCategory();
    const qfy_newsCategories = await qfy_newsModel.qfy_statByCategory();

    res.json({
      code: 0,
      msg: '统计成功',
      data: {
        totals: {
          works: qfy_workCount.qfy_count,
          likes: Number(qfy_workCount.qfy_likes),
          news: qfy_newsCount.qfy_count,
          users: qfy_userCount.qfy_count
        },
        galleryCategories: qfy_galleryCategories,
        newsCategories: qfy_newsCategories,
        userTrend: qfy_fillWeek(qfy_userTrendRows, 'user'),
        workTrend: qfy_fillWeek(qfy_workTrendRows, 'work')
      }
    });
  } catch (qfy_err) {
    console.error('统计失败：', qfy_err.message);
    res.json({ code: 5301, msg: '统计失败：' + qfy_err.message, data: null });
  }
};

module.exports = {
  qfy_workList,
  qfy_workAdd,
  qfy_workUpdate,
  qfy_workRemove,
  qfy_newsList,
  qfy_newsAdd,
  qfy_newsUpdate,
  qfy_newsRemove,
  qfy_userList,
  qfy_userAdd,
  qfy_userUpdate,
  qfy_userRemove,
  qfy_statOverview
};
