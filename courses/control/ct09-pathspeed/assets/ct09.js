// assets/ct09.js — 第九讲：电机 M-ω 特性交互图（恒扭矩 + 恒功率，thr 缩放）
(function () {
  var svg = document.getElementById('svg-motor');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626')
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

  var M_MAX = 380, P_MAX = 180000, RPM_C = 4523, RPM_MAX = 16000;
  /* 坐标映射：ω ∈ [0, 16000] rpm → x ∈ [70, 850]；M ∈ [0, 400] → y ∈ [290, 30] */
  function xw(rpm) { return 70 + rpm / 16000 * 780; }
  function yw(Mn) { return 290 - Mn / 400 * 260; }
  function Mof(rpm, thr) {
    return rpm <= RPM_C ? M_MAX * thr : M_MAX * RPM_C * thr / rpm;
  }

  /* 坐标轴 */
  el('line', { x1: 70, y1: 290, x2: 850, y2: 290, stroke: C.ink, 'stroke-width': 1.6 }, svg);
  el('line', { x1: 70, y1: 290, x2: 70, y2: 30, stroke: C.ink, 'stroke-width': 1.6 }, svg);
  txt(svg, 858, 294, 'ω', { 'font-size': 13, fill: C.ink, 'font-style': 'italic' });
  txt(svg, 56, 26, 'M', { 'font-size': 13, fill: C.ink, 'font-style': 'italic' });
  [[380, '380'], [200, '200'], [107, '107']].forEach(function (tk) {
    el('line', { x1: 66, y1: yw(tk[0]), x2: 74, y2: yw(tk[0]), stroke: C.ink, 'stroke-width': 1.2 }, svg);
    txt(svg, 60, yw(tk[0]) + 4, tk[1], { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
  });
  [[4523, '4523'], [16000, '16000']].forEach(function (tk) {
    el('line', { x1: xw(tk[0]), y1: 288, x2: xw(tk[0]), y2: 292, stroke: C.ink, 'stroke-width': 1.2 }, svg);
    txt(svg, xw(tk[0]), 306, tk[1], { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
  });

  /* 全油门包络（thr=1）：恒扭矩平台 + 恒功率双曲线 */
  var envPts = [];
  for (var rpm = 0; rpm <= RPM_MAX; rpm += 100) {
    envPts.push([xw(rpm), yw(Mof(rpm, 1))]);
  }
  el('path', { d: pathD(envPts), fill: 'none', stroke: C.ink, 'stroke-width': 2.6 }, svg);
  /* 转折虚线 */
  el('line', { x1: xw(RPM_C), y1: yw(M_MAX), x2: xw(RPM_C), y2: 290, stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, svg);
  el('line', { x1: 70, y1: yw(M_MAX), x2: xw(RPM_C), y2: yw(M_MAX), stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, svg);
  txt(svg, xw(RPM_C) + 8, yw(M_MAX) - 8, '恒扭矩 380', { 'font-size': 11.5, fill: C.muted });
  txt(svg, xw(RPM_C) + 40, yw(Mof(7000, 1)) - 6, '恒功率 180kW（M ∝ 1/ω）', { 'font-size': 11.5, fill: C.muted });
  txt(svg, xw(2000), 286, '恒扭矩段', { 'font-size': 11.5, fill: C.accent, 'text-anchor': 'middle' });
  txt(svg, xw(11000), 286, '恒功率段', { 'font-size': 11.5, fill: C.accent, 'text-anchor': 'middle' });

  /* 180kW 等功率双曲线参考（紫虚线）*/
  var isoPts = [];
  for (rpm = RPM_C; rpm <= RPM_MAX; rpm += 200) {
    var w = rpm * 2 * Math.PI / 60;
    isoPts.push([xw(rpm), yw(P_MAX / w)]);
  }
  el('path', { d: pathD(isoPts), fill: 'none', stroke: C.purple, 'stroke-width': 1.4, 'stroke-dasharray': '6 4', opacity: 0.7 }, svg);
  txt(svg, xw(15500) - 40, yw(P_MAX / (16000 * 2 * Math.PI / 60)) + 18, 'P = M·ω（180kW）', { 'font-size': 11, fill: C.purple });

  /* 其他 thr 的特性族 */
  [0.3, 0.6].forEach(function (thr) {
    var pts = [];
    for (rpm = 0; rpm <= RPM_MAX; rpm += 100) pts.push([xw(rpm), yw(Mof(rpm, thr))]);
    el('path', { d: pathD(pts), fill: 'none', stroke: C.muted, 'stroke-width': 1.4, opacity: 0.55 }, svg);
    txt(svg, xw(200), yw(M_MAX * thr) - 5, 'thr=' + thr, { 'font-size': 10.5, fill: C.muted, 'font-family': MONO });
  });

  /* 当前 thr 曲线 + 工作点（动态） */
  var curPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.6 }, svg);
  var dot = el('circle', { r: 6, fill: C.warn, stroke: '#fff', 'stroke-width': 1.5 }, svg);
  var vline = el('line', { x1: 0, y1: 290, x2: 0, y2: 0, stroke: C.warn, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg);
  var thrEl = document.getElementById('mw-thr'), wEl = document.getElementById('mw-w');
  function upd() {
    var thr = +thrEl.value, rpm = +wEl.value;
    document.getElementById('mw-thrv').textContent = 'thr = ' + thr.toFixed(2);
    document.getElementById('mw-wv').textContent = 'ω = ' + rpm + ' rpm';
    var Mn = Mof(rpm, thr);
    var w = rpm * 2 * Math.PI / 60;
    var P = Mn * w;
    document.getElementById('mw-m').textContent = Mn.toFixed(1) + ' N·m';
    document.getElementById('mw-p').textContent = (P / 1000).toFixed(1) + ' kW';
    document.getElementById('mw-zone').textContent = rpm <= RPM_C ? '恒扭矩段' : '恒功率段';
    var pts = [];
    for (var r2 = 0; r2 <= RPM_MAX; r2 += 100) pts.push([xw(r2), yw(Mof(r2, thr))]);
    curPath.setAttribute('d', pathD(pts));
    dot.setAttribute('cx', xw(rpm)); dot.setAttribute('cy', yw(Mn));
    vline.setAttribute('x1', xw(rpm)); vline.setAttribute('y1', 290);
    vline.setAttribute('x2', xw(rpm)); vline.setAttribute('y2', yw(Mn));
  }
  thrEl.addEventListener('input', upd);
  wEl.addEventListener('input', upd);
  upd();
})();
