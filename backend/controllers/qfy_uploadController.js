/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
说明：后台图片本地上传。本地环境写入 frontend/images/art；云函数环境文件系统只读，
     改为 base64 存入 qfy_image 表，返回 api/gallery/image/<token> 由接口读取
*/

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const qfy_pool = require('../config/qfy_db');

// 本地图片目录：与作品数据里的相对路径保持一致（images/art/xxx.jpg）
const qfy_dir = path.join(__dirname, '..', '..', 'frontend', 'images', 'art');
// 云函数（Netlify / Lambda）不允许写站点目录
const qfy_isCloud = !!(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

// 云端：优先写入 Netlify Blobs（快），失败再退回数据库 base64
const qfy_keepInCloud = async (qfy_buf, qfy_mime, qfy_ext) => {
  const qfy_token = crypto.randomBytes(16).toString('hex');
  try {
    const { getStore } = require('@netlify/blobs');
    const qfy_store = getStore('qfy_images');
    // 以 base64 文本存储，避免二进制在 Blob/JSON 之间被当成字符串解码而损坏
    await qfy_store.set(qfy_token, qfy_buf.toString('base64'), { metadata: { mime: qfy_mime, ext: qfy_ext } });
    return 'api/gallery/image/' + qfy_token;
  } catch (qfy_blobErr) {
    console.error('Blobs 写入失败，改为入库：', qfy_blobErr.message);
  }
  await qfy_pool.query(
    'INSERT INTO qfy_image (qfy_token, qfy_mime, qfy_data) VALUES (?, ?, ?)',
    [qfy_token, qfy_mime, qfy_buf.toString('base64')]
  );
  return 'api/gallery/image/' + qfy_token;
};

const qfy_saveImage = async (req, res) => {
  try {
    const qfy_base64 = (req.body && req.body.qfy_base64) || '';
    if (!qfy_base64) {
      return res.json({ code: 4001, msg: '没有收到图片数据', data: null });
    }
    const qfy_buf = Buffer.from(qfy_base64, 'base64');
    if (qfy_buf.length > 5 * 1024 * 1024) {
      return res.json({ code: 4002, msg: '图片不能超过 5 MB', data: null });
    }
    const qfy_mime = (req.body.qfy_mime || 'image/jpeg').toLowerCase();
    const qfy_ext = (String(req.body.qfy_name || '').split('.').pop() || 'jpg').toLowerCase();

    // 本地：优先落盘
    if (!qfy_isCloud) {
      try {
        fs.mkdirSync(qfy_dir, { recursive: true });
        const qfy_name = 'qfy_upload_' + Date.now() + '.' + qfy_ext;
        fs.writeFileSync(path.join(qfy_dir, qfy_name), qfy_buf);
        return res.json({ code: 0, msg: '图片上传成功', data: { url: 'images/art/' + qfy_name, store: 'disk' } });
      } catch (qfy_diskErr) {
        console.error('本地写文件失败，改为云端存储：', qfy_diskErr.message);
      }
    }

    const qfy_url = await qfy_keepInCloud(qfy_buf, qfy_mime, qfy_ext);
    res.json({ code: 0, msg: '图片上传成功（云端存储）', data: { url: qfy_url, store: 'cloud' } });
  } catch (qfy_err) {
    res.json({ code: 5005, msg: '图片保存失败：' + qfy_err.message, data: null });
  }
};

module.exports = { qfy_saveImage };
