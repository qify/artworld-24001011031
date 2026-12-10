/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-11-27 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_state = { list: [], category: '全部' };

// 动态卡片底部三个线性图标：礼物 / 评论 / 点赞（内联 SVG，无外部依赖）
const qfy_iconGift = '<svg class="qfy_post_ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
  + '<rect x="5" y="9.2" width="14" height="10.8" rx="1.6"/>'
  + '<path d="M6.2 9.2a2.9 2.9 0 0 1 5.8 0"/>'
  + '<path d="M12 9.2a2.9 2.9 0 0 1 5.8 0"/>'
  + '<path d="M12 9.2v6"/>'
  + '</svg>';
const qfy_iconComment = '<svg class="qfy_post_ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
  + '<path d="M6.6 5.4h10.8a1.9 1.9 0 0 1 1.9 1.9v7.4a1.9 1.9 0 0 1-1.9 1.9h-9L4.7 19.4V7.3a1.9 1.9 0 0 1 1.9-1.9z"/>'
  + '<path d="M8.2 9.6h7.4"/>'
  + '<path d="M8.2 12.6h5"/>'
  + '</svg>';
const qfy_iconHeart = '<svg class="qfy_post_ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
  + '<path d="M12 20.1c-1.5-1-7.9-5.5-7.9-10.4a4.4 4.4 0 0 1 7.9-2.4 4.4 4.4 0 0 1 7.9 2.4c0 4.9-6.4 9.4-7.9 10.4z"/>'
  + '</svg>';

// 收藏记录：与详情页共用同一个 localStorage 键，首页点心形即可收藏/取消
const qfy_favKey = 'qfy_fav_ids';

function qfy_favIds() {
  try {
    const qfy_list = JSON.parse(localStorage.getItem(qfy_favKey) || '[]');
    return Array.isArray(qfy_list) ? qfy_list : [];
  } catch (qfy_err) {
    return [];
  }
}

function qfy_toggleFav(qfy_workId) {
  let qfy_list = qfy_favIds();
  const qfy_added = !qfy_list.includes(qfy_workId);
  if (qfy_added) qfy_list.push(qfy_workId);
  else qfy_list = qfy_list.filter((qfy_item) => qfy_item !== qfy_workId);
  localStorage.setItem(qfy_favKey, JSON.stringify(qfy_list));
  console.log('收藏列表已更新：', qfy_list);
  return qfy_added;
}

// 加载作品数据（来自数据库 qfy_gallery）
async function qfy_loadGallery() {
  try {
    const qfy_resp = await fetch('/api/gallery');
    const qfy_data = await qfy_resp.json();
    console.log('画世界作品接口返回：', qfy_data);
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
    qfy_state.list = qfy_data.data.list || [];
    qfy_renderWaterfall();
    qfy_renderFeed();
    qfy_renderSearchResult(qfy_state.list);
  } catch (qfy_err) {
    console.error('加载作品失败：', qfy_err);
    const qfy_hint = document.getElementById('qfy_art_hint');
    if (qfy_hint) qfy_hint.textContent = '作品加载失败：' + qfy_err.message + '（请通过 http://localhost:8031 访问）';
  }
}

// 读取图片原始宽高比（高/宽），用于瀑布流分列与高度预估
function qfy_measure(src) {
  return new Promise((qfy_resolve) => {
    const qfy_img = new Image();
    qfy_img.onload = () => qfy_resolve(qfy_img.naturalHeight / qfy_img.naturalWidth || 1.2);
    qfy_img.onerror = () => qfy_resolve(1.2);
    qfy_img.src = src;
  });
}

