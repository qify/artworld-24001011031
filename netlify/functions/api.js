/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-13 | 大模型：DeepSeek-V4.1-Flash
说明：Netlify Functions 入口，用 serverless-http 把现有 Express 应用包装成云函数，
     前端所有 /api/* 请求经 netlify.toml 重定向到本函数处理，后端代码逻辑不变。
*/

const serverless = require('serverless-http');
const qfy_app = require('../../backend/app');

// Netlify 重写后到达函数的路径前缀，例如 /.netlify/functions/api/api/gallery
const qfy_prefix = '/.netlify/functions/api';

// binary 选项让图片等二进制响应按 base64 返回，否则会被当成文本导致图片损坏
const qfy_handler = serverless(qfy_app, { binary: ['image/*'] });

// 去掉函数前缀，还原成应用真实路径（/api/... 或 /api-docs）
function qfy_strip(qfy_value) {
  if (typeof qfy_value !== 'string') return qfy_value;
  if (!qfy_value.startsWith(qfy_prefix)) return qfy_value;
  return qfy_value.slice(qfy_prefix.length) || '/';
}

exports.handler = (qfy_event, qfy_context) => {
  qfy_event.path = qfy_strip(qfy_event.path);
  qfy_event.rawUrl = qfy_strip(qfy_event.rawUrl);
  return qfy_handler(qfy_event, qfy_context);
};
