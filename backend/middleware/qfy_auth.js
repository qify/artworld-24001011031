/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

const { qfy_verifyToken } = require('../utils/qfy_token');
const qfy_userModel = require('../models/qfy_userModel');

// 从请求头解析 token
function qfy_readToken(req) {
  const qfy_header = req.headers.authorization || '';
  if (qfy_header.startsWith('Bearer ')) return qfy_header.slice(7).trim();
  return req.headers['x-qfy-token'] || '';
}

// 登录鉴权：未登录或 token 无效统一返回 401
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

// 后台接口鉴权：先校验登录（未登录 401），再校验角色（非管理员 403）
async function qfy_adminAuth(req, res, next) {
  qfy_auth(req, res, () => {
    if (!req.qfy_user || req.qfy_user.qfy_role !== 'admin') {
      return res.status(403).json({ code: 403, msg: '无权限：该接口仅管理员可访问', data: null });
    }
    next();
  });
}

module.exports = { qfy_auth, qfy_adminAuth };