// 发现页瀑布流：双列、图片按原图比例完整展示，不裁剪
async function qfy_renderWaterfall() {
  const qfy_wrap = document.getElementById('qfy_waterfall');
  if (!qfy_wrap) return;

  const qfy_list = qfy_state.category === '全部'
    ? qfy_state.list
    : qfy_state.list.filter((qfy_item) => qfy_item.qfy_category === qfy_state.category);

  const qfy_hint = document.getElementById('qfy_art_hint');
  if (qfy_hint) qfy_hint.textContent = qfy_list.length ? '' : '「' + qfy_state.category + '」分类暂无作品';

  const qfy_cols = [document.createElement('div'), document.createElement('div')];
  qfy_cols.forEach((qfy_col) => {
    qfy_col.className = 'qfy_waterfall_col';
    qfy_col.innerHTML = '';
  });
  qfy_wrap.innerHTML = '';
  qfy_cols.forEach((qfy_col) => qfy_wrap.appendChild(qfy_col));

  const qfy_colWidth = (qfy_wrap.clientWidth - 10) / 2 || 220;
  const qfy_colHeights = [0, 0];

  for (const qfy_item of qfy_list) {
    const qfy_card = document.createElement('article');
    qfy_card.className = 'qfy_work_card';

    const qfy_cover = document.createElement('img');
    qfy_cover.className = 'qfy_work_cover';
    qfy_cover.src = qfy_item.qfy_image_url;
    qfy_cover.alt = qfy_item.qfy_title;
    qfy_cover.loading = 'lazy';

    const qfy_info = document.createElement('div');
    qfy_info.className = 'qfy_work_info';
    qfy_info.innerHTML =
      '<p class="qfy_work_title"></p>'
      + '<div class="qfy_work_foot">'
      + '<span class="qfy_work_avatar"></span>'
      + '<span class="qfy_work_author"></span>'
      + '<span class="qfy_work_like">' + qfy_iconHeart + '<em class="qfy_work_count"></em></span>'
      + '</div>';
    qfy_info.querySelector('.qfy_work_title').textContent = qfy_item.qfy_title;
    qfy_info.querySelector('.qfy_work_author').textContent = qfy_item.qfy_author || '画世界';

    // 发现页爱心：点击收藏变红，与首页/详情页共用同一份收藏数据
    const qfy_like = qfy_info.querySelector('.qfy_work_like');
    qfy_like.querySelector('.qfy_work_count').textContent = qfy_item.qfy_likes || 0;
    qfy_like.classList.toggle('qfy_work_liked', qfy_favIds().includes(qfy_item.qfy_id));
    qfy_like.addEventListener('click', (qfy_event) => {
      qfy_event.stopPropagation();
      const qfy_added = qfy_toggleFav(qfy_item.qfy_id);
      qfy_like.classList.toggle('qfy_work_liked', qfy_added);
    });

    qfy_card.appendChild(qfy_cover);
    qfy_card.appendChild(qfy_info);
    qfy_card.addEventListener('click', () => {
      window.location.href = 'art-detail.html?id=' + qfy_item.qfy_id;
    });

    // 放到当前更矮的一列，保持两列高度接近
    const qfy_target = qfy_colHeights[0] <= qfy_colHeights[1] ? 0 : 1;
    qfy_cols[qfy_target].appendChild(qfy_card);

    const qfy_ratio = await qfy_measure(qfy_item.qfy_image_url);
    // 竖长图加“长图”角标，与参考图一致
    if (qfy_ratio > 2.1) {
      const qfy_tag = document.createElement('span');
      qfy_tag.className = 'qfy_work_tag';
      qfy_tag.textContent = '长图';
      qfy_card.appendChild(qfy_tag);
    }
    qfy_colHeights[qfy_target] += qfy_colWidth * qfy_ratio + 66;
  }
}

