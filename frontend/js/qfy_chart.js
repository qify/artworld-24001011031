/*
姓名：齐方圆 | 学号：24001011031 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
说明：仪表盘图表使用原生 Canvas 绘制，不引入任何第三方图表库
*/

// 处理高分屏缩放
function qfy_prepareCanvas(qfy_canvas) {
  const qfy_ratio = window.devicePixelRatio || 1;
  const qfy_width = qfy_canvas.clientWidth || 320;
  const qfy_height = qfy_canvas.clientHeight || 180;
  qfy_canvas.width = qfy_width * qfy_ratio;
  qfy_canvas.height = qfy_height * qfy_ratio;
  const qfy_ctx = qfy_canvas.getContext('2d');
  qfy_ctx.setTransform(qfy_ratio, 0, 0, qfy_ratio, 0, 0);
  return { qfy_ctx, qfy_width, qfy_height };
}

// 柱状图（带增长动画）
function qfy_drawBar(qfy_canvas, qfy_labels, qfy_values, qfy_color) {
  const { qfy_ctx, qfy_width, qfy_height } = qfy_prepareCanvas(qfy_canvas);
  const qfy_pad = { top: 18, right: 14, bottom: 30, left: 34 };
  const qfy_max = Math.max(...qfy_values, 1);
  const qfy_plotW = qfy_width - qfy_pad.left - qfy_pad.right;
  const qfy_plotH = qfy_height - qfy_pad.top - qfy_pad.bottom;
  const qfy_step = qfy_plotW / qfy_values.length;
  const qfy_barW = Math.min(26, qfy_step * 0.55);

  const qfy_start = performance.now();
  function qfy_frame(qfy_now) {
    const qfy_progress = Math.min(1, (qfy_now - qfy_start) / 650);
    const qfy_ease = 1 - Math.pow(1 - qfy_progress, 3);
    qfy_ctx.clearRect(0, 0, qfy_width, qfy_height);

    // 轴线
    qfy_ctx.strokeStyle = '#e6eef8';
    qfy_ctx.lineWidth = 1;
    qfy_ctx.beginPath();
    qfy_ctx.moveTo(qfy_pad.left, qfy_pad.top);
    qfy_ctx.lineTo(qfy_pad.left, qfy_height - qfy_pad.bottom);
    qfy_ctx.lineTo(qfy_width - qfy_pad.right, qfy_height - qfy_pad.bottom);
    qfy_ctx.stroke();

    qfy_values.forEach((qfy_value, qfy_i) => {
      const qfy_h = (qfy_value / qfy_max) * qfy_plotH * qfy_ease;
      const qfy_x = qfy_pad.left + qfy_step * qfy_i + (qfy_step - qfy_barW) / 2;
      const qfy_y = qfy_height - qfy_pad.bottom - qfy_h;
      const qfy_grad = qfy_ctx.createLinearGradient(0, qfy_y, 0, qfy_height - qfy_pad.bottom);
      qfy_grad.addColorStop(0, qfy_color);
      qfy_grad.addColorStop(1, '#cfe6ff');
      qfy_ctx.fillStyle = qfy_grad;
      qfy_ctx.beginPath();
      qfy_ctx.roundRect(qfy_x, qfy_y, qfy_barW, qfy_h, 6);
      qfy_ctx.fill();

      qfy_ctx.fillStyle = '#8b9bb0';
      qfy_ctx.font = '10px sans-serif';
      qfy_ctx.textAlign = 'center';
      qfy_ctx.fillText(String(qfy_labels[qfy_i]).slice(0, 5), qfy_x + qfy_barW / 2, qfy_height - qfy_pad.bottom + 15);
      qfy_ctx.fillStyle = '#2f9bff';
      qfy_ctx.fillText(String(qfy_value), qfy_x + qfy_barW / 2, qfy_y - 5);
    });

    if (qfy_progress < 1) requestAnimationFrame(qfy_frame);
  }
  requestAnimationFrame(qfy_frame);
}

