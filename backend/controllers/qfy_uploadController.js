/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
说明：后台图片本地上传，保存到 frontend/images/art，返回可直接写入 qfy_image_url 的相对路径
*/

const fs = require('fs');
const path = require('path');

// 与作品数据里的相对路径保持一致：images/art/xxx.jpg
const qfy_dir = path.join(__dirname, '..', '..', 'frontend', 'images', 'art');

const qfy_saveImage = (req, res) => {
  try {
    if (!req.file) {
      return res.json({ code: 4001, msg: '没有收到图片文件', data: null });
    }
    fs.mkdirSync(qfy_dir, { recursive: true });
    const qfy_ext = (req.file.originalname.split('.').pop() || 'jpg').toLowerCase();
    const qfy_name = 'qfy_upload_' + Date.now() + '.' + qfy_ext;
    fs.writeFileSync(path.join(qfy_dir, qfy_name), req.file.buffer);
    res.json({ code: 0, msg: '图片上传成功', data: { url: 'images/art/' + qfy_name } });
  } catch (qfy_err) {
    res.json({
      code: 5005,
      msg: '图片保存失败：' + qfy_err.message + '（云端函数不允许写文件，请在本地 8031 环境上传）',
      data: null
    });
  }
};

module.exports = { qfy_saveImage };
