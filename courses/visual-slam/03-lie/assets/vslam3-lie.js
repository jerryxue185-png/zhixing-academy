// 第 3 讲动图：切空间上的小量加法 → 指数映射 → 流形上的旋转更新（扰动模型）
(function () {
  var svg = document.getElementById('vslam3-lie');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function txt(x, y, s, attrs) {
    var a = { x: x, y: y, 'font-size': 11.5, fill: '#475569' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a);
    t.textContent = s;
    return t;
  }
  var defs = el('defs', {});
  var mk = el('marker', { id: 'v3-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' }, mk);

  /* ---------- 左板：流形、切空间与指数映射 ---------- */
  el('rect', { x: 20, y: 24, width: 400, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(220, 48, '李群（流形）与切空间（李代数）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });
  // 流形：一段圆弧（示意 SO(3) 低维流形）
  var cx0 = 220, cy0 = 268, R = 170;
  var arcPts = [];
  for (var a = -80; a <= 80; a++) {
    var th = a * Math.PI / 180;
    arcPts.push([cx0 + R * Math.sin(th), cy0 - R * Math.cos(th)]);
  }
  el('path', { d: 'M ' + arcPts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L '), fill: 'none', stroke: 'rgba(37,99,235,0.55)', 'stroke-width': 3 });
  txt(58, 118, 'SO(3) 流形', { 'font-size': 11.5, fill: '#1d4ed8', 'font-weight': 700 });
  txt(58, 134, '（9 元素 3 自由度的曲面）', { 'font-size': 10, fill: '#64748b' });
  // 当前点 R（弧中部）
  var thR = 0;
  var Rx = cx0 + R * Math.sin(thR), Ry = cy0 - R * Math.cos(thR);
  var ptR = el('circle', { cx: Rx, cy: Ry, r: 6.5, fill: '#2563eb', stroke: '#fff', 'stroke-width': 1.6 });
  txt(Rx + 12, Ry + 4, 'R', { 'font-size': 13, fill: '#1d4ed8', 'font-weight': 700 });
  // 切空间：过 R 的切线（水平线示意）+ φ 轴
  el('line', { x1: 60, y1: Ry, x2: 384, y2: Ry, stroke: '#d97706', 'stroke-width': 1.6, 'marker-end': 'url(#v3-arrow)', opacity: 0.85 });
  txt(372, Ry - 8, '切空间 so(3)', { 'font-size': 11, fill: '#b45309', 'font-weight': 700 });
  txt(372, Ry + 14, '（向量空间：有加法）', { 'font-size': 10, fill: '#b45309' });
  // 切空间上的小量 Δφ
  var dphi = el('circle', { cx: Rx, cy: Ry, r: 5.5, fill: '#d97706', opacity: 0 });
  var dphiTxt = txt(Rx, Ry - 16, '', { 'font-size': 11.5, fill: '#b45309', 'font-weight': 700 });
  // 映射回流形的 R'
  var ptRp = el('circle', { cx: Rx, cy: Ry, r: 6, fill: '#059669', stroke: '#fff', 'stroke-width': 1.5, opacity: 0 });
  var rpTxt = txt(Rx + 14, Ry + 16, '', { 'font-size': 12.5, fill: '#047857', 'font-weight': 700 });
  // exp 映射虚线
  var expLine = el('line', { x1: Rx, y1: Ry, x2: Rx, y2: Ry, stroke: '#059669', 'stroke-width': 1.4, 'stroke-dasharray': '4 3', opacity: 0 });

  /* ---------- 右板：两种求导模型 ---------- */
  el('rect', { x: 440, y: 24, width: 400, height: 296, rx: 10, fill: 'rgba(124,58,237,0.04)', stroke: 'var(--rule)' });
  txt(640, 48, '求 ∂(Rp)/∂R 的两种模型', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#6d28d9' });
  function modelBox(y0, title, color, line1, line2, hl) {
    el('rect', { x: 462, y: y0, width: 356, height: 96, rx: 8, fill: hl ? 'rgba(217,119,6,0.10)' : 'var(--bg2)', stroke: hl ? '#d97706' : 'var(--rule)' });
    txt(482, y0 + 22, title, { 'font-size': 12, 'font-weight': 700, fill: color });
    txt(482, y0 + 50, line1, { 'font-size': 12.5, fill: 'var(--fg)', 'font-weight': 700 });
    txt(482, y0 + 74, line2, { 'font-size': 10.5, fill: hl ? '#b45309' : '#64748b' });
  }
  modelBox(64, '① 导数模型：在李代数上加小量', '#334155',
    '∂(Rp)/∂R = −(Rp)^ J_l(φ)', '含左雅可比 J_l——形式麻烦，计算要多一步', false);
  modelBox(176, '② 扰动模型：在李群上左乘小量', '#b45309',
    '∂(Rp)/∂Δφ = −(Rp)^', 'J_l 消失——更简洁，实际中都用它', true);
  txt(640, 300, '求完导后更新：R ← exp(Δφ^) · R（左乘更新量）', { 'text-anchor': 'middle', 'font-size': 12, fill: '#047857', 'font-weight': 700 });

  var status = document.getElementById('vslam3-status');
  var PH = [2.4, 2.6, 2.4, 2.4], TOTAL = 9.8;
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    var u = ph === 0 ? 0 : (ph === 1 ? Math.min(1, (t - PH[0]) / PH[1]) : 1);
    // Δφ 在切空间上移动
    var dx = u * 118;
    dphi.setAttribute('cx', Rx + dx);
    dphi.setAttribute('opacity', ph >= 1 ? 1 : 0);
    dphiTxt.setAttribute('x', Rx + dx);
    dphiTxt.setAttribute('y', Ry - 18);
    dphiTxt.textContent = ph >= 1 ? 'Δφ（切空间加法）' : '';
    // R' 沿流形移动：角度 = u * 30°
    var th2 = u * 30 * Math.PI / 180;
    var x2 = cx0 + R * Math.sin(th2), y2 = cy0 - R * Math.cos(th2);
    ptRp.setAttribute('cx', x2); ptRp.setAttribute('cy', y2);
    ptRp.setAttribute('opacity', ph >= 2 ? 1 : 0);
    rpTxt.setAttribute('x', x2 + 12); rpTxt.setAttribute('y', y2 + 18);
    rpTxt.textContent = ph >= 2 ? "R' = exp(Δφ^) R" : '';
    expLine.setAttribute('x1', Rx + dx); expLine.setAttribute('y1', Ry);
    expLine.setAttribute('x2', x2); expLine.setAttribute('y2', y2);
    expLine.setAttribute('opacity', ph >= 2 ? 0.9 : 0);
    if (status) {
      status.textContent = ['SO(3) 是 9 维空间里的 3 维流形——曲面上没有好的加法',
        '但切空间（李代数 so(3)）是向量空间：Δφ 可以直接加',
        '指数映射把切空间的点映回流形：R\' = exp(Δφ^)·R',
        '扰动模型由此而来：小量直接在李群上左乘，J_l 消失'][ph];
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
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam3-lie"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
