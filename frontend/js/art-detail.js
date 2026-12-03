/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

// 收藏数据保存在 localStorage，刷新后仍保留
const qfy_favKey = 'qfy_fav_ids';
const qfy_id = parseInt(new URLSearchParams(location.search).get('id'), 10);
const qfy_main = document.getElementById('qfy_detail_main');

function qfy_getFavIds() {
  try {
    const qfy_list = JSON.parse(localStorage.getItem(qfy_favKey) || '[]');
    return Array.isArray(qfy_list) ? qfy_list : [];
  } catch (qfy_err) {
    return [];
  }
}

function qfy_setFav(qfy_workId, qfy_add) {
  let qfy_list = qfy_getFavIds();
  if (qfy_add) {
    if (!qfy_list.includes(qfy_workId)) qfy_list.push(qfy_workId);
  } else {
    qfy_list = qfy_list.filter((qfy_item) => qfy_item !== qfy_workId);
  }
  localStorage.setItem(qfy_favKey, JSON.stringify(qfy_list));
  console.log('收藏列表已更新：', qfy_list);
  return qfy_list;
}

// 渲染详情
function qfy_renderDetail(qfy_data) {
  const qfy_item = qfy_data.item;
  const qfy_related = qfy_data.related || [];
  const qfy_faved = qfy_getFavIds().includes(qfy_item.qfy_id);
  document.title = '画世界 - ' + qfy_item.qfy_title;

  qfy_main.innerHTML =
    '<div class="qfy_detail_cover" id="qfy_detail_cover"></div>'
    + '<section class="qfy_detail_body">'
    + '  <h2 class="qfy_detail_title"></h2>'
    + '  <div class="qfy_detail_meta">'
    + '    <span class="qfy_tag"></span>'
    + '    <span class="qfy_detail_author"></span>'
    + '    <span class="qfy_detail_date"></span>'
    + '    <span class="qfy_detail_like"></span>'
    + '  </div>'
    + '  <p class="qfy_detail_text"></p>'
    + '  <div class="qfy_detail_actions">'
    + '    <button class="qfy_btn qfy_btn_ghost" id="qfy_detail_back" type="button">返回列表</button>'
    + '    <button class="qfy_btn" id="qfy_detail_fav" type="button"></button>'
    + '  </div>'
    + '  <div class="qfy_gap"></div>'
    + '  <div class="qfy_card_block">'
    + '    <h3 class="qfy_sec_title">分类推荐<span class="qfy_sec_sub">同分类作品</span></h3>'
    + '    <div class="qfy_detail_related" id="qfy_detail_related"></div>'
    + '  </div>'
    + '  <p class="qfy_detail_tip">数据来源：GET /api/gallery/detail?id=' + qfy_item.qfy_id + '</p>'
    + '</section>';

  document.getElementById('qfy_detail_cover').style.backgroundImage = 'url(' + qfy_item.qfy_image_url + ')';
  qfy_main.querySelector('.qfy_detail_title').textContent = qfy_item.qfy_title;
  qfy_main.querySelector('.qfy_tag').textContent = qfy_item.qfy_category;
  qfy_main.querySelector('.qfy_detail_author').textContent = '作者：' + (qfy_item.qfy_author || '画世界');
  qfy_main.querySelector('.qfy_detail_date').textContent = '发布：' + qfy_item.qfy_publish_date;
  qfy_main.querySelector('.qfy_detail_like').textContent = '♡ ' + (qfy_item.qfy_likes || 0);
  qfy_main.querySelector('.qfy_detail_text').textContent =
    (qfy_item.qfy_description || '作者还没有填写创作说明。')
    + ' 该作品收录于「' + qfy_item.qfy_category + '」分类，详情页比列表页额外展示作者、发布日期、点赞数与同分类推荐。';

  const qfy_favBtn = document.getElementById('qfy_detail_fav');
  qfy_favBtn.textContent = qfy_faved ? '已收藏' : '收藏作品';
  if (qfy_faved) qfy_favBtn.classList.add('qfy_fav_active');
  qfy_favBtn.addEventListener('click', () => {
    const qfy_now = !qfy_getFavIds().includes(qfy_item.qfy_id);
    const qfy_list = qfy_setFav(qfy_item.qfy_id, qfy_now);
    qfy_favBtn.textContent = qfy_list.includes(qfy_item.qfy_id) ? '已收藏' : '收藏作品';
    qfy_favBtn.classList.toggle('qfy_fav_active', qfy_now);
  });

  document.getElementById('qfy_detail_back').addEventListener('click', () => {
    if (history.length > 1) history.back();
    else window.location.href = 'art-index.html';
  });

  const qfy_relatedWrap = document.getElementById('qfy_detail_related');
  if (!qfy_related.length) {
    qfy_relatedWrap.innerHTML = '<p class="qfy_empty">暂无同分类推荐</p>';
  } else {
    qfy_related.forEach((qfy_rel) => {
      const qfy_link = document.createElement('a');
      qfy_link.className = 'qfy_related_card';
      qfy_link.href = 'art-detail.html?id=' + qfy_rel.qfy_id;
      qfy_link.innerHTML = '<div class="qfy_related_cover"></div><p class="qfy_related_name"></p>';
      qfy_link.querySelector('.qfy_related_cover').style.backgroundImage = 'url(' + qfy_rel.qfy_image_url + ')';
      qfy_link.querySelector('.qfy_related_name').textContent = qfy_rel.qfy_title;
      qfy_relatedWrap.appendChild(qfy_link);
    });
  }
}

// 加载详情数据
async function qfy_loadDetail() {
  if (!qfy_id) {
    qfy_main.innerHTML = '<p class="qfy_empty">缺少作品 id，请从列表页进入</p>';
    return;
  }
  try {
    const qfy_resp = await fetch('/api/gallery/detail?id=' + qfy_id);
    const qfy_data = await qfy_resp.json();
    console.log('作品详情接口返回：', qfy_data);
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
    qfy_renderDetail(qfy_data.data);
  } catch (qfy_err) {
    console.error('加载作品详情失败：', qfy_err.message);
    qfy_main.innerHTML = '<p class="qfy_empty">加载失败：' + qfy_err.message + '</p>';
  }
}

qfy_loadDetail();
