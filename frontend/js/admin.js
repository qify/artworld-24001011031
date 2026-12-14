/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

// ===== 登录态校验：未登录直接跳转登录页 =====
const qfy_token = localStorage.getItem('qfy_token');
let qfy_user = {};
try {
  qfy_user = JSON.parse(localStorage.getItem('qfy_user') || '{}');
} catch (qfy_err) {
  qfy_user = {};
}

if (!qfy_token) {
  location.replace('login.html');
}

const qfy_state = { entity: 'works', page: 1, size: 6, kw: '', total: 0, editing: null };

// ===== 实体配置 =====
const qfy_entities = {
  works: {
    label: '作品',
    api: '/api/admin/works',
    columns: ['ID', '封面', '标题', '分类', '作者', '点赞', '发布日期', '操作'],
    fields: [
      { key: 'qfy_title', label: '作品标题', required: true },
      { key: 'qfy_category', label: '分类', type: 'select', options: ['二次元', '人物', '风景', '草稿', '色彩', '其他'] },
      { key: 'qfy_author', label: '作者' },
      { key: 'qfy_likes', label: '点赞数', type: 'number' },
      { key: 'qfy_publish_date', label: '发布日期', type: 'date' },
      { key: 'qfy_image_url', label: '作品图片（可本地选图）', upload: true, full: true, placeholder: 'images/art/1.jpg' },
      { key: 'qfy_description', label: '作品描述', type: 'textarea', full: true }
    ]
  },
  news: {
    label: '资讯',
    api: '/api/admin/news',
    columns: ['ID', '标题', '分类', '作者', '来源', '发布时间', '操作'],
    fields: [
      { key: 'qfy_title', label: '资讯标题', required: true, full: true },
      { key: 'qfy_category', label: '分类', type: 'select', options: ['版本更新', '活动', '访谈', '教程', '功能', '公告'] },
      { key: 'qfy_author', label: '作者' },
      { key: 'qfy_source', label: '来源' },
      { key: 'qfy_publish_time', label: '发布时间', placeholder: '2026-12-03 10:00:00' },
      { key: 'qfy_summary', label: '摘要', type: 'textarea', full: true },
      { key: 'qfy_content', label: '正文', type: 'textarea', full: true }
    ]
  },
  users: {
    label: '用户',
    api: '/api/admin/users',
    columns: ['ID', '用户名', '昵称', '邮箱', '角色', '状态', '注册时间', '操作'],
    fields: [
      { key: 'qfy_username', label: '用户名', required: true },
      { key: 'qfy_nickname', label: '昵称' },
      { key: 'qfy_email', label: '邮箱', full: true },
      { key: 'qfy_role', label: '角色', type: 'select', options: ['user', 'admin'] },
      { key: 'qfy_status', label: '状态', type: 'select', options: [['1', '正常'], ['0', '禁用']] },
      { key: 'qfy_password', label: '密码', type: 'password', full: true, placeholder: '新增必填；编辑时留空表示不修改' }
    ]
  }
};

const qfy_table = document.getElementById('qfy_admin_table');
const qfy_search = document.getElementById('qfy_admin_search');
const qfy_modal = document.getElementById('qfy_modal');
const qfy_modalForm = document.getElementById('qfy_modal_form');
const qfy_modalTitle = document.getElementById('qfy_modal_title');

