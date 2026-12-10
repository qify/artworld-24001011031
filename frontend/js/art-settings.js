/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
说明：设置页只负责「退出登录」，清除本地 token 与用户信息后回到「我的」游客视图。
*/

document.getElementById('qfy_set_logout').addEventListener('click', function () {
  localStorage.removeItem('qfy_token');
  localStorage.removeItem('qfy_user');
  console.log('已退出登录，本地 token 已清除');
  window.location.href = 'art-profile.html';
});
