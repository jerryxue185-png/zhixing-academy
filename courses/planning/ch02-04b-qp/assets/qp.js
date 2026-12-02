// assets/qp.js — 第二章第四节(中)动图与示意：
//   1) svg-badcase 静态示意：仅约束路径点的 bad case（车体越界）
//   2) svg-qp1     动图：DP 粗解 → 凸空间走廊 → QP 平滑路径（三幕）
//   3) svg-ublb    动图：仅约束中心点放行碰撞解 → UB 保守化 → QP 压低车体（三幕）
(function () {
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
  function pathD(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  }
  function seto(e, o) { e.setAttribute('opacity', o); }
  // Catmull-Rom → 平滑 bezier 路径
  function smoothPath(pts) {
    if (pts.length < 3) return pathD(pts);
    var d = 'M ' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  /* ============ 静态示意：badcase ============ */
  (function () {
    var svg = document.getElementById('svg-badcase');
    if (!svg) return;
    var X0 = 70, X1 = 610, Y0 = 130, SC = 62; // l=0 → y=130
    function X(s) { return X0 + (X1 - X0) * s / 12; }
    function Y(l) { return Y0 - l * SC; }
    // 走廊（灰填充）：lmax 在 s=6 处窄口 0.9，lmin = -1.4
    var ss = [0, 5, 5.5, 6.5, 7, 12];
    var up = [[0, 1.5], [5, 1.5], [5.5, 0.9], [6.5, 0.9], [7, 1.5], [12, 1.5]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    var lo = [[0, -1.4], [12, -1.4]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    el('path', { d: pathD(up) + ' L ' + lo[1][0] + ' ' + lo[1][1] + ' L ' + lo[0][0] + ' ' + lo[0][1] + ' Z', fill: 'rgba(91,107,130,0.10)', stroke: 'none' }, svg);
    el('path', { d: pathD(up), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, svg);
    el('path', { d: pathD(lo), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, svg);
    txt(svg, X(9.4), Y(-1.05), '凸空间走廊', { fill: C.muted, 'font-size': '12px' });
    txt(svg, X(5.0), Y(-1.75), 's', { fill: C.muted, 'font-size': '12px' });
    el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.rule, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, svg);
    // 窄口标注（放左侧避开车体）
    txt(svg, X(4.9), Y(1.25), '窄口 l_max=0.9', { fill: C.warn, 'font-size': '12px', 'text-anchor': 'end', 'font-weight': '700' });
    // 结论文字（左上，走廊外）
    txt(svg, X0 + 6, 40, '中心点检查：0.85 ≤ 0.9 ✓', { fill: C.accent2, 'font-size': '13px', 'font-weight': '700' });
    txt(svg, X0 + 6, 64, '车体实际：1.77 > 0.9 ✗ 已撞', { fill: C.warn, 'font-size': '13px', 'font-weight': '700' });
    // 路径点（蓝点）：中心 l=0.85 在窄口内
    var li = 0.85;
    el('circle', { cx: X(6), cy: Y(li), r: 5, fill: C.accent }, svg);
    txt(svg, X(6) + 12, Y(li) + 40, '路径点 l=0.85', { fill: C.accent, 'font-size': '12px', 'font-weight': '700' });
    // 车矩形（中心同点，倾角 θ=0.1；尺寸按本图比例：x 45px/m，y 62px/m）
    var car = el('g', { transform: 'translate(' + X(6) + ',' + Y(li) + ') rotate(-5.7)' }, svg);
    el('rect', { x: -54, y: -50, width: 108, height: 100, rx: 7, fill: 'rgba(37,99,235,0.14)', stroke: C.accent, 'stroke-width': 2 }, car);
    // 左前角点（红）
    var th = 0.1;
    var p1s = 6 + 1.2 * Math.cos(th), p1l = li + 1.2 * Math.sin(th) + 0.8;
    el('circle', { cx: X(p1s), cy: Y(p1l), r: 4.5, fill: C.warn }, svg);
    txt(svg, X(p1s) + 8, Y(p1l) + 4, '车头角点 l=1.77 ✗ 越界', { fill: C.warn, 'font-size': '12px', 'font-weight': '700' });
  })();

  /* ============ 动图 1：DP → 凸空间 → QP ============ */
  (function () {
    var svg = document.getElementById('svg-qp1');
    if (!svg) return;
    var status = document.getElementById('status-qp1');
    var X0 = 60, X1 = 620, Y0 = 172, SC = 82;
    function X(s) { return X0 + (X1 - X0) * s / 20; }
    function Y(l) { return Y0 - l * SC; }
    // 固定底层
    el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.ink, 'stroke-width': 1.5 }, svg);
    txt(svg, X1 - 4, Y(0) + 20, 's (reference line)', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    // road edge（紫红）
    [[1.6, 'road edge'], [-1.6, 'road edge']].forEach(function (cfg) {
      el('line', { x1: X0, y1: Y(cfg[0]), x2: X1, y2: Y(cfg[0]), stroke: C.purple, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0.8 }, svg);
      txt(svg, X0 + 8, Y(cfg[0]) - 6, cfg[1], { fill: C.purple, 'font-size': '10px', opacity: 0.85 });
    });
    // 数据
    var ss = [0, 2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20];
    var lmax = [1.2, 1.2, 0.5, 1.3, 1.3, 0.9, 1.1, 1.2, 1.2];
    var lmin = [-1.2, -1.2, -1.3, -0.6, -1.2, -1.2, -1.3, -1.2, -1.2];
    var dp = [0.3, 0.5, 0.15, 0.45, 0.6, 0.25, 0.45, 0.55, 0.45];
    // 幕 2 元素（初始隐藏）
    var corridorPts = [];
    for (var i = 0; i < ss.length; i++) corridorPts.push([X(ss[i]), Y(lmax[i])]);
    for (var j = ss.length - 1; j >= 0; j--) corridorPts.push([X(ss[j]), Y(lmin[j])]);
    var corridor = el('path', { d: pathD(corridorPts) + ' Z', fill: 'rgba(217,119,6,0.16)', stroke: 'none', opacity: 0 }, svg);
    var bndUp = el('path', { d: pathD(ss.map(function (s, i) { return [X(s), Y(lmax[i])]; })), fill: 'none', stroke: C.amber, 'stroke-width': 2, opacity: 0 }, svg);
    var bndLo = el('path', { d: pathD(ss.map(function (s, i) { return [X(s), Y(lmin[i])]; })), fill: 'none', stroke: C.amber, 'stroke-width': 2, opacity: 0 }, svg);
    var labUp = txt(svg, X(2.5) + 4, Y(1.2) - 8, 'l_max — 凸空间上界', { fill: C.amber, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var labLo = txt(svg, X(13.2) + 4, Y(-1.2) + 18, 'l_min — 凸空间下界', { fill: C.amber, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 幕 3 元素
    var qpPts = ss.map(function (s, i) { return [X(s), Y(dp[i])]; });
    var qpPath = el('path', { d: smoothPath(qpPts), fill: 'none', stroke: C.warn, 'stroke-width': 3, opacity: 0 }, svg);
    var qpLab = txt(svg, X(10) + 6, Y(0.6) - 12, 'QP path', { fill: C.warn, 'font-size': '13px', 'font-weight': '800', 'font-family': MONO, opacity: 0 });
    // 幕 1 动态：黄点 + 虚线折线
    var dotG = el('g', {}, svg);
    var dpDots = ss.map(function (s, i) {
      return { c: el('circle', { cx: X(s), cy: Y(dp[i]), r: 5, fill: '#eab308', stroke: C.ink, 'stroke-width': 1, opacity: 0 }, dotG), idx: i };
    });
    var dpLine = el('path', { d: pathD(qpPts), fill: 'none', stroke: '#eab308', 'stroke-width': 1.6, 'stroke-dasharray': '5 4', opacity: 0 }, dotG);
    // 动画
    var TL = [2800, 2800, 2800], T0 = null, shown = 0;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        var nDots = Math.min(9, 1 + Math.floor(t / 260));
        dpDots.forEach(function (d) { if (d.idx < nDots) seto(d.c, 1); });
        seto(dpLine, nDots >= 9 ? 0.9 : 0);
        if (shown < 1) { shown = 1; }
        status.innerHTML = '<b class="pp">幕 1 · DP 粗解</b>：离散空间里的最优路径（黄色点）——它决定了走哪片凸空间';
      } else if (t < TL[0] + TL[1]) {
        dpDots.forEach(function (d) { seto(d.c, 1); }); seto(dpLine, 0.9);
        seto(corridor, 1); seto(bndUp, 1); seto(bndLo, 1); seto(labUp, 1); seto(labLo, 1);
        status.innerHTML = '<b class="pp">幕 2 · 开辟凸空间</b>：粗解逐列给出 [l<sub>min,i</sub>, l<sub>max,i</sub>]，逐列排开成凸空间走廊——QP 的解空间';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(qpPath, 1); seto(qpLab, 1);
        status.innerHTML = '<b class="pp">幕 3 · QP 平滑</b>：在凸空间内搜出连续、平滑、曲率连续的最优路径（红）——贴参考线 + 避开窄口';
      } else {
        status.innerHTML = '<b class="ok">路径二次规划完成</b>：输出 QP path (s, l, dl, ddl) → 转回笛卡尔坐标系 → 路径规划全部算法完结 🎉';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="qp1"]').addEventListener('click', function () {
      T0 = null; shown = 0;
      [corridor, bndUp, bndLo, labUp, labLo, qpPath, qpLab, dpLine].forEach(function (e) { seto(e, 0); });
      dpDots.forEach(function (d) { seto(d.c, 0); });
    });
  })();

  /* ============ 动图 2：UB/LB 保守化 ============ */
  (function () {
    var svg = document.getElementById('svg-ublb');
    if (!svg) return;
    var status = document.getElementById('status-ublb');
    var X0 = 60, X1 = 620, Y0 = 190, SC = 82; // l=0 → y=190
    function X(s) { return X0 + (X1 - X0) * s / 12; }
    function Y(l) { return Y0 - l * SC; }
    // 固定底层：s 轴 + 走廊边界
    el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.ink, 'stroke-width': 1.5 }, svg);
    txt(svg, X1 - 4, Y(0) + 20, 's', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    var up = [[0, 1.5], [5, 1.5], [5.5, 0.9], [6.5, 0.9], [7, 1.5], [12, 1.5]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    var lo = [[0, -1.5], [12, -1.5]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    el('path', { d: pathD(up) + ' L ' + lo[1][0] + ' ' + lo[1][1] + ' L ' + lo[0][0] + ' ' + lo[0][1] + ' Z', fill: 'rgba(91,107,130,0.08)', stroke: 'none' }, svg);
    el('path', { d: pathD(up), fill: 'none', stroke: C.warn, 'stroke-width': 2 }, svg);
    el('path', { d: pathD(lo), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, svg);
    txt(svg, X(9.6), Y(1.72), 'l_max（上界）', { fill: C.warn, 'font-size': '12px' });
    txt(svg, X(9.6), Y(-1.72), 'l_min（下界）', { fill: C.muted, 'font-size': '12px' });
    txt(svg, X(4.3), Y(0.9) - 10, '窄口 0.9', { fill: C.warn, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'end' });
    // 车的参数
    var D1 = 1.2, D2 = 1.2, W = 1.6, LP = 0.1, S0 = 6;
    function carG(l0) {
      var g = el('g', { transform: 'translate(' + X(S0) + ',' + Y(l0) + ') rotate(' + (-LP * 180 / Math.PI).toFixed(2) + ')' }, svg);
      el('rect', { x: -D2 * 46.7, y: -(W / 2) * SC, width: (D1 + D2) * 46.7, height: W * SC, rx: 8, fill: 'rgba(37,99,235,0.14)', stroke: C.accent, 'stroke-width': 2 }, g);
      txt(g, -18, 5, '车', { fill: C.accent, 'font-size': '13px', 'font-weight': '800' });
      return g;
    }
    // 幕 1：车在 l=0.85，中心点绿勾 + 角点红叉
    var g1 = carG(0.85);
    var chk = txt(svg, X(6) - 14, Y(0.85) + 34, '中心点 0.85 ≤ 0.9 ✓', { fill: C.accent2, 'font-size': '13px', 'font-weight': '700', 'text-anchor': 'end', opacity: 0 }, svg);
    var p1s = S0 + D1 * Math.cos(LP), p1l = 0.85 + D1 * LP + W / 2;
    var p1dot = el('circle', { cx: X(p1s), cy: Y(p1l), r: 5, fill: C.warn, opacity: 0 }, svg);
    var p1lab = txt(svg, X(p1s) + 10, Y(p1l) + 4, '车头角点 = 1.77 ✗ 撞穿窄口', { fill: C.warn, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 幕 2：扫掠带 + UB 绿虚线
    var band = el('rect', { x: X(S0 - D2), y: Y(2.1), width: X(S0 + D1) - X(S0 - D2), height: Y(-1.8) - Y(2.1), fill: 'rgba(5,150,105,0.10)', stroke: 'none', opacity: 0 }, svg);
    txt(svg, X(S0) - 4, Y(2.1) - 6, '扫掠范围 [s−d₂, s+d₁]', { fill: C.accent2, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    var ubLine = el('line', { x1: X0, y1: Y(0.9), x2: X1, y2: Y(0.9), stroke: C.accent2, 'stroke-width': 2, 'stroke-dasharray': '8 5', opacity: 0 }, svg);
    var ubLab = txt(svg, X(10.2), Y(0.9) - 8, 'UB = min(l_max) = 0.9', { fill: C.accent2, 'font-size': '13px', 'font-weight': '800', opacity: 0 });
    // 幕 3：车压低到 l=-0.02 + 绿勾
    var g3 = null, okLab = txt(svg, X(6) - 14, Y(0.9) + 46, '四角点全部入界 ✓', { fill: C.accent2, 'font-size': '13px', 'font-weight': '800', 'text-anchor': 'end', opacity: 0 });
    var TL = [3400, 2800, 3400], T0 = null, shown = 0, carL = 0.85;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        if (shown < 1) { shown = 1; }
        seto(chk, 1);
        if (t > TL[0] * 0.45) { seto(p1dot, 1); seto(p1lab, 1); }
        status.innerHTML = '<b class="pp">幕 1 · 仅约束中心点</b>：l = 0.85 ≤ 0.9 检查"通过"——但车头角点已探到 1.77，撞穿窄口（bad case）';
      } else if (t < TL[0] + TL[1]) {
        seto(p1dot, 1); seto(p1lab, 1); seto(band, 1); seto(ubLine, 1); seto(ubLab, 1);
        status.innerHTML = '<b class="pp">幕 2 · UB 保守化</b>：在车身扫掠范围 [s<sub>i</sub>−d₂, s<sub>i</sub>+d₁] 内取 l<sub>max</sub> 的最小值 = 0.9——把附近的界全部囊括进来';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        if (shown < 3) {
          shown = 3;
          seto(g1, 0); seto(chk, 0); seto(p1dot, 0); seto(p1lab, 0);
          seto(band, 0.35); seto(ubLine, 1); seto(ubLab, 1);
          g3 = carG(-0.02);
          seto(okLab, 1);
        }
        status.innerHTML = '<b class="pp">幕 3 · QP 放行</b>：约束变为"角点 ≤ 0.9"，QP 被迫把车压低到 l ≈ −0.02——四角点全部入界 ✓';
      } else {
        status.innerHTML = '<b class="ok">结论</b>：仅约束中心点会在窄口放行碰撞解；UB/LB 取扫掠范围极值后，碰撞解必然被不等式拦截';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="ublb"]').addEventListener('click', function () {
      T0 = null; shown = 0; carL = 0.85;
      if (g3 && g3.parentNode) g3.parentNode.removeChild(g3);
      g3 = null;
      [chk, p1dot, p1lab, ubLab, okLab].forEach(function (e) { seto(e, 0); });
      seto(band, 0); seto(ubLine, 0);
      seto(g1, 1);
    });
  })();
})();
