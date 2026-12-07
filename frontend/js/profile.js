/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：「我的」页登录态渲染。未登录保持游客视图；登录后显示当前用户名与身份，
     隐藏“登录账号/注册账号”，改为显示“退出登录”并清除本地 token。
*/

(function qfy_renderLoginState() {
  const qfy_token = localStorage.getItem('qfy_token');
  let qfy_user = null;
  try {
    qfy_user = JSON.parse(localStorage.getItem('qfy_user') || 'null');
  } catch (qfy_err) {
    qfy_user = null;
  }

  const qfy_rowLogin = document.getElementById('qfy_row_login');
  const qfy_rowRegister = document.getElementById('qfy_row_register');
  const qfy_rowLogout = document.getElementById('qfy_row_logout');

  if (qfy_rowLogout) {
    qfy_rowLogout.addEventListener('click', function (qfy_event) {
      qfy_event.preventDefault();
      localStorage.removeItem('qfy_token');
      localStorage.removeItem('qfy_user');
      console.log('已退出登录，本地 token 已清除');
      window.location.reload();
    });
  }

  if (!qfy_token || !qfy_user) {
    console.log('当前未登录，展示游客视图');
    return;
  }

  const qfy_uname = document.getElementById('qfy_pro_uname');
  const qfy_sign = document.getElementById('qfy_pro_sign');
  if (qfy_uname) {
    qfy_uname.textContent = qfy_user.qfy_nickname || qfy_user.qfy_username || '画世界用户';
  }
  if (qfy_sign) {
    qfy_sign.textContent = '@' + (qfy_user.qfy_username || 'user')
      + ' · ' + (qfy_user.qfy_role === 'admin' ? '管理员' : '普通用户');
  }

  if (qfy_rowLogin) qfy_rowLogin.hidden = true;
  if (qfy_rowRegister) qfy_rowRegister.hidden = true;
  if (qfy_rowLogout) qfy_rowLogout.hidden = false;

  console.log('当前登录用户：', qfy_user);
})();
