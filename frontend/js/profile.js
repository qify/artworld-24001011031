/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
说明：「我的」页登录态渲染。未登录：头像无图、用户名显示“去登录”、四项统计为 0、徽标隐藏；
     登录后：显示头像与徽标、用户名与统计恢复设计值，隐藏登录/注册入口并出现“退出登录”。
*/

(function qfy_renderLoginState() {
  const qfy_token = localStorage.getItem('qfy_token');
  let qfy_user = null;
  try {
    qfy_user = JSON.parse(localStorage.getItem('qfy_user') || 'null');
  } catch (qfy_err) {
    qfy_user = null;
  }

  const qfy_avatar = document.getElementById('qfy_pro_avatar');
  const qfy_uname = document.getElementById('qfy_pro_uname');
  const qfy_sign = document.getElementById('qfy_pro_sign');
  const qfy_badges = document.getElementById('qfy_pro_badges');
  const qfy_statFollow = document.getElementById('qfy_stat_follow');
  const qfy_statFans = document.getElementById('qfy_stat_fans');
  const qfy_statWorks = document.getElementById('qfy_stat_works');
  const qfy_statAlbums = document.getElementById('qfy_stat_albums');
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

  // 未登录：保持游客视图，点击用户名跳登录页
  if (!qfy_token || !qfy_user) {
    if (qfy_uname) {
      qfy_uname.addEventListener('click', function () {
        window.location.href = 'login.html';
      });
    }
    console.log('当前未登录，展示游客视图');
    return;
  }

  // 已登录：头像、徽标、统计恢复设计稿样式
  if (qfy_avatar) {
    qfy_avatar.classList.remove('qfy_pro_avatar_guest');
    if (qfy_user.qfy_avatar) {
      qfy_avatar.style.backgroundImage = 'url(' + qfy_user.qfy_avatar + ')';
    }
  }
  if (qfy_uname) qfy_uname.textContent = qfy_user.qfy_nickname || qfy_user.qfy_username || '画世界用户';
  if (qfy_sign) qfy_sign.textContent = '还没有签名';
  if (qfy_badges) qfy_badges.hidden = false;
  if (qfy_statFollow) qfy_statFollow.textContent = '15';
  if (qfy_statFans) qfy_statFans.textContent = '1';
  if (qfy_statWorks) qfy_statWorks.textContent = '3';
  if (qfy_statAlbums) qfy_statAlbums.textContent = '0';

  if (qfy_rowLogin) qfy_rowLogin.hidden = true;
  if (qfy_rowRegister) qfy_rowRegister.hidden = true;
  if (qfy_rowLogout) qfy_rowLogout.hidden = false;

  console.log('当前登录用户：', qfy_user);
})();
