/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
说明：项目首页脚本。页面已统一为画世界移动端样式，原先的 Canvas 粒子背景随桌面版封面一并移除，此处仅保留后端健康检查（前端约定：接口数据与错误输出到浏览器控制台）。
*/

fetch('/api/health')
  .then(function (qfy_res) { return qfy_res.json(); })
  .then(function (qfy_data) { console.log('后端健康检查返回：', qfy_data); })
  .catch(function (qfy_err) { console.error('后端健康检查请求失败：', qfy_err); });
