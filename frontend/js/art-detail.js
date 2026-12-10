/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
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

// 渲染详情（版式按参考图：通栏大图 + 正文 + 互动 + 评论空态 + 推荐）
function qfy_renderDetail(qfy_data) {
  const qfy_item = qfy_data.item;
  const qfy_related = qfy_data.related || [];
  const qfy_faved = qfy_getFavIds().includes(qfy_item.qfy_id);
  document.title = '画世界 - ' + qfy_item.qfy_title;
  document.getElementById('qfy_dt_name').textContent = qfy_item.qfy_author || '画世界';

  qfy_main.innerHTML =
    '<img class="qfy_dt_cover" id="qfy_dt_cover" alt="">'
    + '<section class="qfy_dt_body">'
    + '<p class="qfy_dt_title"></p>'
    + '<p class="qfy_dt_text"></p>'
    + '<p class="qfy_dt_heat">'
    + '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4c3.3 4.2 5.4 6.9 5.4 10.1a5.4 5.4 0 0 1-10.8 0c0-1.6.5-2.9 1.7-4.5.4 1.7 1.3 2.7 2.5 3.2-.7-2.8.1-5.6 1.2-8.8z"/></svg>'
    + '<b class="qfy_dt_heat_num"></b> 热度</p>'
    + '<span class="qfy_dt_tag"></span>'
    + '<p class="qfy_dt_date"></p>'
    + '<div class="qfy_dt_split"></div>'
    + '<div class="qfy_dt_comments" id="qfy_dt_comments"><p class="qfy_empty">评论加载中…</p></div>'
    + '<div class="qfy_dt_relwrap"><h3 class="qfy_dt_sec">同分类推荐</h3>'
    + '<div class="qfy_dt_related" id="qfy_detail_related"></div></div>'
    + '<p class="qfy_detail_tip">数据来源：GET /api/gallery/detail?id=' + qfy_item.qfy_id + '</p>'
    + '</section>';

  const qfy_cover = document.getElementById('qfy_dt_cover');
  qfy_cover.src = qfy_item.qfy_image_url;
  qfy_cover.alt = qfy_item.qfy_title;
  qfy_main.querySelector('.qfy_dt_title').textContent = qfy_item.qfy_title;
  qfy_main.querySelector('.qfy_dt_text').textContent = qfy_item.qfy_description || '作者还没有填写创作说明。';
  qfy_main.querySelector('.qfy_dt_heat_num').textContent = qfy_item.qfy_likes || 0;
  qfy_main.querySelector('.qfy_dt_tag').textContent = qfy_item.qfy_category;
  qfy_main.querySelector('.qfy_dt_date').textContent =
    (qfy_item.qfy_publish_date || '') + ' · 作者 ' + (qfy_item.qfy_author || '画世界');

  document.getElementById('qfy_dt_like').textContent = qfy_item.qfy_likes || 0;

  // 底部爱心 = 收藏切换（收藏记录仍保存在 localStorage）
  const qfy_favBtn = document.getElementById('qfy_detail_fav');
  qfy_favBtn.classList.toggle('qfy_dt_faved', qfy_faved);
  qfy_favBtn.addEventListener('click', () => {
    const qfy_now = !qfy_getFavIds().includes(qfy_item.qfy_id);
    qfy_setFav(qfy_item.qfy_id, qfy_now);
    qfy_favBtn.classList.toggle('qfy_dt_faved', qfy_now);
  });

  document.getElementById('qfy_dt_back').addEventListener('click', () => {
    if (history.length > 1) history.back();
    else window.location.href = 'index.html';
  });

  // 底部评论输入框：回车发表
  const qfy_input = document.getElementById('qfy_dt_input');
  qfy_input.addEventListener('keydown', (qfy_event) => {
    if (qfy_event.key === 'Enter') qfy_sendComment();
  });

  qfy_loadComments();

  const qfy_relatedWrap = document.getElementById('qfy_detail_related');
  if (!qfy_related.length) {
    qfy_relatedWrap.innerHTML = '<p class="qfy_empty">暂无同分类推荐</p>';
  } else {
    qfy_related.forEach((qfy_rel) => {
      const qfy_link = document.createElement('a');
      qfy_link.className = 'qfy_dt_rel';
      qfy_link.href = 'art-detail.html?id=' + qfy_rel.qfy_id;
      qfy_link.innerHTML = '<div class="qfy_dt_rel_img"></div><p class="qfy_dt_rel_name"></p>';
      qfy_link.querySelector('.qfy_dt_rel_img').style.backgroundImage = 'url(' + qfy_rel.qfy_image_url + ')';
      qfy_link.querySelector('.qfy_dt_rel_name').textContent = qfy_rel.qfy_title;
      qfy_relatedWrap.appendChild(qfy_link);
    });
  }
}

