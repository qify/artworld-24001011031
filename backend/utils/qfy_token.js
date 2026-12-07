/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
*/

const crypto = require('crypto');

// 服务端内存中保存 token 与用户 id 的对应关系：Map<token, qfy_id>
const qfy_tokens = new Map();

// 生成 token：32 位随机字符串
function qfy_signToken(qfy_payload) {
  const qfy_token = crypto.randomBytes(24).toString('hex');
  qfy_tokens.set(qfy_token, qfy_payload.qfy_id);
  return qfy_token;
}

// 校验 token：存在即有效，返回 { qfy_id }
function qfy_verifyToken(qfy_token) {
  if (!qfy_token || typeof qfy_token !== 'string') return null;
  const qfy_id = qfy_tokens.get(qfy_token);
  if (!qfy_id) return null;
  return { qfy_id: qfy_id };
}

module.exports = { qfy_signToken, qfy_verifyToken };
