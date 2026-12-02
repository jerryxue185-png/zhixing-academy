// 第 4 讲动图：非线性最小二乘的迭代下降——非凸代价函数与初值敏感性
// 两个起点同时做高斯牛顿式下降：一个收敛到全局最优，一个掉进局部极小
(function () {
  var svg = document.getElementById('vslam4-gn');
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
  var mk = el('marker', { id: 'v4-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' }, mk);

  el('rect', { x: 20, y: 24, width: 820, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(430, 48, '迭代下降：J^T J Δx = −J^T f  →  x ← x + Δx  （非凸代价，初值敏感）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });

  // 代价函数：F(x) = 0.06*(x^2-9)^2 + 0.15x  （非凸，两个极小）
  function F(x) { return 0.06 * Math.pow(x * x - 9, 2) + 0.15 * x; }
  function dF(x) { return 0.06 * 2 * (x * x - 9) * 2 * x + 0.15; }
  var X0 = 60, X1 = 800, Y0 = 280, Y1 = 70;
  var xmin = -4.2, xmax = 4.2, ymin = -1.2, ymax = 16;
  function px(x) { return X0 + (x - xmin) / (xmax - xmin) * (X1 - X0); }
  function py(v) { return Y0 - (v - ymin) / (ymax - ymin) * (Y0 - Y1); }
  // 坐标轴
  el('line', { x1: X0, y1: Y0 + 10, x2: X1 + 8, y2: Y0 + 10, stroke: '#94a3b8', 'stroke-width': 1.2, 'marker-end': 'url(#v4-arrow)' });
  el('line', { x1: X0, y1: Y0 + 10, x2: X0, y2: Y1 - 8, stroke: '#94a3b8', 'stroke-width': 1.2, 'marker-end': 'url(#v4-arrow)' });
  txt(X1 + 2, Y0 + 24, 'x', { 'font-size': 11 });
  txt(X0 - 18, Y1 - 4, 'F(x)', { 'font-size': 11 });
  // 曲线
  var curve = [];
  for (var xx = xmin; xx <= xmax; xx += 0.02) curve.push(px(xx).toFixed(1) + ',' + py(F(xx)).toFixed(1));
  el('polyline', { points: curve.join(' '), fill: 'none', stroke: '#2563eb', 'stroke-width': 2.4 });
  // 极小点标注
  txt(px(-2.96), py(F(-2.96)) + 20, '局部极小', { 'text-anchor': 'middle', 'font-size': 11, fill: '#b45309' });
  txt(px(2.86), py(F(2.86)) + 20, '全局极小', { 'text-anchor': 'middle', 'font-size': 11, fill: '#047857' });
  el('circle', { cx: px(-2.96), cy: py(F(-2.96)), r: 4, fill: '#d97706' });
  el('circle', { cx: px(2.86), cy: py(F(2.86)), r: 4, fill: '#059669' });

  // 两条迭代轨迹（预计算：简化 GN，步长阻尼 0.22）
  function runIter(x0, steps) {
    var seq = [x0];
    var x = x0;
    for (var i = 0; i < steps; i++) {
      var g = dF(x);
      x = x - 0.22 * g;
      seq.push(x);
    }
    return seq;
  }
  var seqA = runIter(3.6, 24);   // 收敛到全局极小
  var seqB = runIter(-3.7, 24);  // 掉进局部极小
  var dotsA = [], dotsB = [];
  seqA.forEach(function (x, i) {
    dotsA.push(el('circle', { cx: px(x), cy: py(F(x)), r: i === 0 ? 6 : 3.4, fill: i === 0 ? '#059669' : 'rgba(5,150,105,0.75)', stroke: '#fff', 'stroke-width': 0.8, opacity: 0 }));
  });
  seqB.forEach(function (x, i) {
    dotsB.push(el('circle', { cx: px(x), cy: py(F(x)), r: i === 0 ? 6 : 3.4, fill: i === 0 ? '#d97706' : 'rgba(217,119,6,0.75)', stroke: '#fff', 'stroke-width': 0.8, opacity: 0 }));
  });
  var trailA = el('polyline', { points: '', fill: 'none', stroke: 'rgba(5,150,105,0.6)', 'stroke-width': 1.6 });
  var trailB = el('polyline', { points: '', fill: 'none', stroke: 'rgba(217,119,6,0.6)', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
  var lblA = txt(px(3.6), py(F(3.6)) - 16, '初值 x₀=3.6', { 'font-size': 11.5, fill: '#047857', 'font-weight': 700, opacity: 0 });
  var lblB = txt(px(-3.7), py(F(-3.7)) - 16, '初值 x₀=-3.7', { 'font-size': 11.5, fill: '#b45309', 'font-weight': 700, opacity: 0 });
  var status = document.getElementById('vslam4-status');

  var TOTAL = 8.4, INTRO = 1.6, STEPT = 0.28;
  function render(t) {
    var n = t < INTRO ? 0 : Math.min(seqA.length, Math.floor((t - INTRO) / STEPT) + 1);
    var pa = [], pb = [];
    for (var i = 0; i < seqA.length; i++) {
      dotsA[i].setAttribute('opacity', i < n ? 1 : 0);
      dotsB[i].setAttribute('opacity', i < n ? 1 : 0);
      if (i < n) { pa.push(px(seqA[i]).toFixed(1) + ',' + py(F(seqA[i])).toFixed(1)); pb.push(px(seqB[i]).toFixed(1) + ',' + py(F(seqB[i])).toFixed(1)); }
    }
    trailA.setAttribute('points', pa.join(' '));
    trailB.setAttribute('points', pb.join(' '));
    lblA.setAttribute('opacity', n > 0 ? 1 : 0);
    lblB.setAttribute('opacity', n > 0 ? 1 : 0);
    if (status) {
      status.textContent = t < INTRO ? '非线性最小二乘：迭代求解，从初始估计出发不断下降'
        : (n >= seqA.length ? '两个初值都收敛了——但一个到全局极小、一个被"锁"在局部极小。SLAM 的代价函数非凸：初值很重要！'
        : '绿：x₀=3.6 → 全局极小 ｜ 橙：x₀=-3.7 → 局部极小（同一算法，不同命运）');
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
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam4-gn"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