// HTML 转义
function qfy_esc(qfy_value) {
  return String(qfy_value === null || qfy_value === undefined ? '' : qfy_value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 统一请求：自动携带 token，401 统一跳登录
async function qfy_api(qfy_url, qfy_options) {
  const qfy_headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + qfy_token };
  const qfy_resp = await fetch(qfy_url, { ...(qfy_options || {}), headers: qfy_headers });
  if (qfy_resp.status === 401) {
    localStorage.removeItem('qfy_token');
    location.replace('login.html');
    throw new Error('登录已过期');
  }
  if (qfy_resp.status === 403) {
    alert('当前账号不是管理员，无法访问后台');
    location.replace('index.html');
    throw new Error('无权限访问后台');
  }
  const qfy_data = await qfy_resp.json();
  console.log('后台接口返回：', qfy_url, qfy_data);
  return qfy_data;
}

// ===== 渲染表格 =====
function qfy_renderTable(qfy_list) {
  const qfy_cols = qfy_entities[qfy_state.entity].columns;
  let qfy_html = '<thead><tr>' + qfy_cols.map((qfy_col) => '<th>' + qfy_col + '</th>').join('') + '</tr></thead>';

  if (!qfy_list.length) {
    qfy_html += '<tbody><tr><td colspan="' + qfy_cols.length + '"><p class="qfy_admin_empty">暂无数据，点击「新增」添加</p></td></tr></tbody>';
    qfy_table.innerHTML = qfy_html;
    return;
  }

  qfy_html += '<tbody>';
  qfy_list.forEach((qfy_item) => {
    qfy_html += '<tr>' + qfy_renderRow(qfy_item) + '</tr>';
  });
  qfy_html += '</tbody>';
  qfy_table.innerHTML = qfy_html;

  qfy_table.querySelectorAll('.qfy_admin_edit').forEach((qfy_btn) => {
    qfy_btn.addEventListener('click', () => {
      const qfy_item = qfy_list.find((qfy_row) => String(qfy_row.qfy_id) === qfy_btn.dataset.id);
      qfy_openModal('edit', qfy_item);
    });
  });
  qfy_table.querySelectorAll('.qfy_admin_del').forEach((qfy_btn) => {
    qfy_btn.addEventListener('click', () => qfy_removeItem(qfy_btn.dataset.id));
  });
}

function qfy_renderRow(qfy_item) {
  if (qfy_state.entity === 'works') {
    return '<td>' + qfy_item.qfy_id + '</td>'
      + '<td><div class="qfy_admin_thumb" style="background-image:url(' + qfy_esc(qfy_item.qfy_image_url) + ')"></div></td>'
      + '<td><div class="qfy_admin_cell_title" title="' + qfy_esc(qfy_item.qfy_title) + '">' + qfy_esc(qfy_item.qfy_title) + '</div></td>'
      + '<td><span class="qfy_admin_tag">' + qfy_esc(qfy_item.qfy_category) + '</span></td>'
      + '<td>' + qfy_esc(qfy_item.qfy_author) + '</td>'
      + '<td>' + qfy_esc(qfy_item.qfy_likes) + '</td>'
      + '<td>' + qfy_esc(qfy_item.qfy_publish_date) + '</td>'
      + qfy_renderOps(qfy_item.qfy_id);
  }
  if (qfy_state.entity === 'news') {
    return '<td>' + qfy_item.qfy_id + '</td>'
      + '<td><div class="qfy_admin_cell_title" title="' + qfy_esc(qfy_item.qfy_title) + '">' + qfy_esc(qfy_item.qfy_title) + '</div></td>'
      + '<td><span class="qfy_admin_tag">' + qfy_esc(qfy_item.qfy_category) + '</span></td>'
      + '<td>' + qfy_esc(qfy_item.qfy_author) + '</td>'
      + '<td>' + qfy_esc(qfy_item.qfy_source) + '</td>'
      + '<td>' + qfy_esc(qfy_item.qfy_publish_time) + '</td>'
      + qfy_renderOps(qfy_item.qfy_id);
  }
  return '<td>' + qfy_item.qfy_id + '</td>'
    + '<td>' + qfy_esc(qfy_item.qfy_username) + '</td>'
    + '<td>' + qfy_esc(qfy_item.qfy_nickname) + '</td>'
    + '<td>' + qfy_esc(qfy_item.qfy_email) + '</td>'
    + '<td><span class="qfy_admin_tag">' + (qfy_item.qfy_role === 'admin' ? '管理员' : '普通用户') + '</span></td>'
    + '<td>' + (Number(qfy_item.qfy_status) === 1 ? '正常' : '禁用') + '</td>'
    + '<td>' + qfy_esc(qfy_item.qfy_created_at) + '</td>'
    + qfy_renderOps(qfy_item.qfy_id);
}

function qfy_renderOps(qfy_id) {
  return '<td>'
    + '<button class="qfy_admin_op qfy_admin_edit" type="button" data-id="' + qfy_id + '">编辑</button>'
    + '<button class="qfy_admin_op qfy_admin_op_danger qfy_admin_del" type="button" data-id="' + qfy_id + '">删除</button>'
    + '</td>';
}

// ===== 列表加载 =====
async function qfy_loadList() {
  const qfy_cfg = qfy_entities[qfy_state.entity];
  const qfy_url = qfy_cfg.api + '?page=' + qfy_state.page + '&size=' + qfy_state.size
    + (qfy_state.kw ? '&kw=' + encodeURIComponent(qfy_state.kw) : '');
  try {
    const qfy_data = await qfy_api(qfy_url);
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
    qfy_state.total = qfy_data.data.total;
    qfy_renderTable(qfy_data.data.list);
    const qfy_pages = Math.max(1, Math.ceil(qfy_state.total / qfy_state.size));
    document.getElementById('qfy_pageinfo').textContent = '第 ' + qfy_state.page + ' / ' + qfy_pages + ' 页 · 共 ' + qfy_state.total + ' 条';
    document.getElementById('qfy_prev').disabled = qfy_state.page <= 1;
    document.getElementById('qfy_next').disabled = qfy_state.page >= qfy_pages;
  } catch (qfy_err) {
    console.error('加载列表失败：', qfy_err.message);
    qfy_table.innerHTML = '<tbody><tr><td><p class="qfy_admin_empty">加载失败：' + qfy_esc(qfy_err.message) + '</p></td></tr></tbody>';
  }
}

// ===== 弹窗 =====
function qfy_openModal(qfy_mode, qfy_item) {
  const qfy_cfg = qfy_entities[qfy_state.entity];
  qfy_state.editing = qfy_mode === 'edit' ? qfy_item : null;
  qfy_modalTitle.textContent = (qfy_mode === 'edit' ? '编辑' : '新增') + qfy_cfg.label;

  qfy_modalForm.innerHTML = qfy_cfg.fields.map((qfy_field) => {
    const qfy_value = qfy_item && qfy_item[qfy_field.key] !== undefined ? qfy_item[qfy_field.key] : '';
    const qfy_full = qfy_field.full ? ' qfy_full' : '';
    let qfy_input = '';

    if (qfy_field.type === 'textarea') {
      qfy_input = '<textarea data-key="' + qfy_field.key + '" placeholder="' + qfy_esc(qfy_field.placeholder || '') + '">' + qfy_esc(qfy_value) + '</textarea>';
    } else if (qfy_field.type === 'select') {
      const qfy_options = qfy_field.options.map((qfy_opt) => {
        const qfy_label = Array.isArray(qfy_opt) ? qfy_opt[1] : qfy_opt;
        const qfy_optValue = Array.isArray(qfy_opt) ? qfy_opt[0] : qfy_opt;
        const qfy_selected = String(qfy_value) === String(qfy_optValue) ? ' selected' : '';
        return '<option value="' + qfy_esc(qfy_optValue) + '"' + qfy_selected + '>' + qfy_esc(qfy_label) + '</option>';
      }).join('');
      qfy_input = '<select data-key="' + qfy_field.key + '">' + qfy_options + '</select>';
    } else if (qfy_field.upload) {
      // 图片字段：保留可手填路径，同时提供“选择本地图片”按钮与预览
      qfy_input = '<span class="qfy_admin_upload">'
        + '<input data-key="' + qfy_field.key + '" type="text" value="' + qfy_esc(qfy_value) + '" placeholder="' + qfy_esc(qfy_field.placeholder || '') + '">'
        + '<button type="button" class="qfy_admin_btn" data-pick="' + qfy_field.key + '">选择本地图片</button>'
        + '<input type="file" accept="image/*" hidden data-file="' + qfy_field.key + '">'
        + '</span>'
        + '<img class="qfy_admin_preview" data-preview="' + qfy_field.key + '" alt="" src="' + qfy_esc(qfy_value) + '"' + (qfy_value ? '' : ' hidden') + '>';
    } else {
      qfy_input = '<input data-key="' + qfy_field.key + '" type="' + (qfy_field.type || 'text') + '" value="' + qfy_esc(qfy_value) + '" placeholder="' + qfy_esc(qfy_field.placeholder || '') + '">';
    }

    return '<label class="qfy_admin_field' + qfy_full + '">' + qfy_field.label + qfy_input + '</label>';
  }).join('');

  qfy_bindUpload(qfy_modal);
  qfy_modal.classList.add('qfy_show');
}

// ===== 本地选图上传：选完立刻传到后端，回填相对路径并显示预览 =====
function qfy_bindUpload(qfy_scope) {
  qfy_scope.querySelectorAll('[data-pick]').forEach((qfy_btn) => {
    const qfy_key = qfy_btn.getAttribute('data-pick');
    const qfy_file = qfy_scope.querySelector('[data-file="' + qfy_key + '"]');
    if (!qfy_file) return;
    qfy_btn.addEventListener('click', () => qfy_file.click());
    qfy_file.addEventListener('change', () => {
      const qfy_picked = qfy_file.files && qfy_file.files[0];
      if (qfy_picked) qfy_uploadImage(qfy_picked, qfy_key, qfy_btn);
    });
  });
}

// 选中的图片先在浏览器里压缩（最长边 1000px、体积压到约 150KB 内），避免云端上传过大超时
function qfy_compress(qfy_file) {
  return new Promise((qfy_resolve, qfy_reject) => {
    const qfy_img = new Image();
    const qfy_objUrl = URL.createObjectURL(qfy_file);
    qfy_img.onload = () => {
      const qfy_max = 1000;
      let qfy_w = qfy_img.width;
      let qfy_h = qfy_img.height;
      const qfy_scale = Math.min(1, qfy_max / Math.max(qfy_w, qfy_h));
      qfy_w = Math.round(qfy_w * qfy_scale);
      qfy_h = Math.round(qfy_h * qfy_scale);

      const qfy_canvas = document.createElement('canvas');
      qfy_canvas.width = qfy_w;
      qfy_canvas.height = qfy_h;
      qfy_canvas.getContext('2d').drawImage(qfy_img, 0, 0, qfy_w, qfy_h);

      let qfy_quality = 0.8;
      let qfy_dataUrl = qfy_canvas.toDataURL('image/jpeg', qfy_quality);
      while (qfy_dataUrl.length > 160000 && qfy_quality > 0.4) {
        qfy_quality -= 0.15;
        qfy_dataUrl = qfy_canvas.toDataURL('image/jpeg', qfy_quality);
      }
      URL.revokeObjectURL(qfy_objUrl);
      qfy_resolve(qfy_dataUrl);
    };
    qfy_img.onerror = () => {
      URL.revokeObjectURL(qfy_objUrl);
      qfy_reject(new Error('图片读取失败'));
    };
    qfy_img.src = qfy_objUrl;
  });
}

async function qfy_uploadImage(qfy_file, qfy_key, qfy_btn) {
  if (qfy_file.size > 5 * 1024 * 1024) {
    alert('图片不能超过 5 MB');
    return;
  }

  const qfy_tip = qfy_btn.textContent;
  qfy_btn.disabled = true;
  qfy_btn.textContent = '上传中…';
  try {
    const qfy_dataUrl = await qfy_compress(qfy_file);
    const qfy_base64 = qfy_dataUrl.split(',')[1] || '';
    const qfy_name = (qfy_file.name || 'image').replace(/\.[^.]+$/, '') + '.jpg';

    const qfy_resp = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + (localStorage.getItem('qfy_token') || '')
      },
      body: JSON.stringify({
        qfy_name: qfy_name,
        qfy_mime: 'image/jpeg',
        qfy_base64: qfy_base64
      })
    });
    const qfy_data = await qfy_resp.json();
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);

    const qfy_path = qfy_data.data.url;
    qfy_modalForm.querySelector('[data-key="' + qfy_key + '"]').value = qfy_path;
    const qfy_preview = qfy_modalForm.querySelector('[data-preview="' + qfy_key + '"]');
    if (qfy_preview) {
      qfy_preview.src = qfy_path;
      qfy_preview.hidden = false;
    }
    console.log('图片上传成功：', qfy_path);
  } catch (qfy_err) {
    console.error('图片上传失败：', qfy_err);
    alert('图片上传失败：' + qfy_err.message);
  } finally {
    qfy_btn.disabled = false;
    qfy_btn.textContent = qfy_tip;
  }
}

