/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-13 | 大模型：DeepSeek-V4.1-Flash
*/

const crypto = require('crypto');

// 签名密钥：本地可缺省，云托管（Netlify 函数多实例）时由环境变量注入
const qfy_secret = process.env.QFY_TOKEN_SECRET || 'qifangyuan-24001011031-artworld';

// token 有效期：7 天（毫秒）
const qfy_maxAge = 7 * 24 * 60 * 60 * 1000;

// 生成签名：对 payload 做 HMAC-SHA256，避免把用户信息直接暴露又无需服务端存会话
function qfy_signature(qfy_body) {
  return crypto.createHmac('sha256', qfy_secret).update(qfy_body).digest('base64url');
}

// 生成 token：payload 与签名用「.」连接，无状态，多实例部署下同样可校验
function qfy_signToken(qfy_payload) {
  const qfy_body = Buffer.from(JSON.stringify({
    qfy_id: qfy_payload.qfy_id,
    qfy_exp: Date.now() + qfy_maxAge
  })).toString('base64url');
  return qfy_body + '.' + qfy_signature(qfy_body);
}

// 校验 token：签名不一致或已过期都返回 null
function qfy_verifyToken(qfy_token) {
  if (!qfy_token || typeof qfy_token !== 'string') return null;
  const qfy_parts = qfy_token.split('.');
  if (qfy_parts.length !== 2) return null;

  const qfy_body = qfy_parts[0];
  const qfy_expect = qfy_signature(qfy_body);
  const qfy_actual = qfy_parts[1];
  if (qfy_expect.length !== qfy_actual.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(qfy_expect), Buffer.from(qfy_actual))) return null;

  try {
    const qfy_data = JSON.parse(Buffer.from(qfy_body, 'base64url').toString('utf8'));
    if (!qfy_data.qfy_id || Number(qfy_data.qfy_exp) < Date.now()) return null;
    return { qfy_id: qfy_data.qfy_id };
  } catch (qfy_err) {
    return null;
  }
}

module.exports = { qfy_signToken, qfy_verifyToken };
