// assets/paper.js — 第三章第一节动图：虚拟障碍物的"论文大坑"
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706')
  };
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
  function smoothPath(pts) {
    if (pts.length < 3) return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var d = 'M ' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  (function () {
    var svg = document.getElementById('svg-vobs');
    if (!svg) return;
    var status = document.getElementById('status-vobs');
    var X0 = 60, X1 = 600, Y0 = 252, SC = 28; // l=0 → y=252；l∈[-1, 6.5]
    function X(s) { return X0 + (X1 - X0) * s / 12; }
    function Y(l) { return Y0 - l * SC; }
    // 参考线
    el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.ink, 'stroke-width': 2 }, svg);
    txt(svg, X1 - 4, Y(0) + 20, '参考线', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    // 蓝色自车上一帧轨迹（沿参考线略上方）
    var bluePts = [[X(0), Y(0.3)], [X(4), Y(0.5)], [X(8), Y(0.4)], [X(12), Y(0.2)]];
    var blue = el('path', { d: smoothPath(bluePts), fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }, svg);
    var blueLab = txt(svg, X(1.6), Y(0.3) + 26, '自车上一帧轨迹（蓝）', { fill: C.accent, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 橙色障碍车预测轨迹（右上→左下，止步于 l=1.5——几何上与蓝线不相交）
    var orangePts = [[X(4), Y(6)], [X(6.5), Y(3.8)], [X(9), Y(1.5)]];
    var orange = el('path', { d: smoothPath(orangePts), fill: 'none', stroke: '#f59e0b', 'stroke-width': 3, opacity: 0 }, svg);
    var orangeLab = txt(svg, X(4.6), Y(6) - 8, '障碍车预测轨迹（橙）', { fill: '#b45309', 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var obsCar = el('rect', { x: X(9) - 10, y: Y(1.5) - 24, width: 20, height: 20, rx: 3, fill: 'rgba(245,158,11,0.25)', stroke: '#f59e0b', 'stroke-width': 2, opacity: 0 }, svg);
    // 幕 1 结论：无碰撞
    var okLab = txt(svg, X(10.4), Y(3.4), '两轨迹不相交', { fill: C.accent2, 'font-size': '13px', 'font-weight': '800', opacity: 0 });
    var okLab2 = txt(svg, X(10.4), Y(2.7), '→ 无碰撞 ✓（论文到此为止）', { fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 幕 2：纵向交互区（粉括号 s∈[4,9]）
    var brTop = Y(6.8);
    var br = el('path', { d: 'M ' + X(4) + ' ' + (brTop + 14) + ' Q ' + X(4) + ' ' + brTop + ' ' + (X(4) + 14) + ' ' + brTop + ' L ' + (X(9) - 14) + ' ' + brTop + ' Q ' + X(9) + ' ' + brTop + ' ' + X(9) + ' ' + (brTop + 14), fill: 'none', stroke: '#ec4899', 'stroke-width': 2.5, opacity: 0 }, svg);
    var brLab = txt(svg, X(6.5), brTop - 8, '纵向交互区 s∈[4, 9]', { fill: '#ec4899', 'font-size': '13px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    var tickA = el('line', { x1: X(4), y1: brTop, x2: X(4), y2: Y(0), stroke: '#ec4899', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', opacity: 0 }, svg);
    var tickB = el('line', { x1: X(9), y1: brTop, x2: X(9), y2: Y(0), stroke: '#ec4899', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', opacity: 0 }, svg);
    // 幕 3：障碍车横向扫过的区域（蓝阴影：橙线两侧外扩成带）
    var sweep = el('path', {
      d: 'M ' + X(4) + ' ' + Y(6.9) + ' L ' + X(9) + ' ' + Y(2.4) + ' L ' + X(9) + ' ' + Y(0.7) + ' L ' + X(4) + ' ' + Y(5.2) + ' Z',
      fill: 'rgba(37,99,235,0.22)', stroke: C.accent, 'stroke-width': 1, 'stroke-dasharray': '6 4', opacity: 0
    }, svg);
    var sweepLab = txt(svg, X(7.2), Y(4.4), '障碍车扫过的空间（不能去！）', { fill: C.accent, 'font-size': '13px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    var badLab = txt(svg, X(6.5), Y(-0.75), '论文陷阱：无碰撞 ≠ 无虚拟障碍物——纵向交互区内扫过的空间也要画虚拟障碍物', { fill: C.warn, 'font-size': '13px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    var TL = [3000, 2600, 3200], T0 = null;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        seto(blue, 1); seto(blueLab, 1); seto(orange, 1); seto(orangeLab, 1); seto(obsCar, 1);
        seto(okLab, 1); seto(okLab2, 1);
        seto(br, 0); seto(brLab, 0); seto(tickA, 0); seto(tickB, 0); seto(sweep, 0); seto(sweepLab, 0); seto(badLab, 0);
        status.innerHTML = '<b class="pp">幕 1 · 论文的说法</b>：自车上一帧轨迹与障碍车预测轨迹<strong>并不相交</strong>——按论文"相撞才画虚拟障碍物"，这里什么都不用画？';
      } else if (t < TL[0] + TL[1]) {
        seto(okLab2, 0);
        seto(br, 1); seto(brLab, 1); seto(tickA, 1); seto(tickB, 1);
        status.innerHTML = '<b class="pp">幕 2 · 纵向有交互</b>：两条轨迹的 s 范围重叠（s∈[4,9]）——虽然几何上不相交，但纵向上有交互的可能';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(sweep, 1); seto(sweepLab, 1); seto(badLab, 1);
        status.innerHTML = '<b class="pp">幕 3 · 正确说法</b>：纵向交互区间内，障碍车横向扫过的空间（蓝影）是它正在行驶的地方——自车不能去，<b>虚拟障碍物仍然要画</b>';
      } else {
        status.innerHTML = '<b class="ok">面试题</b>：上一帧轨迹与障碍车预测轨迹无交互，是否不做虚拟障碍物？——错。纵向交互区内障碍车扫过的空间也不能去（这道题区分真做过与只看过博客）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="vobs"]').addEventListener('click', function () {
      T0 = null;
      [br, brLab, tickA, tickB, sweep, sweepLab, badLab, okLab2].forEach(function (e) { seto(e, 0); });
    });
  })();
})();