// 首页动态流
function qfy_renderFeed() {
  const qfy_wrap = document.getElementById('qfy_feed_posts');
  if (!qfy_wrap) return;

  const qfy_times = ['2 小时前', '昨天 23:41', '昨天 20:18', '10-12', '10-08', '09-28'];
  qfy_wrap.innerHTML = '';

  qfy_state.list.slice(0, 5).forEach((qfy_item, qfy_i) => {
    const qfy_post = document.createElement('article');
    qfy_post.className = 'qfy_post';
    qfy_post.innerHTML =
      '<div class="qfy_post_user">'
      + '<span class="qfy_post_avatar"></span>'
      + '<div class="qfy_post_meta">'
      + '<span class="qfy_post_name"></span>'
      + '<span class="qfy_post_time"></span>'
      + '</div>'
      + '</div>'
      + '<div class="qfy_post_imgs"><img class="qfy_post_img" alt=""></div>'
      + '<div class="qfy_post_body">'
      + '<p class="qfy_post_title"></p>'
      + '<p class="qfy_post_desc"></p>'
      + '</div>'
      + '<div class="qfy_post_foot">'
      + '<span class="qfy_post_action">' + qfy_iconGift + '<em class="qfy_post_count">0</em></span>'
      + '<span class="qfy_post_action">' + qfy_iconComment + '<em class="qfy_post_count">0</em></span>'
      + '<span class="qfy_post_action qfy_post_like">' + qfy_iconHeart + '<em class="qfy_post_count"></em></span>'
      + '</div>';

    qfy_post.querySelector('.qfy_post_name').textContent = qfy_item.qfy_author || '画世界';
    qfy_post.querySelector('.qfy_post_time').textContent = qfy_times[qfy_i % qfy_times.length];
    qfy_post.querySelector('.qfy_post_title').textContent = '「' + qfy_item.qfy_title + '」';
    qfy_post.querySelector('.qfy_post_desc').textContent = qfy_item.qfy_description || '';
    const qfy_img = qfy_post.querySelector('.qfy_post_img');
    qfy_img.src = qfy_item.qfy_image_url;
    qfy_img.alt = qfy_item.qfy_title;
    qfy_img.loading = 'lazy';
    const qfy_like = qfy_post.querySelector('.qfy_post_like');
    qfy_like.querySelector('.qfy_post_count').textContent = qfy_item.qfy_likes || 0;
    qfy_like.classList.toggle('qfy_post_liked', qfy_favIds().includes(qfy_item.qfy_id));
    qfy_like.addEventListener('click', () => {
      const qfy_added = qfy_toggleFav(qfy_item.qfy_id);
      qfy_like.classList.toggle('qfy_post_liked', qfy_added);
    });

    qfy_wrap.appendChild(qfy_post);

    // 第二篇前插入“由好友为你推荐”提示条（与参考图一致，可关闭）
    if (qfy_i === 0 && qfy_state.list[1]) {
      const qfy_rec = document.createElement('div');
      qfy_rec.className = 'qfy_post_rec';
      qfy_rec.innerHTML =
        '<span class="qfy_post_rec_avatar"></span>'
        + '<span class="qfy_post_rec_text">由好友 <b></b> 为你推荐</span>'
        + '<button class="qfy_post_rec_close" type="button" aria-label="关闭">×</button>';
      qfy_rec.querySelector('b').textContent = qfy_state.list[1].qfy_author || '画世界';
      qfy_rec.querySelector('.qfy_post_rec_close').addEventListener('click', () => qfy_rec.remove());
      qfy_wrap.appendChild(qfy_rec);
    }
  });
}

// 搜索页：渲染搜索结果（数据由搜索接口返回）
function qfy_renderSearchResult(qfy_list) {
  const qfy_wrap = document.getElementById('qfy_search_result');
  if (!qfy_wrap) return;

  if (!qfy_list || qfy_list.length === 0) {
    qfy_wrap.innerHTML = '<p class="qfy_search_empty">没有找到相关作品，换个关键词试试</p>';
    return;
  }

  qfy_wrap.innerHTML = '';
  qfy_list.forEach((qfy_item) => {
    const qfy_row = document.createElement('a');
    qfy_row.className = 'qfy_work_card';
    qfy_row.href = 'art-detail.html?id=' + qfy_item.qfy_id;
    qfy_row.style.display = 'flex';
    qfy_row.style.marginBottom = '10px';
    qfy_row.style.overflow = 'hidden';
    qfy_row.innerHTML =
      '<div style="width:96px;height:96px;flex-shrink:0;background-size:cover;background-position:center"></div>'
      + '<div class="qfy_work_info">'
      + '<p class="qfy_work_title"></p>'
      + '<div class="qfy_work_foot"><span class="qfy_work_author"></span><span class="qfy_work_like"></span></div>'
      + '</div>';
    qfy_row.querySelector('div').style.backgroundImage = 'url(' + qfy_item.qfy_image_url + ')';
    qfy_row.querySelector('.qfy_work_title').textContent = qfy_item.qfy_title;
    qfy_row.querySelector('.qfy_work_author').textContent = (qfy_item.qfy_author || '画世界') + ' · ' + qfy_item.qfy_category;
    qfy_row.querySelector('.qfy_work_like').textContent = '♡ ' + (qfy_item.qfy_likes || 0);
    qfy_wrap.appendChild(qfy_row);
  });
}

// 发现页分类切换
document.querySelectorAll('.qfy_top_tab[data-cat]').forEach((qfy_btn) => {
  qfy_btn.addEventListener('click', () => {
    document.querySelectorAll('.qfy_top_tab[data-cat]').forEach((qfy_other) => qfy_other.classList.remove('qfy_active'));
    qfy_btn.classList.add('qfy_active');
    qfy_state.category = qfy_btn.dataset.cat;
    qfy_renderWaterfall();
  });
});

