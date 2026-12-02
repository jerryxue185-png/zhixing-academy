// assets/decide.js — 第二章第四节(上)动图：重决策凸空间扭曲 vs 轻决策粗解兜底
(function () {
  var svg = document.getElementById('svg-decide2');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706')
  };
  var MONO = "'JetBrains Mono', monospace";
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, str, attrs) {
    var t = el('text', Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str; return t;
  }
  function seto(e, o) { e.setAttribute('opacity', o); }

  // 场景
  el('line', { x1: 55, y1: 200, x2: 845, y2: 200, stroke: C.ink, 'stroke-width': 2.5 }, svg);
  txt(svg, 845, 190, 'reference line', { 'text-anchor': 'end', fill: C.muted, 'font-size': '11px' });
  var car = el('g', {}, svg);
  el('rect', { x: -16, y: -9, width: 32, height: 18, rx: 4, fill: C.accent }, car);
  txt(car, 0, 4, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '10px', 'font-weight': '700' });
  car.setAttribute('transform', 'translate(110,200)');
  var OBS1 = [300, 180], OBS2 = [560, 222];
  [[OBS1, '障碍 1（偏左）'], [OBS2, '障碍 2（偏右）']].forEach(function (o) {
    el('rect', { x: o[0][0] - 20, y: o[0][1] - 11, width: 40, height: 22, rx: 4, fill: C.warn }, svg);
    txt(svg, o[0][0], o[0][1] + 4, '障', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '11px', 'font-weight': '700' });
    txt(svg, o[0][0], o[0][1] - 18, o[1], { 'text-anchor': 'middle', fill: C.warn, 'font-size': '11px', 'font-weight': '700' });
  });

  // 重决策：两个凸空间（S 形拼接）
  var zoneR1 = el('path', { d: 'M 180 200 C 240 240, 330 252, 430 246 L 445 300 C 340 308, 220 292, 165 245 Z', fill: 'rgba(5,150,105,0.28)', stroke: C.accent2, 'stroke-width': 1.5, opacity: 0 }, svg);
  var zoneR2 = el('path', { d: 'M 430 246 C 500 244, 560 200, 620 158 L 668 108 C 590 118, 480 152, 445 300 Z', fill: 'rgba(5,150,105,0.28)', stroke: C.accent2, 'stroke-width': 1.5, opacity: 0 }, svg);
  var tagR1 = txt(svg, 290, 288, 'right nudge（右绕）', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
  var tagR2 = txt(svg, 620, 132, 'left nudge（左绕）', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
  var ruleLab = txt(svg, 450, 42, '人写死的规则：障碍 1 → 右绕，障碍 2 → 左绕', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '13px', opacity: 0 });
  // QP 失败轨迹（S 走廊里试图平滑）
  var failPath = el('path', { d: 'M 130 208 C 240 250, 330 250, 430 240 C 520 220, 560 160, 640 130 C 700 110, 740 105, 800 100', fill: 'none', stroke: C.warn, 'stroke-width': 2.5, 'stroke-dasharray': '8 6', opacity: 0 }, svg);
  var failX = el('g', { opacity: 0 }, svg);
  el('line', { x1: 762, y1: 74, x2: 800, y2: 112, stroke: C.warn, 'stroke-width': 4 }, failX);
  el('line', { x1: 762, y1: 112, x2: 800, y2: 74, stroke: C.warn, 'stroke-width': 4 }, failX);
  var failLab = txt(svg, 720, 62, 'QP 搜不出平滑轨迹 ✗', { 'text-anchor': 'end', fill: C.warn, 'font-size': '13px', 'font-weight': '700', opacity: 0 });
  // 轻决策：撒点 + DP 粗解 + 凸空间
  var dotsG = el('g', { opacity: 0 }, svg);
  for (var j = 0; j < 4; j++) {
    for (var i = 0; i < 16; i++) {
      var px = 150 + i * 45, py = 110 + j * 62;
      var near = (Math.abs(px - OBS1[0]) < 44 && Math.abs(py - OBS1[1]) < 30) || (Math.abs(px - OBS2[0]) < 44 && Math.abs(py - OBS2[1]) < 30);
      if (!near) el('circle', { cx: px, cy: py, r: 3, fill: C.purple, opacity: 0.75 }, dotsG);
    }
  }
  var zoneL = el('path', { d: 'M 170 178 C 260 268, 420 292, 560 282 C 680 272, 760 240, 810 218 L 828 262 C 740 300, 560 330, 400 318 C 260 308, 160 250, 138 205 Z', fill: 'rgba(5,150,105,0.16)', stroke: C.accent2, 'stroke-width': 1.5, 'stroke-dasharray': '6 4', opacity: 0 }, svg);
  var rough = el('path', { d: 'M 120 202 C 240 258, 400 276, 540 264 C 660 252, 740 226, 820 204', fill: 'none', stroke: C.accent2, 'stroke-width': 4, opacity: 0 }, svg);
  var roughLab = txt(svg, 450, 356, 'DP 粗解：一路右绕，平滑绕过两个障碍', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
  var qOK = el('path', { d: 'M 120 200 C 240 252, 400 268, 540 258 C 660 248, 740 222, 820 200', fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }, svg);
  var qOKLab = txt(svg, 450, 380, 'QP 在凸空间内精化出最终轨迹（粗解兜底 ✓）', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '12px', 'font-weight': '700', opacity: 0 });

  var status = document.getElementById('status-decide2');
  var TL = [2000, 2400, 2400, 2400, 2200, 2000];
  var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
  var LOOP = TT[6] + 900, start = null;
  function reset() {
    [zoneR1, zoneR2, tagR1, tagR2, ruleLab, failPath, failX, failLab, dotsG, zoneL, rough, roughLab, qOK, qOKLab].forEach(function (e) { seto(e, 0); });
  }
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % LOOP;
    reset();
    if (t < TT[1]) {
      status.innerHTML = '<b>场景</b>：参考线上前后两个障碍物——第一个偏左、第二个偏右。<strong>往左绕还是往右绕？</strong>这是决策问题';
    } else if (t < TT[2]) {
      seto(zoneR1, 1); seto(zoneR2, 1); seto(tagR1, 1); seto(tagR2, 1); seto(ruleLab, 1);
      status.innerHTML = '<b class="pp">重决策</b>：人写死的规则给出决策——障碍 1 <b>right nudge（右绕）</b>、障碍 2 <b>left nudge（左绕）</b>，各自开辟一个凸空间';
    } else if (t < TT[3]) {
      seto(zoneR1, 1); seto(zoneR2, 1); seto(tagR1, 1); seto(tagR2, 1); seto(ruleLab, 1);
      var u = (t - TT[2]) / TL[2];
      seto(failPath, Math.min(1, u * 1.5));
      if (u > 0.5) { seto(failX, 1); seto(failLab, 1); }
      status.innerHTML = '<b class="bad">凸空间扭曲</b>：两个凸空间拼成弯弯绕绕的走廊——约束过于苛刻，QP 在里面搜不出满足动力学约束的平滑轨迹 ✗（规则是死的，不会按障碍物远近动态调整）';
    } else if (t < TT[4]) {
      seto(dotsG, 1); seto(rough, 1); seto(roughLab, 1); seto(zoneL, 1);
      status.innerHTML = '<b class="ok">轻决策</b>：撒点离散化 + 设计代价函数 + DP——粗解（绿）平滑地一路右绕，<strong>落在哪片凸空间就用哪片作为 QP 的解空间</strong>';
    } else if (t < TT[5]) {
      seto(dotsG, 1); seto(rough, 0.7); seto(roughLab, 0.8); seto(zoneL, 1); seto(qOK, 1); seto(qOKLab, 1);
      status.innerHTML = '<b class="ok">粗解兜底</b>：粗解落在凸空间<strong>内部</strong>——该凸空间的扭曲程度至少有粗解作兜底，QP 求解成功率大增 ✓';
    } else {
      seto(zoneL, 1); seto(qOK, 1); seto(qOKLab, 1);
      status.innerHTML = '<b class="ok">对比</b>：重决策的两个缺点（场景覆盖不全、凸空间扭曲）正好被轻决策的两个优点（无规则可应对复杂场景、粗解兜底）打在点上';
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.querySelector('[data-replay="decide2"]').addEventListener('click', function () { start = null; });
})();