// 折线图（带增长动画）
function qfy_drawLine(qfy_canvas, qfy_labels, qfy_values, qfy_color) {
  const { qfy_ctx, qfy_width, qfy_height } = qfy_prepareCanvas(qfy_canvas);
  const qfy_pad = { top: 20, right: 16, bottom: 30, left: 34 };
  const qfy_max = Math.max(...qfy_values, 1);
  const qfy_plotW = qfy_width - qfy_pad.left - qfy_pad.right;
  const qfy_plotH = qfy_height - qfy_pad.top - qfy_pad.bottom;
  const qfy_step = qfy_values.length > 1 ? qfy_plotW / (qfy_values.length - 1) : qfy_plotW;

  const qfy_points = qfy_values.map((qfy_value, qfy_i) => ({
    x: qfy_pad.left + qfy_step * qfy_i,
    y: qfy_height - qfy_pad.bottom - (qfy_value / qfy_max) * qfy_plotH
  }));

  const qfy_start = performance.now();
  function qfy_frame(qfy_now) {
    const qfy_progress = Math.min(1, (qfy_now - qfy_start) / 650);
    const qfy_ease = 1 - Math.pow(1 - qfy_progress, 3);
    qfy_ctx.clearRect(0, 0, qfy_width, qfy_height);

    qfy_ctx.strokeStyle = '#e6eef8';
    qfy_ctx.beginPath();
    qfy_ctx.moveTo(qfy_pad.left, qfy_pad.top);
    qfy_ctx.lineTo(qfy_pad.left, qfy_height - qfy_pad.bottom);
    qfy_ctx.lineTo(qfy_width - qfy_pad.right, qfy_height - qfy_pad.bottom);
    qfy_ctx.stroke();

    qfy_ctx.strokeStyle = qfy_color;
    qfy_ctx.lineWidth = 2;
    qfy_ctx.beginPath();
    qfy_points.forEach((qfy_point, qfy_i) => {
      const qfy_y = qfy_height - qfy_pad.bottom - (qfy_height - qfy_pad.bottom - qfy_point.y) * qfy_ease;
      if (qfy_i === 0) qfy_ctx.moveTo(qfy_point.x, qfy_y);
      else qfy_ctx.lineTo(qfy_point.x, qfy_y);
    });
    qfy_ctx.stroke();

    qfy_points.forEach((qfy_point, qfy_i) => {
      const qfy_y = qfy_height - qfy_pad.bottom - (qfy_height - qfy_pad.bottom - qfy_point.y) * qfy_ease;
      qfy_ctx.fillStyle = '#fff';
      qfy_ctx.strokeStyle = qfy_color;
      qfy_ctx.lineWidth = 2;
      qfy_ctx.beginPath();
      qfy_ctx.arc(qfy_point.x, qfy_y, 3.4, 0, Math.PI * 2);
      qfy_ctx.fill();
      qfy_ctx.stroke();

      qfy_ctx.fillStyle = '#8b9bb0';
      qfy_ctx.font = '10px sans-serif';
      qfy_ctx.textAlign = 'center';
      qfy_ctx.fillText(qfy_labels[qfy_i], qfy_point.x, qfy_height - qfy_pad.bottom + 15);
      qfy_ctx.fillStyle = '#2f9bff';
      qfy_ctx.fillText(String(qfy_values[qfy_i]), qfy_point.x, qfy_y - 8);
    });

    if (qfy_progress < 1) requestAnimationFrame(qfy_frame);
  }
  requestAnimationFrame(qfy_frame);
}

// 重新绘制（窗口尺寸变化时）
function qfy_redrawCharts(qfy_stat) {
  const qfy_workCanvas = document.getElementById('qfy_chart_works');
  const qfy_newsCanvas = document.getElementById('qfy_chart_news');
  const qfy_trendCanvas = document.getElementById('qfy_chart_trend');

  if (qfy_workCanvas) {
    qfy_drawBar(
      qfy_workCanvas,
      qfy_stat.galleryCategories.map((qfy_item) => qfy_item.qfy_name),
      qfy_stat.galleryCategories.map((qfy_item) => Number(qfy_item.qfy_count)),
      '#2f9bff'
    );
  }
  if (qfy_newsCanvas) {
    qfy_drawBar(
      qfy_newsCanvas,
      qfy_stat.newsCategories.map((qfy_item) => qfy_item.qfy_name),
      qfy_stat.newsCategories.map((qfy_item) => Number(qfy_item.qfy_count)),
      '#6fc2ff'
    );
  }
  if (qfy_trendCanvas) {
    qfy_drawLine(
      qfy_trendCanvas,
      qfy_stat.userTrend.map((qfy_item) => qfy_item.qfy_day),
      qfy_stat.userTrend.map((qfy_item) => Number(qfy_item.qfy_count)),
      '#2f9bff'
    );
  }
}
