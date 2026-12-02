// 第 2 讲补充动图：万向锁——pitch 转到 90° 时 yaw 轴与 roll 轴重合，丢一个自由度
(function () {
  var svg = document.getElementById('vslam2-gimbal');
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

  el('rect', { x: 20, y: 24, width: 440, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(240, 48, 'ZYX 欧拉角的三个环（俯视透视）', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });

  var cx = 220, cy = 190;
  // 外环：yaw（绕 z，水平大环）
  var yawRing = el('ellipse', { cx: cx, cy: cy, rx: 150, ry: 54, fill: 'none', stroke: 'rgba(37,99,235,0.75)', 'stroke-width': 3 });
  var yawMark = el('circle', { cx: cx + 150, cy: cy, r: 6, fill: '#2563eb', stroke: '#fff', 'stroke-width': 1.5 });
  txt(cx + 152, cy - 12, 'yaw 环（绕 z）', { 'font-size': 11.5, fill: '#1d4ed8', 'font-weight': 700 });
  // 中环：pitch（绕 y，竖直环——画成扁椭圆随 pitch 旋转）
  var pitchG = el('g', {});
  var pitchRing = el('ellipse', { cx: cx, cy: cy, rx: 105, ry: 34, fill: 'none', stroke: 'rgba(5,150,105,0.8)', 'stroke-width': 2.6 }, pitchG);
  var pitchMark = el('circle', { cx: cx + 105, cy: cy, r: 5.5, fill: '#059669', stroke: '#fff', 'stroke-width': 1.4 }, pitchG);
  txt(cx - 118, cy - 34, 'pitch 环（绕 y）', { 'font-size': 11.5, fill: '#047857', 'font-weight': 700 });
  // 内环：roll（绕 x，小竖直环）
  var rollRing = el('ellipse', { cx: cx, cy: cy, rx: 62, ry: 22, fill: 'none', stroke: 'rgba(217,119,6,0.8)', 'stroke-width': 2.4 });
  var rollMark = el('circle', { cx: cx + 62, cy: cy, r: 5, fill: '#d97706', stroke: '#fff', 'stroke-width': 1.3 });
  txt(cx - 60, cy + 44, 'roll 环（绕 x）', { 'font-size': 11.5, fill: '#b45309', 'font-weight': 700 });
  // 机身
  el('path', { d: 'M ' + (cx - 18) + ' ' + cy + ' L ' + cx + ' ' + (cy - 10) + ' L ' + (cx + 22) + ' ' + cy + ' L ' + cx + ' ' + (cy + 10) + ' Z', fill: '#334155' });
  // 角度文字
  var pitchTxt = txt(40, 68, '', { 'font-size': 12.5, fill: '#047857', 'font-weight': 700 });

  // 右板：文字解说
  el('rect', { x: 480, y: 24, width: 360, height: 296, rx: 10, fill: 'rgba(217,119,6,0.05)', stroke: 'var(--rule)' });
  txt(660, 48, '万向锁发生时', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#b45309' });
  var notes = [
    ['pitch = 0°', '三轴互不重合：姿态有三个自由度'],
    ['pitch → 90°', '第一次（yaw）与第三次（roll）的旋转轴逐渐靠近'],
    ['pitch = 90°', 'yaw 轴与 roll 轴共轴——两个环转的是同一个方向'],
    ['后果', '固定一个角应剩两个自由度，现在只剩一个：丢了一个自由度，姿态被"锁住"']
  ];
  var noteEls = [];
  notes.forEach(function (n, i) {
    var y = 74 + i * 52;
    var g = el('g', { opacity: 0.35 });
    el('rect', { x: 500, y: y, width: 320, height: 44, rx: 6, fill: i === 2 ? 'rgba(217,119,6,0.14)' : 'var(--bg2)', stroke: i === 2 ? '#d97706' : 'var(--rule)' }, g);
    txt(514, y + 18, n[0], { 'font-size': 12, 'font-weight': 700, fill: i === 2 ? '#b45309' : 'var(--fg)' }, g);
    txt(514, y + 35, n[1], { 'font-size': 10.5, fill: '#64748b' }, g);
    noteEls.push(g);
  });

  var status = document.getElementById('vslam2g-status');
  var SWEEP = 5.6, HOLD = 2.0, TOTAL = SWEEP + HOLD;
  function render(t) {
    var u = Math.min(1, t / SWEEP);
    var pitch = u * 90;
    // 中环随 pitch 旋转：环变"扁"再翻立（rx 由 105→34, ry 由 34→105 的透视示意）
    var pr = pitch / 90;
    pitchRing.setAttribute('rx', 105 - 71 * pr);
    pitchRing.setAttribute('ry', 34 + 71 * pr);
    pitchMark.setAttribute('cx', cx + (105 - 71 * pr));
    // roll 环同步转（它跟着机体）
    rollRing.setAttribute('ry', 22 + 30 * pr);
    rollMark.setAttribute('cy', cy - (22 + 30 * pr));
    pitchTxt.textContent = 'pitch = ' + pitch.toFixed(1) + '°';
    // 高亮：pitch 接近 90 时 yaw 与 roll 重合提示
    var warn = pr > 0.85;
    yawRing.setAttribute('stroke-width', warn ? 5 : 3);
    rollRing.setAttribute('stroke-width', warn ? 4.5 : 2.4);
    noteEls.forEach(function (g, i) {
      var on = (u < 0.3 && i === 0) || (u >= 0.3 && u < 0.85 && i === 1) || (pr > 0.85 && i >= 2) || (u >= 1 && i >= 2);
      g.setAttribute('opacity', on ? 1 : 0.35);
    });
    if (status) {
      status.textContent = pr > 0.85
        ? '万向锁：yaw 轴与 roll 轴共轴——两个角转同一个方向，丢一个自由度'
        : 'pitch 逐渐抬到 90°——观察三个旋转轴的相对位置';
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
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam2-gimbal"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
