// 第 5 讲动图：对极几何——P 点在射线上滑动（深度未知），p2 沿极线滑动（约束）
(function () {
  var svg = document.getElementById('vslam5-epipolar');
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

  el('rect', { x: 20, y: 24, width: 820, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(430, 46, '对极几何：x₂ᵀ t^ R x₁ = 0', { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: '#1d4ed8' });

  // 几何布局：O1(90,240) O2(640,240)，P 在上方；两个成像平面（竖线）
  var O1 = { x: 100, y: 250 }, O2 = { x: 620, y: 250 };
  var plane1X = 210, plane2X = 540, planeTop = 90, planeBot = 235;
  el('line', { x1: plane1X, y1: planeTop, x2: plane1X, y2: planeBot, stroke: '#94a3b8', 'stroke-width': 3 });
  el('line', { x1: plane2X, y1: planeTop, x2: plane2X, y2: planeBot, stroke: '#94a3b8', 'stroke-width': 3 });
  txt(plane1X - 8, planeTop - 8, '成像平面 I₁', { 'text-anchor': 'middle', 'font-size': 10.5 });
  txt(plane2X + 8, planeTop - 8, '成像平面 I₂', { 'text-anchor': 'middle', 'font-size': 10.5 });
  el('circle', { cx: O1.x, cy: O1.y, r: 6, fill: '#2563eb' });
  el('circle', { cx: O2.x, cy: O2.y, r: 6, fill: '#059669' });
  txt(O1.x - 4, O1.y + 20, 'O₁（第 1 时刻）', { 'font-size': 11.5, fill: '#1d4ed8', 'font-weight': 700 });
  txt(O2.x - 4, O2.y + 20, 'O₂（第 2 时刻）', { 'font-size': 11.5, fill: '#047857', 'font-weight': 700 });
  // O1O2 连线（基线）
  el('line', { x1: O1.x, y1: O1.y, x2: O2.x, y2: O2.y, stroke: '#64748b', 'stroke-width': 1.4, 'stroke-dasharray': '7 4' });
  txt(360, 268, '平移 t（基线）', { 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b' });

  // 极点：O1O2 与两平面的交点
  function baseX(px0) { return O1.x + (px0 - O1.x) / (O2.x - O1.x) * (O2.x - O1.x); }
  var e1x = plane1X, e2x = plane2X;
  var ey = O1.y + (e1x - O1.x) / (O2.x - O1.x) * 0;
  // 基线是水平的 → 极点在 y=250
  var e1 = el('circle', { cx: e1x, cy: 250, r: 5, fill: '#d97706', opacity: 0 });
  var e2 = el('circle', { cx: e2x, cy: 250, r: 5, fill: '#d97706', opacity: 0 });
  txt(e1x, 264, '极点 e₁', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#b45309', opacity: 0 });
  txt(e2x, 264, '极点 e₂', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#b45309', opacity: 0 });

  // P 点：在 O1P 射线上滑动（深度 s 未知）
  var P = el('circle', { cx: 380, cy: 120, r: 7, fill: '#7c3aed', stroke: '#fff', 'stroke-width': 1.5 });
  var pTxt = txt(380, 104, 'P（3D 点，深度未知）', { 'text-anchor': 'middle', 'font-size': 11.5, fill: '#6d28d9', 'font-weight': 700 });
  // O1→P 与 O2→P 射线
  var ray1 = el('line', { x1: O1.x, y1: O1.y, x2: 380, y2: 120, stroke: 'rgba(37,99,235,0.6)', 'stroke-width': 1.6 });
  var ray2 = el('line', { x1: O2.x, y1: O2.y, x2: 380, y2: 120, stroke: 'rgba(5,150,105,0.6)', 'stroke-width': 1.6 });
  // p1 与 p2（射线与成像平面交点）
  function rayHitPlane(O, Pp, px0) {
    var u = (px0 - O.x) / (Pp.x - O.x);
    return { x: px0, y: O.y + u * (Pp.y - O.y) };
  }
  var p1 = el('circle', { cx: plane1X, cy: 120, r: 5.5, fill: '#2563eb', stroke: '#fff', 'stroke-width': 1.2 });
  var p2 = el('circle', { cx: plane2X, cy: 120, r: 5.5, fill: '#059669', stroke: '#fff', 'stroke-width': 1.2 });
  var p1Txt = txt(plane1X - 12, 118, 'p₁', { 'text-anchor': 'end', 'font-size': 12, fill: '#1d4ed8', 'font-weight': 700 });
  var p2Txt = txt(plane2X + 12, 118, 'p₂', { 'font-size': 12, fill: '#047857', 'font-weight': 700 });
  // 极线（过 p 与极点的直线，画在两平面之间）
  var epiLine = el('line', { x1: plane1X, y1: 120, x2: plane2X, y2: 120, stroke: '#d97706', 'stroke-width': 1.6, 'stroke-dasharray': '6 3', opacity: 0 });
  var epiTxt = txt(375, 76, '极线 l₂：p₂ 必在其上', { 'text-anchor': 'middle', 'font-size': 11.5, fill: '#b45309', 'font-weight': 700, opacity: 0 });
  // 深度滑动示意
  var slideHint = txt(380, 148, '', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#64748b', opacity: 0 });

  var status = document.getElementById('vslam5-status');
  var PH = [2.6, 3.0, 2.6, 2.6], TOTAL = 10.8;
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    var u;
    if (ph === 0) u = 0.55;
    else if (ph === 1) u = 0.25 + 0.5 * ((t - PH[0]) / PH[1]);
    else u = 0.75;
    // P 沿 O1 射线滑动（改变深度）
    var Px = O1.x + u * 620, Py = O1.y + u * (60 - O1.y);
    P.setAttribute('cx', Px); P.setAttribute('cy', Py);
    pTxt.setAttribute('x', Px); pTxt.setAttribute('y', Py - 14);
    ray1.setAttribute('x2', Px); ray1.setAttribute('y2', Py);
    ray2.setAttribute('x2', Px); ray2.setAttribute('y2', Py);
    var h1 = rayHitPlane(O1, { x: Px, y: Py }, plane1X);
    var h2 = rayHitPlane(O2, { x: Px, y: Py }, plane2X);
    p1.setAttribute('cx', h1.x); p1.setAttribute('cy', h1.y);
    p2.setAttribute('cx', h2.x); p2.setAttribute('cy', h2.y);
    p1Txt.setAttribute('x', h1.x - 10); p1Txt.setAttribute('y', h1.y - 4);
    p2Txt.setAttribute('x', h2.x + 10); p2Txt.setAttribute('y', h2.y - 4);
    // 极线：过 p2 与 e2
    epiLine.setAttribute('x1', h1.x); epiLine.setAttribute('y1', h1.y);
    epiLine.setAttribute('x2', h2.x); epiLine.setAttribute('y2', h2.y);
    var showEpi = ph >= 2;
    epiLine.setAttribute('opacity', showEpi ? 0.9 : 0);
    epiTxt.setAttribute('opacity', showEpi ? 1 : 0);
    epiTxt.setAttribute('x', (h1.x + h2.x) / 2);
    epiTxt.setAttribute('y', Math.min(h1.y, h2.y) - 26);
    e1.setAttribute('opacity', showEpi ? 1 : 0);
    e2.setAttribute('opacity', showEpi ? 1 : 0);
    svg.querySelectorAll('[data-e1]').forEach(function (n) { n.setAttribute('opacity', showEpi ? 1 : 0); });
    slideHint.setAttribute('x', Px); slideHint.setAttribute('y', Py + 22);
    slideHint.setAttribute('opacity', ph === 1 ? 1 : 0);
    slideHint.textContent = ph === 1 ? '深度 s 未知 → P 可以在这条射线上的任意位置' : '';
    if (status) {
      status.textContent = ['两个相机看同一个点：O₁P 与 O₂P 两条射线',
        'P 的深度未知——在射线上滑动，p₂ 跟着动',
        '但无论 P 在哪，p₂ 永远落在极线 l₂ 上！这就是对极约束',
        '约束里的系数矩阵 E = t^R——八点法求 E，SVD 分解出 R,t（深度四选一）'][ph];
    }
  }
  // 极点文字标记（用 data-e1 便于统一控制透明度）
  var e1t = txt(e1x, 264, '极点 e₁', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#b45309' });
  var e2t = txt(e2x, 264, '极点 e₂', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#b45309' });
  e1t.setAttribute('data-e1', 1); e1t.setAttribute('opacity', 0);
  e2t.setAttribute('data-e1', 1); e2t.setAttribute('opacity', 0);
  e1.setAttribute('data-e1', 1); e2.setAttribute('data-e1', 1);
  e1.setAttribute('opacity', 0); e2.setAttribute('opacity', 0);
  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    if (t >= TOTAL) t = 0;
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam5-epipolar"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
