/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_userModel = require('../models/qfy_userModel');
const { qfy_hashPassword, qfy_checkPassword } = require('../utils/qfy_password');
const { qfy_signToken } = require('../utils/qfy_token');

// 去掉密码字段，返回安全用户信息
function qfy_safeUser(qfy_user) {
  if (!qfy_user) return null;
  const { qfy_password, ...qfy_rest } = qfy_user;
  return qfy_rest;
}

// POST /api/user/register 注册
const qfy_register = async (req, res) => {
  try {
    const { username, password, nickname, email } = req.body;
    const qfy_name = String(username || '').trim();
    const qfy_pwd = String(password || '');

    if (!/^[A-Za-z0-9_]{3,16}$/.test(qfy_name)) {
      return res.json({ code: 4001, msg: '用户名需为 3-16 位字母、数字或下划线', data: null });
    }
    if (qfy_pwd.length < 6 || qfy_pwd.length > 20) {
      return res.json({ code: 4002, msg: '密码长度需为 6-20 位', data: null });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.json({ code: 4003, msg: '邮箱格式不正确', data: null });
    }

    const qfy_exist = await qfy_userModel.qfy_findByUsername(qfy_name);
    if (qfy_exist) {
      return res.json({ code: 4004, msg: '用户名已存在，请更换', data: null });
    }

    const qfy_id = await qfy_userModel.qfy_create({
      qfy_username: qfy_name,
      qfy_password: qfy_hashPassword(qfy_pwd),
      qfy_nickname: nickname || qfy_name,
      qfy_email: email || ''
    });

    const qfy_user = await qfy_userModel.qfy_findById(qfy_id);
    res.json({ code: 0, msg: '注册成功', data: { user: qfy_safeUser(qfy_user) } });
  } catch (qfy_err) {
    console.error('注册失败：', qfy_err.message);
    res.json({ code: 4101, msg: '注册失败：' + qfy_err.message, data: null });
  }
};

// POST /api/user/login 登录
const qfy_login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const qfy_user = await qfy_userModel.qfy_findByUsername(String(username || '').trim());

    if (!qfy_user || !qfy_checkPassword(String(password || ''), qfy_user.qfy_password)) {
      return res.json({ code: 4011, msg: '用户名或密码错误', data: null });
    }
    if (qfy_user.qfy_status !== 1) {
      return res.json({ code: 4012, msg: '账号已被禁用，请联系管理员', data: null });
    }

    const qfy_token = qfy_signToken({
      qfy_id: qfy_user.qfy_id,
      qfy_username: qfy_user.qfy_username,
      qfy_role: qfy_user.qfy_role,
      qfy_exp: Date.now() + 7 * 24 * 3600 * 1000
    });

    console.log('用户登录成功：', qfy_user.qfy_username, '角色：', qfy_user.qfy_role);
    res.json({
      code: 0,
      msg: '登录成功',
      data: { token: qfy_token, user: qfy_safeUser(qfy_user) }
    });
  } catch (qfy_err) {
    console.error('登录失败：', qfy_err.message);
    res.json({ code: 4111, msg: '登录失败：' + qfy_err.message, data: null });
  }
};

// GET /api/user/profile 当前登录用户
const qfy_profile = async (req, res) => {
  res.json({ code: 0, msg: '查询成功', data: { user: qfy_safeUser(req.qfy_user) } });
};

module.exports = { qfy_register, qfy_login, qfy_profile };
