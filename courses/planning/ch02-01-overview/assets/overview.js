// assets/overview.js — 第二章第一节动图：EM Planner 工作流（无障碍/有障碍两分支）
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706'),
    bg2: v('--bg2', '#ffffff')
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
  function arrow(parent, color, id) {
    var defs = parent.querySelector('defs') || el('defs', {}, parent);
    var mk = el('marker', { id: id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }, mk);
  }

  (function () {
    var svg = document.getElementById('svg-flow');
    if (!svg) return;
    arrow(svg, C.accent2, 'flG'); arrow(svg, C.purple, 'flP'); arrow(svg, C.warn, 'flW');
    // 上：Cartesian 场景（道路 + 参考线）
    var RX0 = 40, RX1 = 480;
    function ry(x) { return 250 - 55 * Math.sin((x - RX0) / (RX1 - RX0) * Math.PI * 1.9 + 0.4); }
    function rdy(x) { return -55 * Math.cos((x - RX0) / (RX1 - RX0) * Math.PI * 1.9 + 0.4) * (Math.PI * 1.9 / (RX1 - RX0)); }
    var roadPts = [];
    for (var i = 0; i <= 160; i++) { var x = RX0 + i / 160 * (RX1 - RX0); roadPts.push([x, ry(x)]); }
    el('path', { d: pathD(roadPts), fill: 'none', stroke: '#94a3b8', 'stroke-width': 26, opacity: 0.45 }, svg);
    el('path', { d: pathD(roadPts), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '9 9', opacity: 0.9 }, svg);
    txt(svg, (RX0 + RX1) / 2, 32, 'Cartesian 世界：道路 + 参考线', { 'class': 't-label', 'text-anchor': 'middle' });
    // 参考线（红线）
    var refPts = [];
    for (var i2 = 0; i2 <= 160; i2++) { var x2 = RX0 + 15 + i2 / 160 * (RX1 - RX0 - 30); refPts.push([x2, ry(x2) + 6]); }
    var refPath = el('path', { d: pathD(refPts), fill: 'none', stroke: C.warn, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, svg);
    txt(svg, RX1 - 20, ry(RX1 - 20) + 24, '参考线', { 'class': 't-mut', 'text-anchor': 'end', fill: C.warn, 'font-size': '12px' });
    // 车（蓝色）
    var CARX = 120, CARY = ry(120) + 6;
    var car = el('rect', { x: CARX - 16, y: CARY - 10, width: 32, height: 20, rx: 4, fill: C.accent }, svg);
    txt(svg, CARX, CARY + 4, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '11px', 'font-weight': '700' });
    // 障碍物（品红色）
    var OBX = 330, OBY = ry(330) + 30;
    var ob = el('g', { opacity: 0 }, svg);
    el('rect', { x: OBX - 12, y: OBY - 9, width: 24, height: 18, rx: 3, fill: '#e0459b' }, ob);
    txt(ob, OBX, OBY - 14, '障碍物（感知）', { 'text-anchor': 'middle', fill: '#e0459b', 'font-size': '12px', 'font-weight': '700' });
    // 投影箭头：障碍物 → 参考线
    var PRX = OBX, PRY = ry(OBX) + 6;
    var projA = el('line', { x1: OBX, y1: OBY, x2: PRX, y2: PRY, stroke: C.purple, 'stroke-width': 2.5, 'stroke-dasharray': '5 4', 'marker-end': 'url(#flP)', opacity: 0 }, svg);
    txt(svg, OBX + 14, (OBY + PRY) / 2, '投影到 (s, l)', { 'class': 't-mut', fill: C.purple, 'font-size': '12px', opacity: 0 });
    // 参考线上的投影点
    var projDot = el('circle', { cx: PRX, cy: PRY, r: 6, fill: C.purple, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg);
    // Frenet 面板（右上）
    var F = { x: 520, y: 40, w: 350, h: 140 };
    var fre = el('g', { opacity: 0 }, svg);
    el('rect', { x: F.x, y: F.y, width: F.w, height: F.h, rx: 12, fill: 'rgba(124,58,237,0.05)', stroke: C.rule }, fre);
    txt(fre, F.x + F.w / 2, F.y + 22, 'Frenet 平面 (s, l)', { 'class': 't-label', 'text-anchor': 'middle', fill: C.purple, 'font-size': '13px' });
    el('line', { x1: F.x + 30, y1: F.y + F.h - 25, x2: F.x + F.w - 25, y2: F.y + F.h - 25, stroke: C.warn, 'stroke-width': 2, 'marker-end': 'url(#flW)' }, fre);
    txt(fre, F.x + F.w - 22, F.y + F.h - 28, 's', { 'class': 't-mono', fill: C.warn, 'font-size': '13px', 'font-family': MONO });
    el('line', { x1: F.x + 30, y1: F.y + F.h - 25, x2: F.x + 30, y2: F.y + 32, stroke: C.purple, 'stroke-width': 2, 'marker-end': 'url(#flP)' }, fre);
    txt(fre, F.x + 20, F.y + 40, 'l', { 'class': 't-mono', fill: C.purple, 'font-size': '13px', 'font-family': MONO });
    // 障碍物投影块 + 车
    var fOb = el('rect', { x: F.x + 190, y: F.y + 52, width: 26, height: 16, rx: 3, fill: '#e0459b' }, fre);
    txt(fre, F.x + 203, F.y + 84, '障碍', { 'text-anchor': 'middle', fill: '#e0459b', 'font-size': '11px' });
    var fCar = el('circle', { cx: F.x + 70, cy: F.y + F.h - 40, r: 7, fill: C.accent }, fre);
    txt(fre, F.x + 70, F.y + F.h - 46, '车', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '11px' });
    // 无障碍路径：参考线 → 控制
    var outLine1 = el('line', { x1: RX1, y1: ry(RX1 - 20) + 6, x2: 560, y2: 240, stroke: C.accent2, 'stroke-width': 3, 'marker-end': 'url(#flG)', opacity: 0 }, svg);
    txt(svg, 530, 226, '输出参考线', { 'class': 't-mut', fill: C.accent2, 'font-size': '12px', opacity: 0 });
    // 有障碍路径：Frenet → 搜轨迹 → 控制
    var outLine2 = el('line', { x1: F.x + F.w / 2, y1: F.y + F.h, x2: 620, y2: 240, stroke: C.accent2, 'stroke-width': 3, 'marker-end': 'url(#flG)', opacity: 0 }, svg);
    txt(svg, 620, 226, '无碰撞舒适轨迹', { 'class': 't-mut', fill: C.accent2, 'font-size': '12px', opacity: 0 });
    // 控制模块
    var ctrl = el('g', { opacity: 0 }, svg);
    el('rect', { x: 640, y: 246, width: 120, height: 46, rx: 10, fill: 'rgba(37,99,235,0.08)', stroke: C.accent }, ctrl);
    txt(ctrl, 700, 264, '控制', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '14px', 'font-weight': '700' });
    txt(ctrl, 700, 282, '跟踪执行', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px' });
    // 感知判定
    var sense = txt(svg, 660, 80, '感知：有没有障碍物？', { 'class': 't-label', fill: C.ink, 'font-size': '14px', opacity: 0 });
    var yesT = txt(svg, 660, 104, '有 →', { 'class': 't-mut', fill: '#e0459b', 'font-size': '13px', opacity: 0 });
    var noT = txt(svg, 660, 128, '无 →', { 'class': 't-mut', fill: C.accent2, 'font-size': '13px', opacity: 0 });

    var status = document.getElementById('status-flow');
    var TL = [1600, 1500, 1400, 1600, 1700, 1500, 3800];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[7] + 800, start = null;
    function seto(e, o) { e.setAttribute('opacity', o); }
    function reset() {
      [ob, projA, projDot, fre, outLine1, outLine2, ctrl, sense, yesT, noT].forEach(function (e) { seto(e, 0); });
      svg.querySelectorAll('[data-fl]').forEach(function (e) { seto(e, 0); });
    }
    svg.querySelectorAll('text').forEach(function (e) {
      var s = e.textContent;
      if (s === '输出参考线') e.setAttribute('data-fl', 'o1');
      else if (s === '无碰撞舒适轨迹') e.setAttribute('data-fl', 'o2');
    });
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      if (t < TT[1]) {
        reset();
        status.innerHTML = '<b>场景</b>：车沿参考线行驶（红线为参考线，由导航规划平滑而来）——EM Planner 是一种局部规划算法';
      } else if (t < TT[2]) {
        seto(sense, 1); seto(noT, 1); seto(yesT, 1);
        status.innerHTML = '<b class="q">感知判定</b>：道路上有没有障碍物？——两种工作路径由此分岔';
      } else if (t < TT[3]) {
        seto(outLine1, 1); svg.querySelector('[data-fl="o1"]').setAttribute('opacity', 1); seto(ctrl, 1);
        status.innerHTML = '<b class="ok">无障碍</b>：规划直接输出参考线，给控制去跟踪 —— 一切照旧';
      } else if (t < TT[4]) {
        seto(ob, 1); seto(yesT, 1);
        status.innerHTML = '<b class="bad">有障碍</b>：感知检测到障碍物（前方停靠车辆）—— 走另一条路径';
      } else if (t < TT[5]) {
        seto(projA, 1); seto(projDot, 1); svg.querySelector('[data-fl="p"]').setAttribute('opacity', 1); seto(fre, 1); seto(fOb, 1); seto(fCar, 1);
        status.innerHTML = '<b class="pp">第一步：投影</b>——把障碍物投影到参考线构建的 Frenet 坐标系（第一章第三节的公式在此登场）';
      } else if (t < TT[6]) {
        seto(outLine2, 1); svg.querySelector('[data-fl="o2"]').setAttribute('opacity', 1); seto(ctrl, 1);
        status.innerHTML = '<b class="ok">第二步：搜轨迹</b>——在 (s, l) 平面搜索无碰撞且舒适的轨迹，交给控制执行';
      } else {
        status.innerHTML = '<b class="ok">闭环</b>：规划 → 控制 → 车动 → 感知再更新 → 规划再来一遍（高频循环）。第二章接下来的每一讲，都在精讲"投影之后怎么搜"';
      }
      requestAnimationFrame(frame);
    }
    svg.querySelector('[data-fl="o1"]') && null;
    // 投影箭头标签
    svg.querySelectorAll('text').forEach(function (e) { if (e.textContent === '投影到 (s, l)') e.setAttribute('data-fl', 'p'); });
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="flow"]').addEventListener('click', function () { start = null; });
  })();
})();
