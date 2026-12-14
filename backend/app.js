/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-11-19 | 大模型：Trae 专有大模型
*/

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const qfy_app = express();

// 开放全部跨域访问（仅用于课程作业）
qfy_app.use(cors());

// 云函数环境（Netlify Functions）传入的请求体是 Buffer，先归一化成对象，再交给后续解析
qfy_app.use((req, res, next) => {
  if (Buffer.isBuffer(req.body)) {
    try {
      req.body = JSON.parse(req.body.toString('utf8'));
    } catch (qfy_err) {
      req.body = {};
    }
  }
  next();
});

qfy_app.use(express.json({ limit: '8mb' }));
qfy_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源目录
qfy_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 接口文档：Swagger UI（/api-docs），并暴露原始 OpenAPI JSON（/api-docs.json）
const qfy_swagger = require('./qfy_swagger');
qfy_app.get('/api-docs.json', (req, res) => res.json(qfy_swagger.qfy_doc));
qfy_app.use('/api-docs', qfy_swagger.qfy_ui.serve, qfy_swagger.qfy_ui.setup(qfy_swagger.qfy_doc, {
  customSiteTitle: '画世界 · 接口文档',
  swaggerOptions: { docExpansion: 'list', defaultModelsExpandDepth: 0, tryItOutEnabled: true }
}));
// 详细模式：默认展开全部接口的参数与响应，便于截图留证
qfy_app.use('/api-docs-full', qfy_swagger.qfy_ui.serve, qfy_swagger.qfy_ui.setup(qfy_swagger.qfy_doc, {
  customSiteTitle: '画世界 · 接口文档（详细）',
  swaggerOptions: { docExpansion: 'full', defaultModelsExpandDepth: 0, tryItOutEnabled: true }
}));

// 接口路由：统一 /api 前缀
qfy_app.use('/api', require('./routes/qfy_health'));
qfy_app.use('/api/db', require('./routes/qfy_db'));
qfy_app.use('/api/user', require('./routes/qfy_user'));
qfy_app.use('/api/news', require('./routes/qfy_news'));
qfy_app.use('/api/gallery', require('./routes/qfy_gallery'));
qfy_app.use('/api/comment', require('./routes/qfy_comment'));
qfy_app.use('/api/admin', require('./routes/qfy_admin'));
qfy_app.use('/api/ai', require('./routes/qfy_ai'));
qfy_app.use('/api/service', require('./routes/qfy_service'));
qfy_app.use('/api/kb', require('./routes/qfy_kb'));
qfy_app.use('/api/vision', require('./routes/qfy_vision'));
qfy_app.use('/api/asr', require('./routes/qfy_asr'));

// 端口：本地固定 8031，云托管（Netlify Functions 等）时由平台注入
const qfy_PORT = process.env.PORT || 8031;

// 直接运行（node app.js / npm start）时才监听端口；
// 被 Netlify Functions 引入时只导出 app，由函数负责请求分发
if (require.main === module) {
  qfy_app.listen(qfy_PORT, '0.0.0.0', () => {
    console.log(`qfy server running at http://localhost:${qfy_PORT}`);
  });
}

module.exports = qfy_app;
