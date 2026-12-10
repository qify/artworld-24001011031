/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
说明：Netlify Functions 入口，用 serverless-http 把现有 Express 应用包装成云函数，
     前端所有 /api/* 请求经 netlify.toml 重定向到本函数处理，后端代码逻辑不变。
*/

const serverless = require('serverless-http');
const qfy_app = require('../../backend/app');

// 去掉 Netlify 的函数前缀 /.netlify/functions，还原成 /api/xxx 交给 Express 路由
exports.handler = serverless(qfy_app, { basePath: '/.netlify/functions' });
