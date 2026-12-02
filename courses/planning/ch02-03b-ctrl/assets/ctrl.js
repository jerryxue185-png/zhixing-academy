// assets/ctrl.js — 第二章第三节(中)动图：
//   1) svg-iface  老接口 vs 新接口（点下发 vs 整条带时间轨迹下发）
//   2) svg-start2 规划起点 T vs T+100ms 的推理链（从控制的时间索引倒推）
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
  function seto(e, o) { e.setAttribute('opacity', o); }

  /* ================= 动图 1：老接口 vs 新接口 ================= */
  (function () {
    var svg = document.getElementById('svg-iface');
    if (!svg) return;
    var LX = 25, RX = 470, W = 410;
    [[LX, '左 · 老接口：只发一个点', C.warn], [RX, '右 · 新接口：发整条轨迹', C.accent2]].forEach(function (cfg) {
      var g = el('g', {}, svg);
      el('rect', { x: cfg[0], y: 22, width: W, height: 350, rx: 12, fill: 'rgba(255,255,255,0.5)', stroke: C.rule }, g);
      txt(g, cfg[0] + W / 2, 46, cfg[1], { 'text-anchor': 'middle', fill: cfg[2], 'font-size': '13px', 'font-weight': '700' });
    });
    // 轨迹点列（10ms × 10 个）
    function trajPts(x0) {
      var pts = [];
      for (var i = 0; i <= 10; i++) pts.push([x0 + 30 + i * 34, 140 - i * 6.5]);
      return pts;
    }
    var LP = trajPts(LX), RP = trajPts(RX);
    function axis(x0, label) {
      el('line', { x1: x0 + 20, y1: 250, x2: x0 + W - 20, y2: 250, stroke: C.rule, 'stroke-width': 1.5 }, svg);
      txt(svg, x0 + W / 2, 292, label, { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px' });
      var g = el('g', {}, svg);
      for (var i = 0; i < 10; i++) {
        el('line', { x1: x0 + 64 + i * 34, y1: 246, x2: x0 + 64 + i * 34, y2: 254, stroke: C.rule }, g);
        txt(g, x0 + 64 + i * 34, 266, String((i + 1) * 10), { 'text-anchor': 'middle', fill: C.muted, 'font-size': '9px', 'font-family': MONO });
      }
      txt(svg, x0 + W - 24, 266, 'ms', { 'text-anchor': 'end', fill: C.muted, 'font-size': '9px' });
    }
    axis(LX, '控制周期（10 ms × 10）'); axis(RX, '控制周期（10 ms × 10）');
    // 左面板元素
    var lDots = LP.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 3.5, fill: C.accent, opacity: 0 }, svg); });
    var lPath = el('path', { d: 'M ' + LP.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '), fill: 'none', stroke: C.accent, 'stroke-width': 1.5, opacity: 0 }, svg);
    var redDot = el('circle', { cx: LP[10][0], cy: LP[10][1], r: 9, fill: C.warn, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg);
    var redLab = txt(svg, LP[10][0] - 8, LP[10][1] - 16, '只发这一个点（t=100ms）', { 'text-anchor': 'end', fill: C.warn, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var lLinks = el('g', { opacity: 0 }, svg);
    for (var i = 0; i < 10; i++) {
      el('line', { x1: LX + 64 + i * 34, y1: 246, x2: LP[10][0], y2: LP[10][1] + 8, stroke: '#9aa7b8', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, lLinks);
    }
    txt(svg, LX + W / 2, 305, '10 个周期全部跟踪同一个点', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var lCap = svg.lastChild;
    txt(svg, LX + W / 2, 335, '规划算出的其余轨迹点全部浪费', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px', opacity: 0 });
    var lCap2 = svg.lastChild;
    // 右面板元素
    var rDots = RP.map(function (p) { return el('circle', { cx: p[0], cy: p[1], r: 3.5, fill: C.accent, opacity: 0 }, svg); });
    var rPath = el('path', { d: 'M ' + RP.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '), fill: 'none', stroke: C.accent, 'stroke-width': 1.5, opacity: 0 }, svg);
    var rCursor = el('circle', { cx: RP[0][0], cy: 246, r: 7, fill: 'none', stroke: C.accent2, 'stroke-width': 2.5, opacity: 0 }, svg);
    var rPick = el('line', { x1: RP[0][0], y1: 246, x2: RP[0][0], y2: RP[0][1] + 8, stroke: C.accent2, 'stroke-width': 2, opacity: 0 }, svg);
    var rPickDot = el('circle', { cx: RP[0][0], cy: RP[0][1], r: 6, fill: C.accent2, opacity: 0 }, svg);
    txt(svg, RX + W / 2, 305, '每个周期按当前时间搜索对应点', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var rCap = svg.lastChild;
    txt(svg, RX + W / 2, 335, '控制始终跟着最新的规划走', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px', opacity: 0 });
    var rCap2 = svg.lastChild;
    // 下发箭头
    var sendA = el('line', { x1: LX + W - 8, y1: 120, x2: RX + 8, y2: 120, stroke: C.accent2, 'stroke-width': 2.5, opacity: 0 }, svg);
    el('path', { d: 'M 0 0', fill: 'none' }, svg);
    txt(svg, 450, 108, '整条带时间的轨迹', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    var sendLab = svg.lastChild;

    var status = document.getElementById('status-iface');
    var TL = [2200, 2400, 3000, 2200];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[4] + 900, start = null;
    function reset() {
      lDots.concat(rDots).forEach(function (d) { seto(d, 0); });
      [lPath, redDot, redLab, lLinks, lCap, lCap2, rPath, rCursor, rPick, rPickDot, rCap, rCap2, sendA, sendLab].forEach(function (e) { seto(e, 0); });
    }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      reset();
      if (t < TT[1]) {
        var u = t / TL[0];
        seto(lPath, 0.8); seto(rPath, 0.8);
        lDots.forEach(function (d, k) { if (k / 11 < u) seto(d, 0.9); });
        rDots.forEach(function (d, k) { if (k / 11 < u) seto(d, 0.9); });
        status.innerHTML = '<b>场景</b>：规划 100 ms 算出一条带时间的轨迹——t = 10ms、20ms……100ms 的点全都有（蓝点）';
      } else if (t < TT[2]) {
        lDots.forEach(function (d) { seto(d, 0.9); }); seto(lPath, 0.8);
        seto(redDot, 1); seto(redLab, 1); seto(lLinks, 0.8); seto(lCap, 1); seto(lCap2, 1);
        status.innerHTML = '<b class="bad">左 · 老接口</b>：只把 t = 100ms 的那一个点发给控制——控制的 10 个周期全部在跟踪同一个点，至少 9 个周期"根本不听规划"';
      } else if (t < TT[3]) {
        rDots.forEach(function (d) { seto(d, 0.9); }); seto(rPath, 0.8);
        seto(sendA, 0.9); seto(sendLab, 1); seto(rCap, 1); seto(rCap2, 1);
        var u2 = (t - TT[2]) / (TL[2] - 400);
        var k = Math.min(9, Math.floor(u2 * 11));
        seto(rCursor, 1); seto(rPick, 1); seto(rPickDot, 1);
        rCursor.setAttribute('cx', RX + 64 + k * 34);
        rPick.setAttribute('x1', RX + 64 + k * 34); rPick.setAttribute('x2', RP[k][0]);
        rPick.setAttribute('y1', 246); rPick.setAttribute('y2', RP[k][1] + 8);
        rPickDot.setAttribute('cx', RP[k][0]); rPickDot.setAttribute('cy', RP[k][1]);
        status.innerHTML = '<b class="ok">右 · 新接口</b>：整条轨迹（带时间）发给控制——控制第 k 个周期按绝对时间 t = k×10ms 去轨迹里搜索对应的点，喂给原控制算法';
      } else {
        rDots.forEach(function (d) { seto(d, 0.9); }); seto(rPath, 0.8); seto(rCap, 1); seto(sendA, 0.9); seto(sendLab, 1);
        seto(redDot, 0.5); seto(lCap, 0.5); lDots.forEach(function (d) { seto(d, 0.4); }); seto(lPath, 0.4);
        status.innerHTML = '<b class="ok">改造方案</b>：控制根据当前执行时间，去轨迹里搜索 x_r, y_r, θ_r, k_r, v_r, a_r——原理一句话，但细节是魔鬼（下一节两个问题）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="iface"]').addEventListener('click', function () { start = null; });
  })();

  /* ================= 动图 2：规划起点 T vs T+100ms ================= */
  (function () {
    var svg = document.getElementById('svg-start2');
    if (!svg) return;
    var T = 190, T2 = 530, X1 = 70, X2 = 850;
    // 上半：时间轴 + 规划轨迹
    el('line', { x1: X1, y1: 120, x2: X2, y2: 120, stroke: C.rule, 'stroke-width': 1.5 }, svg);
    txt(svg, X2, 112, 't（绝对时间）', { 'text-anchor': 'end', fill: C.muted, 'font-size': '11px' });
    [T, T2].forEach(function (x, k) {
      el('line', { x1: x, y1: 112, x2: x, y2: 128, stroke: k ? C.accent2 : C.warn, 'stroke-width': 2 }, svg);
      txt(svg, x, 145, k ? 'T+100ms' : 'T', { 'text-anchor': 'middle', fill: k ? C.accent2 : C.warn, 'font-size': '13px', 'font-weight': '700', 'font-family': MONO });
    });
    txt(svg, (T + T2) / 2, 100, 'ΔT = 100ms', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px' });
    // pre 轨迹（上周期，黑）
    var preD = 'M ' + X1 + ' 210 C 200 208, 300 196, ' + T2 + ' 185 C 650 172, 750 165, ' + X2 + ' 158';
    el('path', { d: preD, fill: 'none', stroke: C.ink, 'stroke-width': 2.5 }, svg);
    txt(svg, X1 + 10, 232, '上个周期的轨迹（控制手里有）', { fill: C.muted, 'font-size': '11px' });
    // 本周期绿轨迹（从 T 开始，选择 A）
    var gA = el('path', { d: 'M ' + T + ' 184 C 300 170, 420 130, ' + T2 + ' 100 C 680 70, 780 62, ' + X2 + ' 58', fill: 'none', stroke: C.accent2, 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, svg);
    var calcT = txt(svg, (T + T2) / 2, 62, '本周期轨迹：计算中……', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 紫轨迹 B（从 T+100 开始）
    var gB = el('path', { d: 'M ' + T2 + ' 185 C 650 165, 760 120, ' + X2 + ' 92', fill: 'none', stroke: C.purple, 'stroke-width': 3, opacity: 0 }, svg);
    var bLab = txt(svg, T2 + 20, 220, '以 T+100ms 为起点的本周期轨迹', { fill: C.purple, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    // [T,T2] 段高亮（控制跟踪 pre）
    var segHi = el('line', { x1: T, y1: 186, x2: T2, y2: 185, stroke: C.purple, 'stroke-width': 5, opacity: 0 }, svg);
    var segLab = txt(svg, (T + T2) / 2, 205, '这 100ms 控制只能跟踪上周期轨迹', { 'text-anchor': 'middle', fill: C.purple, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    // 控制视角面板
    el('rect', { x: 25, y: 250, width: 850, height: 155, rx: 12, fill: 'rgba(255,255,255,0.5)', stroke: C.rule }, svg);
    txt(svg, 450, 274, '控制视角（按绝对时间索引到的曲线）', { 'text-anchor': 'middle', 'class': 't-label' });
    // A：跳变
    var viewA = el('g', { opacity: 0 }, svg);
    el('path', { d: preD, fill: 'none', stroke: '#e0459b', 'stroke-width': 2, opacity: 0.9, 'stroke-dasharray': '4 3' }, viewA);
    el('path', { d: 'M ' + T + ' 184 C 300 170, 420 130, ' + T2 + ' 100 C 680 70, 780 62, ' + X2 + ' 58', fill: 'none', stroke: '#e0459b', 'stroke-width': 2 }, viewA);
    el('line', { x1: T2, y1: 185, x2: T2, y2: 100, stroke: C.warn, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, viewA);
    el('circle', { cx: T2, cy: 100, r: 6, fill: 'none', stroke: C.warn, 'stroke-width': 2 }, viewA);
    txt(viewA, T2 + 14, 96, '跳变！', { fill: C.warn, 'font-size': '13px', 'font-weight': '700' });
    txt(viewA, T2 + 16, 148, '[T, T+100] 段永远没人跟踪 ✗', { fill: C.warn, 'font-size': '12px', 'font-weight': '700' });
    // B：连续
    var viewB = el('g', { opacity: 0 }, svg);
    el('path', { d: preD, fill: 'none', stroke: '#e0459b', 'stroke-width': 2.5, opacity: 0.9 }, viewB);
    el('path', { d: 'M ' + T2 + ' 185 C 650 165, 760 120, ' + X2 + ' 92', fill: 'none', stroke: '#e0459b', 'stroke-width': 2.5 }, viewB);
    txt(viewB, T2 + 20, 240, '上周期轨迹无缝接上新轨迹 ✓', { fill: C.accent2, 'font-size': '12px', 'font-weight': '700' });

    var status = document.getElementById('status-start2');
    var TL = [2100, 1900, 2000, 2400, 2400, 2000];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[6] + 900, start = null;
    function reset() {
      [gA, calcT, gB, bLab, segHi, segLab, viewA, viewB].forEach(function (e) { seto(e, 0); });
    }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      reset();
      if (t < TT[1]) {
        seto(gA, 0.45); seto(calcT, 1);
        status.innerHTML = '<b>时刻 T</b>：本周期规划开始计算——注意 [T, T+100ms] 期间，本周期的轨迹<strong>还不存在</strong>（还在算）';
      } else if (t < TT[2]) {
        seto(gA, 0.3); seto(calcT, 0.5); seto(segHi, 1); seto(segLab, 1);
        status.innerHTML = '<b class="pp">推理 ①②</b>：控制比规划快（10 ms 一次）——这 100 ms 里控制跟踪的<strong>只能是上个周期的轨迹</strong>';
      } else if (t < TT[3]) {
        seto(gA, 1); seto(calcT, 0); seto(segHi, 1); seto(segLab, 1);
        status.innerHTML = '<b class="pp">推理 ③</b>：T+100ms 时本周期轨迹才算完、才发出——控制按绝对时间搜索，<strong>搜到的时间必然 ≥ T+100ms</strong>';
      } else if (t < TT[4]) {
        seto(gA, 1); seto(viewA, 1);
        status.innerHTML = '<b class="bad">选择 A · 从 T 开始规划</b>：轨迹的 [T, T+100] 段永远不会被控制执行——控制看到的曲线发生<strong>跳变 ✗</strong>（这就是"帧与帧之间的跳变"）';
      } else if (t < TT[5]) {
        seto(gB, 1); seto(bLab, 1); seto(viewB, 1);
        status.innerHTML = '<b class="ok">选择 B · 从 T+100ms 开始规划</b>：上周期轨迹跟踪到 T+100，新轨迹正好无缝接上——<strong>控制看到的曲线连续 ✓</strong>';
      } else {
        seto(gB, 1); seto(bLab, 1); seto(viewB, 1);
        status.innerHTML = '<b class="ok">轨迹拼接算法</b>：误差不大 ⇒ 以 t+ΔT 为规划起点；误差较大 ⇒ 用车辆动力学外推 ΔT 后的状态作起点（百度工程师回答的完整版）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="start2"]').addEventListener('click', function () { start = null; });
  })();
})();
