// 第五章动图：Diffusion 去噪生成轨迹——从纯噪声逐步"去噪"出一条光滑的专家式轨迹
// 阶段：T 步噪声 → 逐步去噪 → 最终轨迹 + 噪声重采样循环
(function () {
  var svg = document.getElementById('ch5-diffusion');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function txt(x, y, s, attrs) {
    var a = { x: x, y: y, 'font-size': 12, fill: '#475569' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a);
    t.textContent = s;
    return t;
  }

  var W = 860;
  // 左：去噪过程板；右：目标（专家）轨迹板
  el('rect', { x: 20, y: 24, width: 500, height: 286, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  el('rect', { x: 540, y: 24, width: 300, height: 286, rx: 10, fill: 'rgba(5,150,105,0.04)', stroke: 'var(--rule)' });
  txt(270, 48, '逐步去噪（模型学的降噪过程）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });
  txt(690, 48, '专家轨迹（数据分布）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#047857' });

  // 目标轨迹（三次贝塞尔式平滑曲线，供右板展示与左板最终态对齐）
  var goalPts = [];
  for (var i = 0; i <= 40; i++) {
    var u = i / 40;
    var x = 60 + u * 420;
    var y = 250 - 90 * Math.sin(u * Math.PI) - 40 * u + 14 * Math.sin(u * Math.PI * 2);
    goalPts.push([x, y]);
  }
  var goalStr = goalPts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  el('polyline', { points: goalStr, fill: 'none', stroke: '#059669', 'stroke-width': 3, 'stroke-linecap': 'round' });
  el('circle', { cx: goalPts[0][0], cy: goalPts[0][1], r: 5, fill: '#059669' });
  txt(62, 270, '起点', { 'font-size': 11, fill: '#047857' });
  txt(452, 152, '终点', { 'font-size': 11, fill: '#047857' });
  txt(690, 276, '生成结果应对齐专家数据的分布', { 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b' });

  // 左板：噪声粒子云 + 轨迹
  var cloud = el('g', {});
  var N = 220, parts = [];
  var rnd = (function () { var s = 42; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (var k = 0; k < N; k++) {
    var px = 60 + rnd() * 420, py = 70 + rnd() * 190;
    parts.push([px, py]);
    el('circle', { cx: px, cy: py, r: 1.8, fill: 'rgba(100,116,139,0.55)' }, cloud);
  }
  var cur = el('polyline', { points: '', fill: 'none', stroke: '#2563eb', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 });
  var ghost = el('polyline', { points: '', fill: 'none', stroke: 'rgba(5,150,105,0.35)', 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0 });

  var status = document.getElementById('diff-status');
  var STEPS = 8;           // 去噪步数
  var HOLD = 1.6, CYC = STEPS * 0.7 + HOLD;
  function lerp(a, b, u) { return a + (b - a) * u; }
  function noisyPath(u) {
    // u: 0=纯噪声 1=目标轨迹；残差幅度随 (1-u) 缩放 + 高频扰动
    var amp = (1 - u) * (1 - u);
    var pts = [];
    for (var i = 0; i < goalPts.length; i++) {
      var g = goalPts[i];
      var nx = g[0] + amp * 60 * Math.sin(i * 0.9 + u * 20) * (0.5 + 0.5 * Math.sin(i * 2.3 + u * 31));
      var ny = g[1] + amp * 55 * Math.cos(i * 1.3 + u * 17) * (0.5 + 0.5 * Math.cos(i * 1.7 + u * 11));
      pts.push([nx, ny]);
    }
    return pts;
  }
  function render(t) {
    var cycle = t % CYC;
    var u, ph;
    if (cycle < STEPS * 0.7) {
      var step = Math.floor(cycle / 0.7);          // 当前去噪步
      var frac = (cycle - step * 0.7) / 0.7;       // 步内进度
      u = (step + frac) / STEPS;
      ph = 'denoise';
    } else {
      u = 1; ph = 'hold';
    }
    var pts = noisyPath(u);
    var cloudOp = Math.max(0, 1 - u * 1.4);
    cloud.setAttribute('opacity', cloudOp.toFixed(2));
    cur.setAttribute('points', pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '));
    cur.setAttribute('opacity', (0.25 + u * 0.75).toFixed(2));
    ghost.setAttribute('points', goalStr);
    ghost.setAttribute('opacity', (ph === 'hold' ? 0.8 : 0.3).toFixed(2));
    if (status) {
      var stepNo = Math.min(STEPS, Math.ceil(Math.min(1, (ph === 'hold' ? 1 : cycle / (STEPS * 0.7))) * STEPS));
      status.textContent = ph === 'hold'
        ? '第 ' + STEPS + ' 步完成：生成轨迹 → 重采样循环'
        : '去噪第 ' + stepNo + ' / ' + STEPS + ' 步：噪声 → 轨迹分布';
    }
  }
  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  var btn = svg.ownerDocument.querySelector('[data-replay="ch5-diffusion"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
