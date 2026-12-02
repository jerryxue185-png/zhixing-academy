// 第 6 讲动图：金字塔光流 coarse-to-fine——顶层粗定位，逐层下投细化
(function () {
  var svg = document.getElementById('vslam6-pyramid');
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
  var mk = el('marker', { id: 'v6-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' }, mk);

  el('rect', { x: 20, y: 24, width: 820, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(430, 48, '单次光流追不上 12 px 的大运动 → 金字塔逐层细化', { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: '#1d4ed8' });

  // 三层金字塔（从粗到细）：level2(80px 图, 运动仅 1.5px) → level1(160, 3px) → level0(320, 12px)
  var levels = [
    { name: 'level 2（80×60）', bx: 60, by: 84, s: 0.25, mv: 1.5, note: '先在最小图上算：运动只有 1.5px，轻松追上' },
    { name: 'level 1（160×120）', bx: 300, by: 66, s: 0.5, mv: 3, note: '坐标 ×2 投影下来，当作初值修正' },
    { name: 'level 0（320×240）', bx: 540, by: 48, s: 1.0, mv: 12, note: '再 ×2 投到原分辨率，最后修正一遍' }
  ];
  var marks = [];
  levels.forEach(function (L, i) {
    var w = 120 * L.s, h = 90 * L.s;
    var frame = el('g', {});
    el('rect', { x: L.bx, y: L.by, width: w, height: h, rx: 4, fill: '#0f172a', stroke: '#334155' }, frame);
    // 图像内容示意：角点十字
    var cxp = L.bx + w * 0.3, cyp = L.by + h * 0.45;
    el('line', { x1: cxp - 5 * L.s * 2 - 6, y1: cyp, x2: cxp + 6, y2: cyp, stroke: '#64748b', 'stroke-width': 1.5 }, frame);
    el('line', { x1: cxp, y1: cyp - 6, x2: cxp, y2: cyp + 5 * L.s * 2 + 6, stroke: '#64748b', 'stroke-width': 1.5 }, frame);
    txt(L.bx + w / 2, L.by + h + 16, L.name, { 'text-anchor': 'middle', 'font-size': 11.5, fill: 'var(--fg)', 'font-weight': 700 }, frame);
    // I1 中的点（绿）与 I2 中的真实位置（橙）
    var p1 = el('circle', { cx: cxp, cy: cyp, r: 4.5 * L.s + 2, fill: '#059669', stroke: '#fff', 'stroke-width': 1 }, frame);
    var p2 = el('circle', { cx: cxp + L.mv * L.s * 4, cy: cyp - 2 * L.s * 4, r: 4.5 * L.s + 2, fill: 'none', stroke: '#d97706', 'stroke-width': 2 }, frame);
    txt(L.bx + w / 2, L.by - 8, '图像间真实位移 ' + L.mv + ' px', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#b45309' }, frame);
    marks.push({ g: frame, p1: p1, p2: p2, cx: cxp, cy: cyp, mv: L.mv * L.s * 4, mvx: -2 * L.s * 4 });
    if (i < 2) {
      el('line', { x1: L.bx + w, y1: L.by + h / 2, x2: levels[i + 1].bx - 6, y2: levels[i + 1].by + 45 * levels[i + 1].s, stroke: '#2563eb', 'stroke-width': 1.8, 'marker-end': 'url(#v6-arrow)' });
      txt((L.bx + w + levels[i + 1].bx) / 2, (L.by + levels[i + 1].by) / 2 + 4, '×2 下投', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#1d4ed8' });
    }
  });
  // 累积估计点（蓝点在 p1 附近逐层逼近 p2）
  var est = marks.map(function (m, i) {
    return el('circle', { cx: m.cx, cy: m.cy, r: 3.6 * (3 - i) / 2 + 1.5, fill: '#2563eb', stroke: '#fff', 'stroke-width': 1, opacity: 0 });
  });
  var status = document.getElementById('vslam6-status');

  var PH = [2.2, 2.6, 2.6, 2.4], TOTAL = 9.8;
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    var u = ph === 0 ? 0 : (ph === 1 ? Math.min(1, (t - PH[0]) / PH[1]) : (ph === 2 ? Math.min(1, (t - PH[0] - PH[1]) / PH[2]) : 1));
    // 蓝色估计点从 p1 向 p2 逐层推进：level2 完成 60%，level1 累计 85%，level0 100%
    var fr = [0.6 * u, 0.85 * u, u];
    marks.forEach(function (m, i) {
      est[i].setAttribute('cx', m.cx + m.mv * fr[i]);
      est[i].setAttribute('cy', m.cy + m.mvx * fr[i]);
      est[i].setAttribute('opacity', (ph === 0 && i === 0) ? 0 : (u > (i === 0 ? 0 : (i === 1 ? 0.35 : 0.7)) ? 1 : 0));
    });
    if (status) {
      status.textContent = ['问题：原图上运动 12px，单层光流的 cost 中途不降（非凸）——追不上',
        'level 2：分辨率缩小 4 倍，运动只剩 1.5px——粗定位',
        '逐层下投：每层把上一层结果当初值，只修几个像素',
        'coarse-to-fine 完成——这就是金字塔光流（直接法同理可用）'][ph];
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
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam6-pyramid"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