function qfy_closeModal() {
  qfy_modal.classList.remove('qfy_show');
  qfy_state.editing = null;
}

// ===== 保存 =====
async function qfy_save() {
  const qfy_cfg = qfy_entities[qfy_state.entity];
  const qfy_payload = {};
  qfy_cfg.fields.forEach((qfy_field) => {
    const qfy_el = qfy_modalForm.querySelector('[data-key="' + qfy_field.key + '"]');
    if (!qfy_el) return;
    let qfy_value = qfy_el.value.trim();
    if (qfy_field.type === 'number' || qfy_field.key === 'qfy_status') {
      qfy_value = Number(qfy_value) || 0;
    }
    if (qfy_field.required && !qfy_value) {
      alert(qfy_field.label + '不能为空');
      throw new Error('required');
    }
    if (qfy_field.type === 'password' && !qfy_value && qfy_state.editing) return;
    if (qfy_value !== '') qfy_payload[qfy_field.key] = qfy_value;
  });

  const qfy_isEdit = !!qfy_state.editing;
  const qfy_url = qfy_isEdit
    ? qfy_cfg.api + '/' + qfy_state.editing.qfy_id
    : qfy_cfg.api;
  const qfy_data = await qfy_api(qfy_url, {
    method: qfy_isEdit ? 'PUT' : 'POST',
    body: JSON.stringify(qfy_payload)
  });
  if (qfy_data.code !== 0) {
    alert(qfy_data.msg);
    return;
  }
  qfy_closeModal();
  await qfy_loadList();
  await qfy_loadStat();
}

