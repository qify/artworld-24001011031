/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_loginForm = document.getElementById('qfy_login_form');
const qfy_loginError = document.getElementById('qfy_login_error');
const qfy_loginSubmit = document.getElementById('qfy_login_submit');

// 表单校验：用户名 3-16 位，密码 6-20 位
function qfy_validateLogin(qfy_username, qfy_password) {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(qfy_username)) return '用户名需为 3-16 位字母、数字或下划线';
  if (qfy_password.length < 6 || qfy_password.length > 20) return '密码长度需为 6-20 位';
  return '';
}

qfy_loginForm.addEventListener('submit', async (qfy_event) => {
  qfy_event.preventDefault();
  qfy_loginError.textContent = '';

  const qfy_username = document.getElementById('qfy_login_username').value.trim();
  const qfy_password = document.getElementById('qfy_login_password').value;
  const qfy_msg = qfy_validateLogin(qfy_username, qfy_password);
  if (qfy_msg) {
    qfy_loginError.textContent = qfy_msg;
    return;
  }

  qfy_loginSubmit.disabled = true;
  qfy_loginSubmit.textContent = '登录中…';

  try {
    const qfy_resp = await fetch('/api/user/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: qfy_username, password: qfy_password })
    });
    const qfy_data = await qfy_resp.json();
    console.log('登录接口返回：', qfy_data);

    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);

    localStorage.setItem('qfy_token', qfy_data.data.token);
    localStorage.setItem('qfy_user', JSON.stringify(qfy_data.data.user));

    // 按角色分流：管理员进后台管理，普通用户进前台首页
    const qfy_role = (qfy_data.data.user && qfy_data.data.user.qfy_role) || 'user';
    window.location.href = qfy_role === 'admin' ? 'admin.html' : 'index.html';
  } catch (qfy_err) {
    console.error('登录失败：', qfy_err.message);
    qfy_loginError.textContent = qfy_err.message;
  } finally {
    qfy_loginSubmit.disabled = false;
    qfy_loginSubmit.textContent = '登 录';
  }
});
