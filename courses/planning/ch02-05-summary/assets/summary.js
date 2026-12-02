// assets/summary.js — 第二章第五节动图：
//   1) svg-jump  边界"反复横跳"（三帧 path 交替，磁铁吸引）
//   2) svg-em    EM Planner SL/ST 迭代闭环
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

  /* ============ 动图 1：边界反复横跳 ============ */
  (function () {
    var svg = document.getElementById('svg-jump');
    if (!svg) return;
    var status = document.getElementById('status-jump');
    var X0 = 60, X1 = 600, Y0 = 170, SC = 88; // l=0 → y=170
    function X(s) { return X0 + (X1 - X0) * s / 12; }
    function Y(l) { return Y0 - l * SC; }
    // 走廊：带窄口（障碍物）
    var up = [[0, 1.5], [4, 1.5], [4.6, 0.55], [6.4, 0.55], [7, 1.5], [12, 1.5]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    var lo = [[0, -1.5], [12, -1.5]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    el('path', { d: pathD(up) + ' L ' + lo[1][0] + ' ' + lo[1][1] + ' L ' + lo[0][0] + ' ' + lo[0][1] + ' Z', fill: 'rgba(91,107,130,0.10)', stroke: 'none' }, svg);
    el('path', { d: pathD(up), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, svg);
    el('path', { d: pathD(lo), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, svg);
    el('line', { x1: X0, y1: Y(0), x2: X1, y2: Y(0), stroke: C.accent2, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, svg);
    txt(svg, X1 + 2, Y(0) + 4, '← 极小值', { fill: C.accent2, 'font-size': '11px', 'font-weight': '700' });
    // 磁铁（马蹄形，画在走廊上方右端）
    var mag = el('g', { transform: 'translate(' + (X1 + 6) + ',' + Y(0.9) + ') rotate(30)' }, svg);
    el('path', { d: 'M -6 0 L -6 -14 A 6 6 0 0 1 6 -14 L 6 0', fill: 'none', stroke: C.warn, 'stroke-width': 5 }, mag);
    el('rect', { x: -9, y: -3, width: 6, height: 8, fill: C.ink }, mag);
    el('rect', { x: 3, y: -3, width: 6, height: 8, fill: C.ink }, mag);
    // 障碍物：从上界垂下、占据凹口（上界下凹的物理来源）
    el('rect', { x: X(4.6) + 5, y: Y(1.5) + 2, width: X(6.4) - X(4.6) - 10, height: Y(0.55) - Y(1.5) - 4, rx: 4, fill: 'rgba(220,38,38,0.25)', stroke: C.warn, 'stroke-width': 1.6 }, svg);
    txt(svg, X(5.5), Y(0.95), '障碍物', { fill: C.warn, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle' });
    // 三帧 path（贴边程度不同）
    function framePath(off) {
      var pts = [];
      var ss = [0, 3, 4.3, 5.5, 6.7, 8, 12];
      var rel = [1.35, 1.35, 0.42, 0.42, 0.42, 1.35, 1.35];
      for (var i = 0; i < ss.length; i++) pts.push([X(ss[i]), Y(Math.min(rel[i] - off, 1.35))]);
      return pts;
    }
    var cols = [C.warn, C.accent, '#eab308'];
    var labs = ['帧 1（贴紧）', '帧 2（放松）', '帧 3（又贴紧）'];
    var paths = [0.14, 0.5, 0.14].map(function (off, k) {
      return el('path', { d: smoothPath(framePath(off)), fill: 'none', stroke: cols[k], 'stroke-width': 2.6, opacity: 0 }, svg);
    });
    var plabs = [0, 1, 2].map(function (k) {
      return txt(svg, X(8.6), Y(1.32) - 14 - k * 0, labs[k], { fill: cols[k], 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    });
    // 车图标（跟随当前帧在 s=2 处的位置）
    var carDot = el('circle', { cx: X(2), cy: Y(1.2), r: 7, fill: '#fff', stroke: C.ink, 'stroke-width': 2, opacity: 0 }, svg);
    var jumpLab = txt(svg, X(4.6), Y(-1.15), '↕ 反复横跳（"我又进来了，我又出去了"）', { fill: C.purple, 'font-size': '13px', 'font-weight': '800', opacity: 0 });
    var TL = [1700, 1700, 1700, 1800], T0 = null, stage = 0;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        seto(paths[0], 1); seto(plabs[0], 1); carDot.setAttribute('cy', Y(1.2)); seto(carDot, 1);
        stage = 0;
        status.innerHTML = '<b class="pp">帧 1 · 贴紧</b>：QP 极度想靠拢极小值（磁铁），撞到凸空间上界就贴着走——极限贴边';
      } else if (t < TL[0] + TL[1]) {
        seto(paths[1], 1); seto(plabs[1], 1); carDot.setAttribute('cy', Y(1.2 - 0.36)); seto(carDot, 1);
        stage = 1;
        status.innerHTML = '<b class="pp">帧 2 · 放松</b>：边界不满足车辆动力学，车跟不上——这一帧只好规划得松一点';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(paths[2], 1); seto(plabs[2], 1); carDot.setAttribute('cy', Y(1.2)); seto(carDot, 1);
        stage = 2;
        status.innerHTML = '<b class="pp">帧 3 · 又贴紧</b>：一放松就有余量，QP 又凑上去贴边——周而复始';
      } else if (t < TL[0] + TL[1] + TL[2] + TL[3]) {
        [0, 1, 2].forEach(function (k) { seto(paths[k], 0.55); seto(plabs[k], 1); });
        seto(jumpLab, 1);
        status.innerHTML = '<b class="pp">反复横跳</b>：QP 以"靠近极小值"为最优先，而不是车辆动力学——于是帧间在边缘上疯狂试探，方向盘 ±200° 摆动';
      } else {
        status.innerHTML = '<b class="ok">治理方案</b>：给 l′、l″ 及其帧内差值加上界约束，压缩横跳空间；centre_line 把磁铁从边界外拉回走廊中央';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="jump"]').addEventListener('click', function () {
      T0 = null; stage = 0;
      paths.forEach(function (p) { seto(p, 0); });
      plabs.forEach(function (p) { seto(p, 0); });
      seto(jumpLab, 0); seto(carDot, 0);
    });
  })();

  /* ============ 动图 2：EM Planner SL/ST 迭代闭环 ============ */
  (function () {
    var svg = document.getElementById('svg-em');
    if (!svg) return;
    var status = document.getElementById('status-em');
    var boxes = [
      { x: 30, y: 60, w: 140, h: 64, t1: '上一帧', t2: 'SL + ST', c: C.muted },
      { x: 255, y: 60, w: 140, h: 64, t1: '当前帧', t2: 'SL 路径规划', c: C.accent },
      { x: 480, y: 60, w: 140, h: 64, t1: '当前帧', t2: 'ST 速度规划', c: C.purple },
      { x: 255, y: 190, w: 140, h: 64, t1: '下一帧', t2: 'SL 路径规划', c: C.accent2 }
    ];
    var boxEls = boxes.map(function (b) {
      var g = el('g', {}, svg);
      el('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: 'rgba(255,255,255,0.6)', stroke: b.c, 'stroke-width': 2, opacity: 0.25 }, g);
      txt(g, b.x + b.w / 2, b.y + 27, b.t1, { 'text-anchor': 'middle', fill: b.c, 'font-size': '13px', 'font-weight': '800', opacity: 0.25 });
      txt(g, b.x + b.w / 2, b.y + 48, b.t2, { 'text-anchor': 'middle', fill: b.c, 'font-size': '13px', 'font-weight': '700', opacity: 0.25 });
      return g;
    });
    function arrow(x1, y1, x2, y2, lab, labx, laby) {
      var g = el('g', { opacity: 0 }, svg);
      el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.amber, 'stroke-width': 2.4 }, g);
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy); dx /= L; dy /= L;
      var px = -dy, py = dx;
      el('path', { d: 'M ' + x2 + ' ' + y2 + ' L ' + (x2 - 10 * dx + 5 * px) + ' ' + (y2 - 10 * dy + 5 * py) + ' L ' + (x2 - 10 * dx - 5 * px) + ' ' + (y2 - 10 * dy - 5 * py) + ' Z', fill: C.amber }, g);
      txt(g, labx, laby, lab, { fill: C.amber, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle' });
      return g;
    }
    var a1 = arrow(172, 92, 253, 92, '虚拟障碍物绕行', 213, 78);
    var a2 = arrow(397, 92, 478, 92, '几何改变交互', 438, 78);
    var a3 = arrow(550, 126, 397, 214, '完整轨迹 (path+speed)', 495, 185);
    var a4 = arrow(255, 222, 100, 126, '帧间滚动', 168, 185);
    // 回环虚线：ST → 下一帧 → 上一帧位置
    var TL = [2200, 2400, 2200, 2400, 2200], T0 = null;
    function brighten(g) {
      var rects = g.querySelectorAll('rect');
      var texts = g.querySelectorAll('text');
      if (rects[0]) { rects[0].setAttribute('stroke-width', 3); rects[0].setAttribute('fill', 'rgba(255,255,255,0.9)'); }
      for (var i = 0; i < texts.length; i++) texts[i].setAttribute('opacity', 1);
    }
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        brighten(boxEls[0]);
        status.innerHTML = '<b class="pp">起点</b>：上一帧已经产出完整轨迹——既带路径（SL）又带速度（ST），例如 10 m/s 匀速直线';
      } else if (t < TL[0] + TL[1]) {
        seto(a1, 1); brighten(boxEls[1]);
        status.innerHTML = '<b class="pp">影响当前 SL</b>：拿上一帧轨迹与预测模块的障碍物轨迹判断交互——会相撞就生成虚拟障碍物，path 主动绕行';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(a2, 1); brighten(boxEls[2]);
        status.innerHTML = '<b class="pp">影响当前 ST</b>：路径几何形状变了，与动态障碍物的交互关系也变了——影响本帧速度规划';
      } else if (t < TL[0] + TL[1] + TL[2] + TL[3]) {
        seto(a3, 1); brighten(boxEls[3]);
        status.innerHTML = '<b class="pp">传给下一帧</b>：当前帧的 SL+ST 合成完整轨迹——它又将影响下一帧的 SL 路径规划';
      } else {
        seto(a4, 1);
        status.innerHTML = '<b class="ok">EM Planner = SL 与 ST planning 反复迭代</b>：上一帧 SL,ST → 当前 SL → 当前 ST → 下一帧 SL……周而复始（跨帧耦合被拆成一帧内可解的小步）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="em"]').addEventListener('click', function () {
      T0 = null;
      [a1, a2, a3, a4].forEach(function (a) { seto(a, 0); });
      boxEls.forEach(function (g, k) {
        var rects = g.querySelectorAll('rect');
        var texts = g.querySelectorAll('text');
        if (rects[0]) { rects[0].setAttribute('stroke-width', 2); rects[0].setAttribute('fill', 'rgba(255,255,255,0.6)'); }
        for (var i = 0; i < texts.length; i++) texts[i].setAttribute('opacity', 0.25);
      });
    });
  })();
})();
