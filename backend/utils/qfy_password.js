/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const crypto = require('crypto');

// 使用 Node 内置 scrypt 做密码加盐哈希，避免明文存储
function qfy_hashPassword(qfy_plain) {
  const qfy_salt = crypto.randomBytes(16).toString('hex');
  const qfy_hash = crypto.scryptSync(String(qfy_plain), qfy_salt, 64).toString('hex');
  return 'scrypt$' + qfy_salt + '$' + qfy_hash;
}

// 校验密码
function qfy_checkPassword(qfy_plain, qfy_stored) {
  if (!qfy_stored || typeof qfy_stored !== 'string') return false;
  const qfy_parts = qfy_stored.split('$');
  if (qfy_parts.length !== 3 || qfy_parts[0] !== 'scrypt') return false;
  const qfy_hash = crypto.scryptSync(String(qfy_plain), qfy_parts[1], 64).toString('hex');
  const qfy_a = Buffer.from(qfy_hash);
  const qfy_b = Buffer.from(qfy_parts[2]);
  if (qfy_a.length !== qfy_b.length) return false;
  return crypto.timingSafeEqual(qfy_a, qfy_b);
}

module.exports = { qfy_hashPassword, qfy_checkPassword };
