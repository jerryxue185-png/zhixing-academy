// 第四章动图：GG-CNN 式三热图 → grasp rectangle 生成过程
// 阶段：① quality heatmap 找峰值 ② cos/sin 合成角度 ③ width 取值 ④ 投影回深度图成抓取框
(function () {
  var svg = document.getElementById('ch4-ggcnn');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function txt(x, y, s, attrs, parent) {
    var a = { x: x, y: y, 'font-size': 11.5, fill: '#475569' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a, parent);
    t.textContent = s;
    return t;
  }

  // 目标抓取参数（像素坐标，面板 190×150 内）
  var gx = 108, gy = 78, gtheta = -28, gw = 66, gh = 26;
  var rad = gtheta * Math.PI / 180;

  function panel(x0, title, color) {
    var g = el('g', {});
    el('rect', { x: x0 + 16, y: 30, width: 190, height: 150, rx: 8, fill: '#0f172a' }, g);
    var t = el('text', { x: x0 + 111, y: 22, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: color }, g);
    t.textContent = title;
    return g;
  }
  // 深度图：桌面 + 三个物体
  var gD = panel(0, 'depth image（输入）', '#2563eb');
  el('rect', { x: 26, y: 130, width: 170, height: 40, rx: 4, fill: '#1e293b' }, gD);
  el('ellipse', { cx: 70, cy: 92, rx: 30, ry: 22, fill: '#334155', stroke: '#64748b' }, gD);
  el('ellipse', { cx: 150, cy: 82, rx: 26, ry: 26, fill: '#334155', stroke: '#64748b' }, gD);
  el('ellipse', { cx: 110, cy: 128, rx: 24, ry: 14, fill: '#475569', stroke: '#94a3b8' }, gD);
  txt(111, 196, '桌面 + 物体（单通道深度）', { 'text-anchor': 'middle', 'font-size': 10.5 }, gD);

  // quality heatmap
  var gQ = panel(216, 'quality + position map', '#059669');
  var defs = el('defs', {}, svg);
  var rg = el('radialGradient', { id: 'qg', cx: '50%', cy: '50%', r: '50%' }, defs);
  el('stop', { offset: '0%', 'stop-color': 'rgba(94,234,212,0.95)' }, rg);
  el('stop', { offset: '100%', 'stop-color': 'rgba(94,234,212,0)' }, rg);
  el('rect', { x: 232, y: 40, width: 158, height: 130, fill: 'rgba(15,23,42,0.6)' }, gQ);
  var blob2 = el('circle', { cx: 246 + 26, cy: 60 + 20, r: 26, fill: 'url(#qg)', opacity: 0.35 }, gQ);
  var blob3 = el('circle', { cx: 246 + 130, cy: 60 + 26, r: 30, fill: 'url(#qg)', opacity: 0.45 }, gQ);
  var blob1 = el('circle', { cx: 246 + gx, cy: 46 + gy, r: 34, fill: 'url(#qg)' }, gQ);
  var peak = el('circle', { cx: 216 + 16 + gx, cy: 30 + gy, r: 4.5, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1, opacity: 0 }, gQ);
  txt(311, 196, '逐像素质量分：峰值 = 最优抓取中心', { 'text-anchor': 'middle', 'font-size': 10.5 }, gQ);

  // cos/sin → 角度
  var gA = panel(432, 'cos map + sin map → θ', '#d97706');
  el('rect', { x: 448, y: 40, width: 158, height: 130, fill: 'rgba(15,23,42,0.6)' }, gA);
  var cx0 = 527, cy0 = 105;
  el('circle', { cx: cx0, cy: cy0, r: 40, fill: 'none', stroke: 'rgba(251,191,36,0.4)', 'stroke-dasharray': '4 3' }, gA);
  var aLine = el('line', { x1: cx0, y1: cy0, x2: cx0 + 40, y2: cy0, stroke: '#fbbf24', 'stroke-width': 3, 'stroke-linecap': 'round' }, gA);
  txt(cx0, cy0 + 60, 'atan2(sin, cos) 解出角度', { 'text-anchor': 'middle', 'font-size': 10.5 }, gA);
  txt(cx0, 58, '用 cos/sin 编码规避 ±180° 歧义', { 'text-anchor': 'middle', 'font-size': 10, fill: '#94a3b8' }, gA);

  // width map → 抓取框
  var gW = panel(648, 'width map → grasp rect', '#7c3aed');
  el('rect', { x: 664, y: 40, width: 158, height: 130, fill: 'rgba(15,23,42,0.6)' }, gW);
  var wx0 = 648 + 16 + gx, wy0 = 30 + gy;
  var rect = el('g', { opacity: 0 }, gW);
  el('rect', { x: wx0 - gw / 2, y: wy0 - gh / 2, width: gw, height: gh, rx: 3, fill: 'rgba(167,139,250,0.22)', stroke: '#a78bfa', 'stroke-width': 2, transform: 'rotate(' + gtheta + ' ' + wx0 + ' ' + wy0 + ')' }, rect);
  el('line', { x1: wx0 - gw / 2, y1: wy0, x2: wx0 + gw / 2, y2: wy0, stroke: '#a78bfa', 'stroke-width': 2, transform: 'rotate(' + gtheta + ' ' + wx0 + ' ' + wy0 + ')' }, rect);
  txt(827, 196, '(x, y, w, h, θ) 五参数齐了', { 'text-anchor': 'middle', 'font-size': 10.5 }, gW);

  // 深度图上的最终叠加框（阶段④）
  var final = el('g', { opacity: 0 }, gD);
  el('rect', { x: 16 + gx - gw / 2, y: 30 + gy - gh / 2, width: gw, height: gh, rx: 3, fill: 'rgba(249,115,22,0.2)', stroke: '#f97316', 'stroke-width': 2.2, transform: 'rotate(' + gtheta + ' ' + (16 + gx) + ' ' + (30 + gy) + ')' }, final);

  var status = document.getElementById('ggcnn-status');
  var PH = [2.4, 2.4, 2.0, 2.6], TOTAL = 9.4;
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    peak.setAttribute('opacity', ph >= 1 ? 1 : (ph === 0 ? (Math.floor(t * 3) % 2 ? 0.3 : 1) : 0));
    var ang = ph >= 2 ? gtheta : (ph >= 1 ? -60 : 0);
    aLine.setAttribute('x2', cx0 + 40 * Math.cos(ang * Math.PI / 180));
    aLine.setAttribute('y2', cy0 + 40 * Math.sin(ang * Math.PI / 180));
    rect.setAttribute('opacity', ph >= 3 ? 1 : 0);
    final.setAttribute('opacity', ph === 3 ? (Math.floor(t * 2.5) % 2 ? 0.75 : 1) : 0);
    if (status) {
      status.textContent = ['① 网络输出 quality 热图，峰值即抓取中心', '② cos/sin 两张图 → atan2 合成抓取角 θ', '③ width map 给出夹爪开口宽度', '④ 投影回深度图：2D 矩形 → 深度查询 → 3D 抓取位姿'][ph];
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
  var btn = svg.ownerDocument.querySelector('[data-replay="ch4-ggcnn"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