// 搜索绑定：调用后端搜索接口 /api/gallery/search
const qfy_searchInput = document.getElementById('qfy_search_input');
if (qfy_searchInput) {
  const qfy_doSearch = async () => {
    const qfy_kw = qfy_searchInput.value.trim();
    console.log('搜索关键词：', qfy_kw);
    if (!qfy_kw) {
      qfy_renderSearchResult(qfy_state.list);
      return;
    }
    try {
      const qfy_resp = await fetch('/api/gallery/search?kw=' + encodeURIComponent(qfy_kw));
      const qfy_data = await qfy_resp.json();
      console.log('搜索接口返回：', qfy_data);
      if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
      qfy_renderSearchResult(qfy_data.data.list);
    } catch (qfy_err) {
      console.error('搜索失败：', qfy_err.message);
      const qfy_wrap = document.getElementById('qfy_search_result');
      if (qfy_wrap) qfy_wrap.innerHTML = '<p class="qfy_search_empty">搜索失败：' + qfy_err.message + '</p>';
    }
  };
  document.getElementById('qfy_search_btn').addEventListener('click', qfy_doSearch);
  qfy_searchInput.addEventListener('keydown', (qfy_event) => {
    if (qfy_event.key === 'Enter') qfy_doSearch();
  });
  // 输入即时过滤：不请求接口，直接过滤已加载的作品列表；点击/回车仍走后端搜索
  qfy_searchInput.addEventListener('input', () => {
    const qfy_kw = qfy_searchInput.value.trim().toLowerCase();
    if (!qfy_kw) {
      qfy_renderSearchResult(qfy_state.list);
      return;
    }
    const qfy_list = (qfy_state.list || []).filter((qfy_item) => {
      const qfy_text = [qfy_item.qfy_title, qfy_item.qfy_author, qfy_item.qfy_category, qfy_item.qfy_description]
        .join(' ').toLowerCase();
      return qfy_text.indexOf(qfy_kw) !== -1;
    });
    console.log('输入实时过滤：', qfy_kw, '匹配', qfy_list.length, '条');
    qfy_renderSearchResult(qfy_list);
  });
  document.querySelectorAll('.qfy_hot_tag').forEach((qfy_tag) => {
    qfy_tag.addEventListener('click', () => {
      qfy_searchInput.value = qfy_tag.textContent;
      qfy_doSearch();
    });
  });
}

// 滚动监听：吸顶 Tab（推荐/关注/订阅、发现页分类）滚动后加阴影
const qfy_stickyBars = document.querySelectorAll('.qfy_feed_tabs, .qfy_top_tabs');
if (qfy_stickyBars.length) {
  const qfy_onScroll = () => {
    qfy_stickyBars.forEach((qfy_bar) => {
      qfy_bar.classList.toggle('qfy_scrolled', window.scrollY > 8);
    });
  };
  window.addEventListener('scroll', qfy_onScroll, { passive: true });
  qfy_onScroll();
}

// 发现页首部轮播：三屏，每屏一行广告 + 一行分类，自动播放 + 指示点 + 左右滑动
function qfy_initCarousel() {
  const qfy_root = document.getElementById('qfy_carousel');
  if (!qfy_root) return;

  const qfy_track = document.getElementById('qfy_carousel_track');
  const qfy_dots = qfy_root.querySelectorAll('.qfy_dot');
  const qfy_total = qfy_track.children.length;
  let qfy_index = 0;
  let qfy_timer = null;

  const qfy_go = (qfy_n) => {
    qfy_index = (qfy_n + qfy_total) % qfy_total;
    qfy_track.style.transform = 'translateX(-' + qfy_index * 100 + '%)';
    qfy_dots.forEach((qfy_dot, qfy_i) => {
      qfy_dot.classList.toggle('qfy_active', qfy_i === qfy_index);
    });
    console.log('轮播切换到第', qfy_index + 1, '屏');
  };
  const qfy_stop = () => {
    if (qfy_timer) clearInterval(qfy_timer);
    qfy_timer = null;
  };
  const qfy_play = () => {
    qfy_stop();
    qfy_timer = setInterval(() => qfy_go(qfy_index + 1), 4000);
  };

  qfy_dots.forEach((qfy_dot, qfy_i) => {
    qfy_dot.addEventListener('click', () => {
      qfy_go(qfy_i);
      qfy_play();
    });
  });

  let qfy_startX = 0;
  qfy_root.addEventListener('touchstart', (qfy_e) => {
    qfy_startX = qfy_e.touches[0].clientX;
    qfy_stop();
  }, { passive: true });
  qfy_root.addEventListener('touchend', (qfy_e) => {
    const qfy_dx = qfy_e.changedTouches[0].clientX - qfy_startX;
    if (Math.abs(qfy_dx) > 30) qfy_go(qfy_index + (qfy_dx < 0 ? 1 : -1));
    qfy_play();
  }, { passive: true });

  qfy_play();
}

qfy_initCarousel();
qfy_loadGallery();
