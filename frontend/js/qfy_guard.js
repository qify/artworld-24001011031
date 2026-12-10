/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
*/

// 角色分流守卫：
// 页面通过在 <html> 上声明 data-qfy-role="user" / "admin" 表明所属端，
// 管理员登录后不能进入前台页面，普通用户登录后不能进入后台页面。
(function () {
  const qfy_need = document.documentElement.getAttribute('data-qfy-role');
  if (!qfy_need) return;

  let qfy_user = null;
  try {
    qfy_user = JSON.parse(localStorage.getItem('qfy_user') || 'null');
  } catch (qfy_err) {
    qfy_user = null;
  }

  if (!qfy_user) {
    // 后台未登录交给 admin.js 跳登录页；前台允许游客浏览
    return;
  }

  const qfy_isAdmin = qfy_user.qfy_role === 'admin';
  if (qfy_need === 'user' && qfy_isAdmin) {
    console.log('当前登录角色为管理员，前台页面不可访问，已跳转后台管理');
    window.location.replace('admin.html');
  }
  if (qfy_need === 'admin' && !qfy_isAdmin) {
    console.log('当前登录角色为普通用户，后台页面不可访问，已跳转前台首页');
    window.location.replace('index.html');
  }
})();
