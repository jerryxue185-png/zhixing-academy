// assets/speedplan.js — 第二章第七节(上)动图：
//   svg-shadow  场景 1（低速前车绕行）的阴影画法与坐标系陷阱（三幕）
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
    var svg = document.getElementById('svg-shadow');
    if (!svg) return;
    var status = document.getElementById('status-shadow');
    // 参考线视角：横轴 s 0..12m → x 60..600；l 向上，l=0 → y=200，18px/m（显示 l∈[-1, 6.5]）
    var X0 = 60, X1 = 600, Y0 = 200, SC = 18;
    function X(s) { return X0 + (X1 - X0) * s / 12; }
    function Y(l) { return Y0 - l * SC; }
    // 参考线
    el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.ink, 'stroke-width': 2 }, svg);
    txt(svg, X1 - 4, Y(0) + 20, '参考线（SL 自然坐标系以它为轴）', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    // 自车
    el('rect', { x: X(0.3) - 6, y: Y(0) - 10, width: 24, height: 14, rx: 3, fill: 'rgba(37,99,235,0.2)', stroke: C.accent, 'stroke-width': 2 }, svg);
    txt(svg, X(0.3) + 6, Y(0) + 30, '自车（10m/s）', { fill: C.accent, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle' });
    // 慢车（低 v_obs，在 s≈4.2 同向）
    el('rect', { x: X(3.8), y: Y(0) - 10, width: 24, height: 14, rx: 3, fill: 'rgba(220,38,38,0.25)', stroke: C.warn, 'stroke-width': 2 }, svg);
    txt(svg, X(3.9) + 12, Y(0) + 30, '慢车', { fill: C.warn, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle' });
    // 幕 1 元素：上一帧橙绕行 + 思维惯性直线
    var prevPts = [[X(0.5), Y(0)], [X(2.2), Y(0.3)], [X(3.4), Y(2.6)], [X(5.4), Y(2.6)], [X(6.6), Y(0.3)], [X(8), Y(0)]];
    var prevPath = el('path', { d: smoothPath(prevPts), fill: 'none', stroke: '#eab308', 'stroke-width': 2.6, opacity: 0 }, svg);
    var prevLab = txt(svg, X(4.4), Y(2.6) - 12, '上一帧绕行轨迹（橙）', { fill: '#b45309', 'font-size': '12px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    var straight = el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.muted, 'stroke-width': 2.5, 'stroke-dasharray': '8 5', opacity: 0 }, svg);
    var badLab = txt(svg, X(8.6), Y(0) - 14, '思维惯性：SL 变回直线 ✗ 速度规划没法做', { fill: C.warn, 'font-size': '12px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    // 幕 2 元素：纵向 s 相交互区间 + 障碍物走过的 l 带（绿阴影）
    var sBand = el('rect', { x: X(3.4), y: Y(6.2), width: X(6.6) - X(3.4), height: Y(-0.9) - Y(6.2), fill: 'rgba(5,150,105,0.07)', stroke: 'none', opacity: 0 }, svg);
    var sBandLab = txt(svg, X(5) + 10, Y(6.0), '纵向 s 相交互区间', { fill: C.accent2, 'font-size': '11px', 'font-weight': '700', opacity: 0, 'text-anchor': 'middle' });
    // 阴影带 l∈[0.3,0.9]，画在 s∈[3.4,6.6] 上
    var shade = el('rect', { x: X(3.4), y: Y(0.9), width: X(6.6) - X(3.4), height: Y(0.3) - Y(0.9), fill: 'rgba(5,150,105,0.35)', stroke: C.accent2, 'stroke-width': 1, opacity: 0 }, svg);
    var shadeLab = txt(svg, X(5) + 10, Y(0.9) + 40, '阴影：交互期内障碍物走过的 l 带（不能去）', { fill: C.accent2, 'font-size': '12px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    // 幕 3：正确的绕行轨迹重现
    var goodPath = el('path', { d: smoothPath(prevPts), fill: 'none', stroke: '#eab308', 'stroke-width': 3, opacity: 0 }, svg);
    var goodLab = txt(svg, X(9.6), Y(1.6), 'SL 继续绕行 → ST 接力规划超车速度 ✓', { fill: '#b45309', 'font-size': '13px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    var TL = [3200, 3800, 3200], T0 = null;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        seto(prevPath, 1); seto(prevLab, 1); seto(straight, 1); seto(badLab, 1);
        seto(sBand, 0); seto(sBandLab, 0); seto(shade, 0); seto(shadeLab, 0); seto(goodPath, 0); seto(goodLab, 0);
        status.innerHTML = '<b class="pp">幕 1 · 思维惯性陷阱</b>：上一帧绕行（橙），本帧慢车没撞上上一帧轨迹——按"无交互不画阴影"，SL 变回直线（灰）→ 速度规划又没法做 ✗';
      } else if (t < TL[0] + TL[1]) {
        seto(prevPath, 0.25); seto(prevLab, 0.25); seto(straight, 0.2); seto(badLab, 0);
        seto(sBand, 1); seto(sBandLab, 1); seto(shade, 1); seto(shadeLab, 1);
        status.innerHTML = '<b class="pp">幕 2 · 正确画法</b>：以参考线为轴，找纵向 s 相交互区间——自车车头顶慢车车尾、慢车车头顶自车车尾两个时刻之间，<b>障碍物走过的 l 带（绿阴影）= 自车不能去的地方</b>';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(prevPath, 0); seto(prevLab, 0); seto(straight, 0);
        seto(sBand, 0.5); seto(sBandLab, 1); seto(shade, 1); seto(shadeLab, 1);
        seto(goodPath, 1); seto(goodLab, 1);
        status.innerHTML = '<b class="pp">幕 3 · 继续</b>：画上阴影后 SL 继续规划出绕行轨迹（橙）——绕行后 ST 必然规划出超车速度（自车期望更快是隐含前提）';
      } else {
        status.innerHTML = '<b class="ok">口诀</b>：上一帧 host trajectory 与 obs trajectory 在纵向 s 相交互的区域内，obs 走过的空间仍然是 host 不能去的——阴影来自时空交集，不是此刻碰撞';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="shadow"]').addEventListener('click', function () {
      T0 = null;
      [prevPath, prevLab, straight, badLab, sBand, sBandLab, shade, shadeLab, goodPath, goodLab].forEach(function (e) { seto(e, 0); });
    });
  })();
})();
