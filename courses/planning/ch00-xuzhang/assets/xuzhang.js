// assets/xuzhang.js — 序章动图：L0-L5 分级阶梯 + 规划流水线 + 课程路线图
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

  /* ========== 动图 1：L0–L5 分级阶梯 ========== */
  (function () {
    var svg = document.getElementById('svg-lv');
    if (!svg) return;
    var levels = [
      { id: 'L0', h: 38,  c: C.accent,  d: '没有任何自动驾驶功能' },
      { id: 'L1', h: 84,  c: C.accent,  d: '横向或纵向单独可用，无法联合' },
      { id: 'L2', h: 130, c: C.accent,  d: '横纵向联合，但驾驶员负全责' },
      { id: 'L3', h: 176, c: C.accent2, d: '功能同 L2，部分场景车负责' },
      { id: 'L4', h: 222, c: C.accent2, d: '大部分道路/场景车负责' },
      { id: 'L5', h: 268, c: C.accent2, d: '完全自动驾驶' }
    ];
    var BASE = 288, X0 = 80, W = 108, GAP = 18;
    var rects = [], lab = [], dims = [];
    levels.forEach(function (lv, i) {
      var x = X0 + i * (W + GAP), y = BASE - lv.h;
      rects.push(el('rect', { x: x, y: y, width: W, height: lv.h, rx: 8, fill: lv.c, opacity: 0.12 }, svg));
      lab.push(txt(svg, x + W / 2, y + 30, lv.id, { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '16px', fill: lv.c, 'font-family': MONO }));
      txt(svg, x + W / 2, BASE + 20, lv.d.length > 12 ? '' : lv.d, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
    });
    // 底线
    el('line', { x1: 60, y1: BASE, x2: 860, y2: BASE, stroke: C.rule, 'stroke-width': 2 }, svg);
    // 左侧维度标注
    var midX = X0 + 3 * (W + GAP) - GAP / 2;
    el('line', { x1: midX, y1: 40, x2: midX, y2: BASE, stroke: C.amber, 'stroke-width': 1.5, 'stroke-dasharray': '6 5', opacity: 0.8 }, svg);
    txt(svg, midX - 8, 32, '← 功能区分', { 'class': 't-mono', 'text-anchor': 'end', fill: C.accent, 'font-family': MONO });
    txt(svg, midX + 8, 32, '责任区分 →', { 'class': 't-mono', fill: C.accent2, 'font-family': MONO });
    txt(svg, 70, 40, '两条关键因素', { 'class': 't-label' });

    var status = document.getElementById('status-lv');
    var STEP = 1300, HOLD = 2200, LOOP = 6 * STEP + HOLD, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var idx = Math.min(5, Math.floor(t / STEP));
      levels.forEach(function (lv, i) {
        rects[i].setAttribute('opacity', i <= idx ? 0.75 : 0.12);
        rects[i].setAttribute('fill', lv.c);
        lab[i].setAttribute('fill', i <= idx ? '#ffffff' : lv.c);
      });
      status.innerHTML = idx === 5 && t > 6 * STEP
        ? '<b class="ok">✓ L0→L2 看功能，L2→L5 看责任 —— 这就是全部六个级别</b>'
        : '<span class="mono">' + levels[idx].id + '</span> → ' + levels[idx].d;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="lv"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 动图 2：规划流水线 ========== */
  (function () {
    var svg = document.getElementById('svg-pipe');
    if (!svg) return;

    // ---- 顶部流水线 ----
    var boxes = [
      { x: 30, t: '① 导航规划 Routing', f: '大地图 · 仅执行一次', c: C.accent },
      { x: 245, t: '② 行为决策 Decision', f: '行驶意图 · 10Hz', c: C.purple },
      { x: 460, t: '③ 运动规划 Motion', f: '详细轨迹 · 10Hz', c: C.accent2 },
      { x: 675, t: '④ 控制 Control', f: '跟踪轨迹', c: C.muted }
    ];
    var BW = 190, BY = 18, BH = 56;
    var boxEls = [];
    boxes.forEach(function (b) {
      var g = el('g', { opacity: 0.5 }, svg);
      el('rect', { x: b.x, y: BY, width: BW, height: BH, rx: 10, fill: C.bg2, stroke: b.c, 'stroke-width': 1.5 }, g);
      txt(g, b.x + BW / 2, BY + 24, b.t, { 'class': 't-label', 'text-anchor': 'middle', fill: b.c, 'font-size': '13px' });
      txt(g, b.x + BW / 2, BY + 43, b.f, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
      boxEls.push(g);
    });
    [220, 435, 650].forEach(function (x) {
      el('path', { d: 'M ' + x + ' ' + (BY + BH / 2 - 6) + ' L ' + (x + 18) + ' ' + (BY + BH / 2) + ' L ' + x + ' ' + (BY + BH / 2 + 6), fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    });

    // ---- 舞台（地图） ----
    el('rect', { x: 30, y: 100, width: 835, height: 240, rx: 12, fill: 'rgba(37,99,235,0.03)', stroke: C.rule, 'stroke-dasharray': '4 4' }, svg);
    txt(svg, 48, 122, '示意舞台：一个规划周期', { 'class': 't-mut' });
    // 路网底纹
    el('path', { d: 'M 40 200 L 260 210 L 430 330 M 260 210 L 300 120 M 430 330 L 860 320 M 620 130 L 860 100', fill: 'none', stroke: C.rule, 'stroke-width': 6, opacity: 0.5 }, svg);

    // A/B 与导航折线路径
    var routeD = 'M 90 330 L 250 300 L 380 310 L 480 260 L 600 240 L 700 180 L 830 140';
    var routeLen = 0;
    var route = el('path', { d: routeD, fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0.9 }, svg);
    routeLen = route.getTotalLength();
    route.setAttribute('stroke-dasharray', routeLen);
    route.setAttribute('stroke-dashoffset', routeLen);
    txt(svg, 90, 322, 'A', { 'class': 't-mono', fill: C.accent, 'font-family': MONO, 'font-size': '15px' });
    txt(svg, 838, 136, 'B', { 'class': 't-mono', fill: C.accent, 'font-family': MONO, 'font-size': '15px' });

    // 障碍物
    var obst = el('g', { opacity: 0 }, svg);
    el('rect', { x: 548, y: 214, width: 30, height: 24, rx: 4, fill: C.warn }, obst);
    txt(obst, 563, 206, '障碍物', { 'class': 't-mut', fill: C.warn, 'text-anchor': 'middle', 'font-size': '11px' });
    // 左右意图箭头
    var arrL = el('g', { opacity: 0 }, svg);
    txt(arrL, 440, 238, '← 绕左?', { 'class': 't-label', fill: C.purple, 'font-size': '13px' });
    var arrR = el('g', { opacity: 0 }, svg);
    txt(arrR, 545, 292, '绕右? →', { 'class': 't-label', fill: C.purple, 'font-size': '13px' });

    // 平滑轨迹
    var trajD = 'M 480 260 C 520 240, 545 208, 585 198 C 630 188, 672 196, 700 180';
    var traj = el('path', { d: trajD, fill: 'none', stroke: C.accent2, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, svg);
    var trajLen = traj.getTotalLength();
    traj.setAttribute('stroke-dasharray', trajLen);
    traj.setAttribute('stroke-dashoffset', trajLen);

    // 车辆
    var car = el('g', { opacity: 0 }, svg);
    el('rect', { x: -7, y: -5, width: 14, height: 10, rx: 2, fill: C.ink }, car);
    var CAR = { x: 480, y: 260 };

    var status = document.getElementById('status-pipe');
    var P = [2400, 2400, 2600, 1600], T = P[0] + P[1] + P[2] + P[3], start = null;
    function phaseOf(t) {
      if (t < P[0]) return 0;
      if (t < P[0] + P[1]) return 1;
      if (t < P[0] + P[1] + P[2]) return 2;
      return 3;
    }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % T;
      var ph = phaseOf(t);

      // 流水线盒子高亮
      boxEls.forEach(function (g, i) { g.setAttribute('opacity', i === ph ? 1 : 0.45); });

      if (ph === 0) {
        var p = t / P[0];
        route.setAttribute('stroke-dashoffset', routeLen * (1 - p));
        car.setAttribute('opacity', 0); obst.setAttribute('opacity', 0);
        arrL.setAttribute('opacity', 0); arrR.setAttribute('opacity', 0);
        traj.setAttribute('stroke-dashoffset', trajLen);
        status.innerHTML = '<b style="color:' + C.accent + '">① 导航规划</b>：大地图上 A→B 的最优路径 —— 粗略不规则折线，不考虑避障与动力学约束，<b class="ok">仅需执行一次</b>';
      } else if (ph === 1) {
        car.setAttribute('transform', 'translate(' + CAR.x + ',' + CAR.y + ')'); car.setAttribute('opacity', 1);
        obst.setAttribute('opacity', 0.9);
        var blink = Math.sin(t / 220) > 0;
        arrL.setAttribute('opacity', blink ? 1 : 0.15);
        arrR.setAttribute('opacity', blink ? 0.15 : 1);
        status.innerHTML = '<b class="pp">② 行为决策</b>：前方出现障碍物 —— 绕左还是绕右？对动态障碍物，减速避让还是加速超车？<b class="pp">只给意图，不给运动建议（10Hz）</b>';
      } else if (ph === 2) {
        var p2 = (t - P[0] - P[1]) / P[2];
        arrL.setAttribute('opacity', 0); arrR.setAttribute('opacity', 0);
        traj.setAttribute('stroke-dashoffset', trajLen * (1 - p2));
        // 车沿轨迹移动
        var pt = traj.getPointAtLength(trajLen * p2);
        car.setAttribute('transform', 'translate(' + pt.x + ',' + pt.y + ')');
        status.innerHTML = '<b class="ok">③ 运动规划</b>：按决策意图在时空中优化出<b class="ok">带路径+速度信息、满足约束的轨迹</b>（几米~几十米），交给控制模块跟踪（10Hz）';
      } else {
        status.innerHTML = '<b class="ok">✓ 本周期完成</b>：轨迹是决策规划模块的<b class="ok">最终输出</b>；100ms 后下一个周期又从头开始 —— 且环境不变时，输出的轨迹应基本一致（稳定性）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="pipe"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 静态图：课程路线图 ========== */
  (function () {
    var svg = document.getElementById('svg-road');
    if (!svg) return;
    var nodes = [
      { x: 110, t: '序章', d: '算法概述', done: true },
      { x: 295, t: '第一章', d: '数学基础' },
      { x: 480, t: '第二章', d: 'EM Planner 理论' },
      { x: 665, t: '第三章', d: '代码实践' },
      { x: 820, t: '终章', d: '总结与展望' }
    ];
    el('path', { d: 'M 110 150 C 200 110, 240 190, 295 150 S 420 190, 480 150 S 610 110, 665 150 S 770 110, 820 150', fill: 'none', stroke: C.rule, 'stroke-width': 3 }, svg);
    nodes.forEach(function (n) {
      var g = el('g', {}, svg);
      if (n.done) {
        el('circle', { cx: n.x, cy: 150, r: 17, fill: C.accent2 }, g);
        txt(g, n.x, 156, '✓', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '15px', 'font-weight': '800' });
      } else {
        el('circle', { cx: n.x, cy: 150, r: 14, fill: C.bg2, stroke: C.accent, 'stroke-width': 2 }, g);
        el('circle', { cx: n.x, cy: 150, r: 5, fill: C.accent, opacity: 0.5 }, g);
      }
      txt(g, n.x, 118, n.t, { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '14px' });
      txt(g, n.x, 186, n.d, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '12px' });
    });
    txt(svg, 110, 224, '✓ 已整理', { 'class': 't-mono', 'text-anchor': 'middle', fill: C.accent2, 'font-family': MONO });
    txt(svg, 480, 224, '本课程主体（路径规划 + 速度规划 + 拼接）', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '12px' });
  })();
})();