// ===== 删除 =====
async function qfy_removeItem(qfy_id) {
  if (!confirm('确定删除这条记录吗？删除后不可恢复')) return;
  const qfy_cfg = qfy_entities[qfy_state.entity];
  const qfy_data = await qfy_api(qfy_cfg.api + '/' + qfy_id, { method: 'DELETE' });
  if (qfy_data.code !== 0) {
    alert(qfy_data.msg);
    return;
  }
  if (qfy_state.page > 1 && qfy_state.total % qfy_state.size === 1) qfy_state.page -= 1;
  await qfy_loadList();
  await qfy_loadStat();
}

// ===== 仪表盘 =====
async function qfy_loadStat() {
  try {
    const qfy_data = await qfy_api('/api/admin/stat/overview');
    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);
    const qfy_stat = qfy_data.data;
    document.getElementById('qfy_stat_works').textContent = qfy_stat.totals.works;
    document.getElementById('qfy_stat_news').textContent = qfy_stat.totals.news;
    document.getElementById('qfy_stat_users').textContent = qfy_stat.totals.users;
    document.getElementById('qfy_stat_likes').textContent = qfy_stat.totals.likes;
    qfy_redrawCharts(qfy_stat);
  } catch (qfy_err) {
    console.error('加载统计失败：', qfy_err.message);
  }
}