// 评论空态（无评论时展示，与参考图一致：小画师在画架前作画 + 暂无评论）
const qfy_emptyCommentHTML =
  '<div class="qfy_dt_empty">'
  + '<svg class="qfy_dt_empty_img" viewBox="0 0 140 90" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
  + '<rect x="72" y="14" width="46" height="40" rx="2"/>'
  + '<path d="M74 46c4-7 7-4 9-9 2-4 5-3 6 2 2 6 5 8 10 8"/>'
  + '<circle cx="84" cy="24" r="2.2"/>'
  + '<path d="M72 14L62 78"/>'
  + '<path d="M118 14l10 64"/>'
  + '<path d="M95 54v24"/>'
  + '<path d="M20 78c-4-10-5-20-1-28 3-6 8-9 14-9 9 0 14 5 15 13 1 8-1 16-4 24z"/>'
  + '<path d="M27 46l-3-13 9 9"/>'
  + '<path d="M41 43l4-12 5 11"/>'
  + '<circle cx="35" cy="57" r="1.8" fill="currentColor" stroke="none"/>'
  + '<path d="M48 64c6-2 11-6 14-11"/>'
  + '<path d="M61 52l10-13"/>'
  + '<path d="M70 40l4-5 2.5 3.5-4 4z" fill="currentColor" stroke="none"/>'
  + '</svg>'
  + '<span>暂无评论</span></div>';

// 加载并渲染评论列表（GET /api/comment?gallery_id=）
async function qfy_loadComments() {
  const qfy_wrap = document.getElementById('qfy_dt_comments');
  if (!qfy_wrap) return;
  try {
    const qfy_resp = await fetch('/api/comment?gallery_id=' + qfy_id);
    const qfy_data = await qfy_resp.json();
    console.log('评论列表接口返回：', qfy_data);
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
    const qfy_list = (qfy_data.data && qfy_data.data.list) || [];
    if (!qfy_list.length) {
      qfy_wrap.innerHTML = qfy_emptyCommentHTML;
      return;
    }
    qfy_wrap.innerHTML = '';
    qfy_list.forEach((qfy_cmt) => {
      const qfy_item = document.createElement('div');
      qfy_item.className = 'qfy_dt_cmt';
      qfy_item.innerHTML =
        '<span class="qfy_dt_cmt_avatar"></span>'
        + '<div class="qfy_dt_cmt_main">'
        + '<p class="qfy_dt_cmt_name"></p>'
        + '<p class="qfy_dt_cmt_text"></p>'
        + '<span class="qfy_dt_cmt_time"></span>'
        + '</div>';
      qfy_item.querySelector('.qfy_dt_cmt_name').textContent =
        qfy_cmt.qfy_nickname || qfy_cmt.qfy_username || '画友';
      qfy_item.querySelector('.qfy_dt_cmt_text').textContent = qfy_cmt.qfy_content;
      qfy_item.querySelector('.qfy_dt_cmt_time').textContent = qfy_cmt.qfy_created_at;
      qfy_wrap.appendChild(qfy_item);
    });
  } catch (qfy_err) {
    console.error('加载评论失败：', qfy_err.message);
    qfy_wrap.innerHTML = '<p class="qfy_empty">评论加载失败：' + qfy_err.message + '</p>';
  }
}

// 发表评论（需登录，未登录跳登录页）
async function qfy_sendComment() {
  const qfy_input = document.getElementById('qfy_dt_input');
  const qfy_text = qfy_input.value.trim();
  if (!qfy_text) return;
  const qfy_token = localStorage.getItem('qfy_token');
  if (!qfy_token) {
    alert('评论前请先登录');
    window.location.href = 'login.html';
    return;
  }
  try {
    const qfy_resp = await fetch('/api/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + qfy_token },
      body: JSON.stringify({ gallery_id: qfy_id, content: qfy_text })
    });
    const qfy_data = await qfy_resp.json();
    console.log('发表评论接口返回：', qfy_data);
    if (qfy_resp.status === 401 || qfy_data.code === 401) {
      alert('登录已过期，请重新登录后再评论');
      window.location.href = 'login.html';
      return;
    }
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
    qfy_input.value = '';
    qfy_loadComments();
  } catch (qfy_err) {
    console.error('发表评论失败：', qfy_err.message);
    alert('发表失败：' + qfy_err.message);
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
