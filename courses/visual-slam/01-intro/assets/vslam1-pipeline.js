// 第 1 讲动图：视觉 SLAM 框架——前端逐帧估计 → 误差累积漂移 → 回环检测 → 轨迹拉回修正
(function () {
  var svg = document.getElementById('vslam1-pipeline');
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

  // 左板：前端（视觉里程计）逐帧估计
  el('rect', { x: 20, y: 24, width: 400, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(220, 48, '前端 · 视觉里程计（帧间运动）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });
  var frames = [];
  for (var i = 0; i < 5; i++) {
    var fx = 44 + i * 74, fy = 70;
    frames.push(el('rect', { x: fx, y: fy, width: 58, height: 44, rx: 4, fill: '#0f172a', stroke: '#334155', opacity: 0 }));
    var dot = el('circle', { cx: fx + 29, cy: fy + 22, r: 3.5, fill: '#f59e0b', opacity: 0 });
    txt(fx + 29, fy + 60, 'k=' + i, { 'text-anchor': 'middle', 'font-size': 10.5 });
    frames.push(dot);
  }
  var voArrows = [];
  for (var j = 0; j < 4; j++) {
    voArrows.push(el('line', { x1: 44 + j * 74 + 58, y1: 92, x2: 44 + (j + 1) * 74 - 4, y2: 92, stroke: '#2563eb', 'stroke-width': 2, 'marker-end': 'url(#v1-arrow)', opacity: 0 }));
  }
  txt(220, 156, 'x₀ → x₁ → x₂ → x₃ → x₄（相邻帧间运动）', { 'text-anchor': 'middle', 'font-size': 11.5 });
  var defs = el('defs', {});
  var mk = el('marker', { id: 'v1-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' }, mk);
  txt(220, 186, '前端只管相邻两帧：短时精确', { 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b' });
  // 四模块条
  var mods = [['前端', 'rgba(37,99,235,0.15)', '#1d4ed8'], ['后端', 'rgba(124,58,237,0.15)', '#6d28d9'], ['回环', 'rgba(217,119,6,0.15)', '#b45309'], ['建图', 'rgba(5,150,105,0.15)', '#047857']];
  mods.forEach(function (m, i) {
    var mx = 40 + i * 96;
    el('rect', { x: mx, y: 210, width: 82, height: 44, rx: 8, fill: m[1], stroke: 'var(--rule)' });
    txt(mx + 41, 236, m[0], { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: m[2] });
    if (i < 3) el('line', { x1: mx + 82, y1: 232, x2: mx + 96, y2: 232, stroke: '#64748b', 'stroke-width': 1.5, 'marker-end': 'url(#v1-arrow)' });
  });
  txt(220, 284, '特征点法 or 直接法 → 滤波 / 图优化', { 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b' });

  // 右板：轨迹漂移与回环修正
  el('rect', { x: 440, y: 24, width: 400, height: 296, rx: 10, fill: 'rgba(5,150,105,0.04)', stroke: 'var(--rule)' });
  txt(640, 48, '长时间运动：漂移与回环修正', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#047857' });
  var cx0 = 640, cy0 = 176, R = 88;
  // 真实轨迹（圆，回到起点）
  var truePts = [];
  for (var a = 0; a <= 32; a++) {
    var th = a / 32 * Math.PI * 1.85 - Math.PI / 2;
    truePts.push([cx0 + R * Math.cos(th), cy0 + R * Math.sin(th)]);
  }
  el('polyline', { points: truePts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: 'rgba(5,150,105,0.8)', 'stroke-width': 2, 'stroke-dasharray': '6 4' });
  txt(truePts[32][0] - 14, truePts[32][1] - 8, '真实轨迹', { 'font-size': 11, fill: '#047857' });
  // 估计轨迹：跟着真实走但逐渐外漂
  function driftPts(k) {
    var pts = [];
    for (var a2 = 0; a2 <= k; a2++) {
      var th2 = a2 / 32 * Math.PI * 1.85 - Math.PI / 2;
      var off = Math.pow(a2 / 32, 2) * 26;
      pts.push([cx0 + (R + off) * Math.cos(th2), cy0 + (R + off) * Math.sin(th2)]);
    }
    return pts;
  }
  var est = el('polyline', { points: '', fill: 'none', stroke: '#2563eb', 'stroke-width': 2.4 });
  var estFixed = el('polyline', { points: '', fill: 'none', stroke: '#2563eb', 'stroke-width': 2.4, opacity: 0 });
  // 回环标记点（真实轨迹终点附近）
  var loopA = el('circle', { cx: cx0 + R * Math.cos(Math.PI * 0.85 - Math.PI / 2), cy: cy0 + R * Math.sin(Math.PI * 0.85 - Math.PI / 2), r: 6, fill: 'none', stroke: '#d97706', 'stroke-width': 2, opacity: 0 });
  var loopB = el('circle', { cx: truePts[32][0], cy: truePts[32][1], r: 6, fill: 'none', stroke: '#d97706', 'stroke-width': 2, opacity: 0 });
  txt(cx0, 300, '回环："我回到了见过的地方"', { 'text-anchor': 'middle', 'font-size': 11, fill: '#b45309' });

  var status = document.getElementById('vslam1-status');
  var PH = [2.6, 2.6, 2.4, 2.6], TOTAL = PH[0] + PH[1] + PH[2] + PH[3];
  function phaseAt(t) {
    var acc = 0;
    for (var i2 = 0; i2 < 4; i2++) { if (t < acc + PH[i2]) return i2; acc += PH[i2]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    // 帧与箭头逐相位出现
    for (var i3 = 0; i3 < 5; i3++) {
      var base = frames[i3 * 2], dot = frames[i3 * 2 + 1];
      base.setAttribute('opacity', ph >= 1 || i3 === 0 ? 1 : 0);
      dot.setAttribute('opacity', ph >= 1 || i3 === 0 ? 1 : 0);
    }
    voArrows.forEach(function (ar, j2) { ar.setAttribute('opacity', (ph === 1 && j2 <= Math.floor((t - PH[0]) / 0.65)) || ph >= 2 ? 1 : 0); });
    // 估计轨迹
    var kk;
    if (ph === 0) kk = 4;
    else if (ph === 1) kk = 4 + Math.floor((t - PH[0]) / 0.65) * 7;
    else kk = 32;
    kk = Math.min(32, kk);
    est.setAttribute('points', driftPts(kk).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '));
    loopA.setAttribute('opacity', ph >= 2 ? 1 : 0);
    loopB.setAttribute('opacity', ph >= 2 ? 1 : 0);
    // 回环修正：估计轨迹向真实轨迹收缩
    var u = ph === 3 ? Math.min(1, (t - PH[0] - PH[1] - PH[2]) / PH[3]) : 0;
    var fixed = [];
    var dp = driftPts(32);
    for (var a3 = 0; a3 < dp.length; a3++) {
      var off2 = Math.pow(a3 / 32, 2) * 26 * (1 - u);
      var th3 = a3 / 32 * Math.PI * 1.85 - Math.PI / 2;
      fixed.push([cx0 + (R + off2) * Math.cos(th3), cy0 + (R + off2) * Math.sin(th3)]);
    }
    estFixed.setAttribute('points', fixed.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '));
    estFixed.setAttribute('opacity', ph === 3 ? 1 : 0);
    est.setAttribute('opacity', ph === 3 ? (1 - u) * 1 : 1);
    if (status) {
      status.textContent = ['传感器数据 → 前端估计相邻帧运动 x₀→x₁→…',
        '帧间运动拼接成轨迹：误差累积 → 逐渐漂移',
        '回环检测：识别"回到见过的地方"（两个黄圈）',
        '把漂移的轨迹"拉回来"——后端优化修正累计误差'][ph];
    }
  }
  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    if (t >= TOTAL) t = 0;
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam1-pipeline"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