// ===== 事件绑定 =====
document.querySelectorAll('.qfy_admin_tab').forEach((qfy_tab) => {
  qfy_tab.addEventListener('click', () => {
    document.querySelectorAll('.qfy_admin_tab').forEach((qfy_other) => qfy_other.classList.remove('qfy_active'));
    qfy_tab.classList.add('qfy_active');
    qfy_state.entity = qfy_tab.dataset.entity;
    qfy_state.page = 1;
    qfy_state.kw = '';
    qfy_search.value = '';
    qfy_loadList();
  });
});

document.getElementById('qfy_admin_search_btn').addEventListener('click', () => {
  qfy_state.kw = qfy_search.value.trim();
  qfy_state.page = 1;
  qfy_loadList();
});
qfy_search.addEventListener('keydown', (qfy_event) => {
  if (qfy_event.key === 'Enter') {
    qfy_state.kw = qfy_search.value.trim();
    qfy_state.page = 1;
    qfy_loadList();
  }
});

document.getElementById('qfy_admin_add').addEventListener('click', () => qfy_openModal('add'));
document.getElementById('qfy_modal_close').addEventListener('click', qfy_closeModal);
document.getElementById('qfy_modal_cancel').addEventListener('click', qfy_closeModal);
document.getElementById('qfy_modal_save').addEventListener('click', () => {
  qfy_save().catch((qfy_err) => {
    if (qfy_err.message !== 'required') alert('保存失败：' + qfy_err.message);
  });
});

document.getElementById('qfy_prev').addEventListener('click', () => {
  if (qfy_state.page > 1) {
    qfy_state.page -= 1;
    qfy_loadList();
  }
});
document.getElementById('qfy_next').addEventListener('click', () => {
  qfy_state.page += 1;
  qfy_loadList();
});

document.getElementById('qfy_logout').addEventListener('click', () => {
  localStorage.removeItem('qfy_token');
  localStorage.removeItem('qfy_user');
  location.replace('login.html');
});

// 窗口尺寸变化时重绘图表
let qfy_resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(qfy_resizeTimer);
  qfy_resizeTimer = setTimeout(qfy_loadStat, 260);
});

// 初始化
document.getElementById('qfy_admin_user').textContent =
  (qfy_user.qfy_username || '管理员') + ' · 管理员';
qfy_loadList();
qfy_loadStat();
