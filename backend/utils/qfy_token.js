/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const crypto = require('crypto');

// 读取签名密钥（由 app.js 先加载 .env）
function qfy_secret() {
  return process.env.AUTH_SECRET || 'qfy_artworld_course_2026_secret';
}

// Buffer / 字符串转 base64url
function qfy_base64url(qfy_input) {
  return Buffer.from(qfy_input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// 生成 token：base64url(payload).base64url(hmac)
function qfy_signToken(qfy_payload) {
  const qfy_body = qfy_base64url(JSON.stringify(qfy_payload));
  const qfy_sig = crypto
    .createHmac('sha256', qfy_secret())
    .update(qfy_body)
    .digest();
  return qfy_body + '.' + qfy_base64url(qfy_sig);
}

// 校验 token，成功返回 payload，失败返回 null
function qfy_verifyToken(qfy_token) {
  if (!qfy_token || typeof qfy_token !== 'string') return null;
  const qfy_parts = qfy_token.split('.');
  if (qfy_parts.length !== 2) return null;

  const qfy_expected = qfy_base64url(
    crypto.createHmac('sha256', qfy_secret()).update(qfy_parts[0]).digest()
  );
  const qfy_a = Buffer.from(qfy_parts[1]);
  const qfy_b = Buffer.from(qfy_expected);
  if (qfy_a.length !== qfy_b.length) return null;
  if (!crypto.timingSafeEqual(qfy_a, qfy_b)) return null;

  try {
    const qfy_payload = JSON.parse(
      Buffer.from(qfy_parts[0].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
    );
    if (!qfy_payload.qfy_exp || qfy_payload.qfy_exp < Date.now()) return null;
    return qfy_payload;
  } catch (qfy_err) {
    return null;
  }
}

module.exports = { qfy_signToken, qfy_verifyToken };
