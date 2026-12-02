// 第 2 讲动图：同一次旋转的四种表示实时联动
// 左：绕 z 轴的平面旋转（顶视图，θ 从 0 到 90°）；右：旋转矩阵 / 旋转向量 / 四元数的数值同步变化
(function () {
  var svg = document.getElementById('vslam2-rotation');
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
  var mk = el('marker', { id: 'v2-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' }, mk);

  // 左板：旋转演示
  el('rect', { x: 20, y: 24, width: 380, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(210, 48, '绕 z 轴旋转（顶视图）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });
  var cx = 210, cy = 172, R = 96;
  el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: '#cbd5e1', 'stroke-dasharray': '5 4' });
  el('line', { x1: cx - 120, y1: cy, x2: cx + 120, y2: cy, stroke: '#94a3b8', 'stroke-width': 1.2, 'marker-end': 'url(#v2-arrow)' });
  el('line', { x1: cx, y1: cy + 110, x2: cx, y2: cy - 110, stroke: '#94a3b8', 'stroke-width': 1.2, 'marker-end': 'url(#v2-arrow)' });
  txt(cx + 126, cy + 4, 'x', { 'font-size': 11, fill: '#64748b' });
  txt(cx - 12, cy - 114, 'y', { 'font-size': 11, fill: '#64748b' });
  // 单位向量 e1 与旋转后的 e1'
  var e1 = el('line', { x1: cx, y1: cy, x2: cx + R, y2: cy, stroke: 'rgba(100,116,139,0.8)', 'stroke-width': 2.4, 'marker-end': 'url(#v2-arrow)' });
  txt(cx + R - 6, cy - 10, 'e₁', { 'font-size': 12, fill: '#64748b' });
  var e1p = el('line', { x1: cx, y1: cy, x2: cx + R, y2: cy, stroke: '#2563eb', 'stroke-width': 3, 'marker-end': 'url(#v2-arrow)' });
  txt(cx + 8, cy - 14, 'O', { 'font-size': 11, fill: '#334155' });
  // 角度弧
  var arc = el('path', { d: '', fill: 'none', stroke: '#d97706', 'stroke-width': 2 });
  var thetaTxt = txt(cx + 30, cy - 26, '', { 'font-size': 12, fill: '#b45309', 'font-weight': 700 });

  // 右板：三种表示
  el('rect', { x: 420, y: 24, width: 420, height: 296, rx: 10, fill: 'rgba(124,58,237,0.04)', stroke: 'var(--rule)' });
  txt(630, 48, '同一个旋转，三种描述同步变化', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#6d28d9' });
  function matrixPanel() {
    var g = el('g', {});
    el('rect', { x: 444, y: 66, width: 118, height: 96, rx: 8, fill: 'var(--bg2)', stroke: 'var(--rule)' }, g);
    txt(503, 84, '旋转矩阵 R', { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: '#1d4ed8' }, g);
    var cells = [];
    var pos = [[474, 106], [526, 106], [474, 132], [526, 132]];
    for (var i = 0; i < 4; i++) cells.push(txt(pos[i][0], pos[i][1], '', { 'text-anchor': 'middle', 'font-size': 12.5, fill: 'var(--fg)', 'font-weight': 700 }, g));
    return cells;
  }
  function vecPanel(x0, title, color, unit) {
    var g = el('g', {});
    el('rect', { x: x0, y: 66, width: 128, height: 96, rx: 8, fill: 'var(--bg2)', stroke: 'var(--rule)' }, g);
    txt(x0 + 64, 84, title, { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: color }, g);
    var v = txt(x0 + 64, 116, '', { 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--fg)', 'font-weight': 700 }, g);
    var note = txt(x0 + 64, 142, '', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#64748b' }, g);
    return { v: v, note: note };
  }
  var mp = matrixPanel();
  var rv = vecPanel(570, '旋转向量（轴角）', '#047857');
  var qv = vecPanel(712, '四元数 q', '#b45309');
  rv.note.textContent = '方向 = 转轴（z 轴）';
  qv.note.textContent = '单位四元数，角度取一半';

  var status = document.getElementById('vslam2-status');
  var TOTAL = 6.0, HOLD = 1.4, SWEEP = TOTAL - HOLD;
  function render(t) {
    var u = Math.min(1, t / SWEEP);
    var theta = u * Math.PI / 2;
    var c = Math.cos(theta), s = Math.sin(theta);
    // e1'
    e1p.setAttribute('x2', cx + R * c);
    e1p.setAttribute('y2', cy - R * s);
    // 弧线
    var r2 = 30;
    var ax = cx + r2, ay = cy;
    var bx2 = cx + r2 * c, by2 = cy - r2 * s;
    arc.setAttribute('d', 'M ' + ax + ' ' + ay + ' A ' + r2 + ' ' + r2 + ' 0 0 0 ' + bx2.toFixed(1) + ' ' + by2.toFixed(1));
    thetaTxt.setAttribute('x', cx + 44 * Math.cos(theta / 2));
    thetaTxt.setAttribute('y', cy - 44 * Math.sin(theta / 2) - 6);
    thetaTxt.textContent = 'θ = ' + (theta * 180 / Math.PI).toFixed(1) + '°';
    // 旋转矩阵（绕 z 的左上 2×2）
    mp[0].textContent = c.toFixed(3); mp[1].textContent = (-s).toFixed(3);
    mp[2].textContent = s.toFixed(3); mp[3].textContent = c.toFixed(3);
    // 旋转向量：θ * n̂，n̂ = (0,0,1)
    rv.v.textContent = '(0, 0, ' + theta.toFixed(3) + ')';
    // 四元数：q = [cos(θ/2), 0, 0, sin(θ/2)]
    qv.v.textContent = '(' + Math.cos(theta / 2).toFixed(3) + ', 0, 0, ' + Math.sin(theta / 2).toFixed(3) + ')';
    if (status) {
      status.textContent = u >= 1
        ? 'θ = 90°：矩阵 9 个数、旋转向量 3 个数、四元数 4 个数——同一旋转的三种描述'
        : '旋转向量的长度就是角度 θ，四元数的角度是 θ/2（所以"转两遍"）';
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
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam2-rotation"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
