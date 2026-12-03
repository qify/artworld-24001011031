/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
*/

const qfy_regForm = document.getElementById('qfy_register_form');
const qfy_regError = document.getElementById('qfy_register_error');
const qfy_regSubmit = document.getElementById('qfy_register_submit');

// 注册表单校验
function qfy_validateRegister(qfy_username, qfy_email, qfy_password, qfy_confirm) {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(qfy_username)) return '用户名需为 3-16 位字母、数字或下划线';
  if (qfy_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(qfy_email)) return '邮箱格式不正确';
  if (qfy_password.length < 6 || qfy_password.length > 20) return '密码长度需为 6-20 位';
  if (qfy_password !== qfy_confirm) return '两次输入的密码不一致';
  return '';
}

qfy_regForm.addEventListener('submit', async (qfy_event) => {
  qfy_event.preventDefault();
  qfy_regError.textContent = '';

  const qfy_username = document.getElementById('qfy_reg_username').value.trim();
  const qfy_nickname = document.getElementById('qfy_reg_nickname').value.trim();
  const qfy_email = document.getElementById('qfy_reg_email').value.trim();
  const qfy_password = document.getElementById('qfy_reg_password').value;
  const qfy_confirm = document.getElementById('qfy_reg_confirm').value;

  const qfy_msg = qfy_validateRegister(qfy_username, qfy_email, qfy_password, qfy_confirm);
  if (qfy_msg) {
    qfy_regError.textContent = qfy_msg;
    return;
  }

  qfy_regSubmit.disabled = true;
  qfy_regSubmit.textContent = '注册中…';

  try {
    const qfy_resp = await fetch('/api/user/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: qfy_username,
        nickname: qfy_nickname,
        email: qfy_email,
        password: qfy_password
      })
    });
    const qfy_data = await qfy_resp.json();
    console.log('注册接口返回：', qfy_data);

    if (qfy_data.code !== 0) throw new Error(qfy_data.msg);

    alert('注册成功，请使用新账号登录');
    window.location.href = 'login.html';
  } catch (qfy_err) {
    console.error('注册失败：', qfy_err.message);
    qfy_regError.textContent = qfy_err.message;
  } finally {
    qfy_regSubmit.disabled = false;
    qfy_regSubmit.textContent = '注 册';
  }
});
