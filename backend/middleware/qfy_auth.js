/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const { qfy_verifyToken } = require('../utils/qfy_token');
const qfy_userModel = require('../models/qfy_userModel');

// 从请求头解析 token
function qfy_readToken(req) {
  const qfy_header = req.headers.authorization || '';
  if (qfy_header.startsWith('Bearer ')) return qfy_header.slice(7).trim();
  return req.headers['x-qfy-token'] || '';
}

// 登录鉴权：未登录或 token 失效统一返回 401
async function qfy_auth(req, res, next) {
  const qfy_payload = qfy_verifyToken(qfy_readToken(req));
  if (!qfy_payload) {
    return res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }

  try {
    const qfy_user = await qfy_userModel.qfy_findById(qfy_payload.qfy_id);
    if (!qfy_user || qfy_user.qfy_status !== 1) {
      return res.status(401).json({ code: 401, msg: '账号不存在或已被禁用', data: null });
    }
    req.qfy_user = qfy_user;
    next();
  } catch (qfy_err) {
    res.status(500).json({ code: 5001, msg: '鉴权失败：' + qfy_err.message, data: null });
  }
}

// 管理员鉴权：在登录鉴权基础上校验角色
async function qfy_adminAuth(req, res, next) {
  const qfy_payload = qfy_verifyToken(qfy_readToken(req));
  if (!qfy_payload) {
    return res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }

  try {
    const qfy_user = await qfy_userModel.qfy_findById(qfy_payload.qfy_id);
    if (!qfy_user || qfy_user.qfy_status !== 1) {
      return res.status(401).json({ code: 401, msg: '账号不存在或已被禁用', data: null });
    }
    if (qfy_user.qfy_role !== 'admin') {
      return res.status(403).json({ code: 403, msg: '无后台管理权限', data: null });
    }
    req.qfy_user = qfy_user;
    next();
  } catch (qfy_err) {
    res.status(500).json({ code: 5001, msg: '鉴权失败：' + qfy_err.message, data: null });
  }
}

module.exports = { qfy_auth, qfy_adminAuth };
