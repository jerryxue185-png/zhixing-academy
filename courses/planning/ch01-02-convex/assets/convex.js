// assets/convex.js — 第一章第二节动图：梯度下降 / 初值敏感 / 避障非凸 / 采样粗解+迭代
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
  // 通用坐标曲线绘制：fn(x) 定义域 [0,1]，画到 plot 区域
  function drawCurve(svg, fn, X0, X1, Y0, Y1, color, w) {
    var pts = [];
    for (var i = 0; i <= 200; i++) {
      var x = i / 200;
      pts.push([X0 + x * (X1 - X0), Y1 - fn(x) * (Y1 - Y0)]);
    }
    return el('path', { d: pathD(pts), fill: 'none', stroke: color || C.ink, 'stroke-width': w || 2.5, 'stroke-linecap': 'round' }, svg);
  }
  function numericD(fn, x) { var h = 1e-3; return (fn(x + h) - fn(x - h)) / (2 * h); }
  // 梯度下降迭代序列
  function gdIters(fn, x0, lr, n, eps) {
    var xs = [x0];
    for (var i = 0; i < n; i++) {
      var g = numericD(fn, x0);
      if (Math.abs(g) < eps) break;
      x0 = Math.max(0.015, Math.min(0.985, x0 - lr * g));
      xs.push(x0);
    }
    return xs;
  }

  /* ========== 动图 1：梯度下降法 ========== */
  (function () {
    var svg = document.getElementById('svg-gd');
    if (!svg) return;
    var X0 = 70, X1 = 850, Y0 = 34, Y1 = 252;
    var f = function (x) { return 3 * Math.pow(x - 0.6, 2) + 0.12; };
    var lr = 0.2;
    var xs = gdIters(f, 0.06, lr, 30, 0.02);
    var ymin = 0.12;
    // 坐标轴
    el('line', { x1: X0, y1: Y1 + 8, x2: X1, y2: Y1 + 8, stroke: C.muted, 'stroke-width': 1.5 }, svg);
    el('line', { x1: X0, y1: Y1 + 8, x2: X0, y2: Y0 - 10, stroke: C.muted, 'stroke-width': 1.5 }, svg);
    txt(svg, X1, Y1 + 26, 'x', { 'class': 't-mut', 'text-anchor': 'end' });
    txt(svg, X0 - 10, Y0 + 4, 'y', { 'class': 't-mut', 'text-anchor': 'end' });
    var curve = drawCurve(svg, f, X0, X1, Y0, Y1, C.ink, 2.5);
    // 最小值点
    var minX = X0 + 0.6 * (X1 - X0), minY = Y1 - f(0.6) * (Y1 - Y0);
    el('circle', { cx: minX, cy: minY, r: 4, fill: C.accent2 }, svg);
    txt(svg, minX, minY - 12, '全局最小 ✓', { 'class': 't-label', 'text-anchor': 'middle', fill: C.accent2, 'font-size': '13px' });
    // 轨迹点 + 球
    var trail = el('g', {}, svg);
    var ball = el('circle', { r: 8, fill: C.accent, stroke: '#fff', 'stroke-width': 2 }, svg);
    var arrow = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2, opacity: 0 }, svg);
    function toXY(x) { return [X0 + x * (X1 - X0), Y1 - f(x) * (Y1 - Y0)]; }
    var status = document.getElementById('status-gd');
    var STEP = 950, TAIL = 3200, LOOP = (xs.length - 1) * STEP + TAIL, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var k = Math.min(xs.length - 2, Math.floor(t / STEP));
      var p = Math.min(1, (t - k * STEP) / STEP);
      var ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var x = xs[k] + (xs[k + 1] - xs[k]) * ease;
      var xy = toXY(x);
      ball.setAttribute('cx', xy[0]); ball.setAttribute('cy', xy[1]);
      // 轨迹点
      while (trail.childNodes.length < k) {
        var done = toXY(xs[trail.childNodes.length]);
        el('circle', { cx: done[0], cy: done[1], r: 4, fill: C.accent, opacity: 0.35 }, trail);
      }
      // 方向箭头
      var g = numericD(f, xs[k]);
      if (Math.abs(g) > 0.02 && p < 0.7) {
        var dir = -Math.sign(g);
        var a1 = toXY(xs[k]), a2 = toXY(xs[k] + dir * 0.09);
        arrow.setAttribute('d', 'M ' + a1[0] + ' ' + (a1[1] - 14) + ' L ' + (a2[0]) + ' ' + (a2[1] - 14));
        arrow.setAttribute('opacity', 1);
        arrow.setAttribute('marker-end', 'url(#gdArrow)');
      } else arrow.setAttribute('opacity', 0);
      if (k >= xs.length - 2 && p >= 1) {
        status.innerHTML = '<b class="ok">✓ 收敛</b>：导数 ≈ 0，几乎不再移动 —— 收敛到全局最小值。<b class="ok">凸问题对初值不敏感</b>，从任何初值出发结果都一样';
      } else {
        status.innerHTML = '第 ' + (k + 1) + ' 步：<span class="mono">x = ' + x.toFixed(3) + '</span>，f\'(x) = ' + g.toFixed(2) +
          (g < 0 ? '（为负 → 往正方向走）' : '（为正 → 往回走）') + '，步长 ∝ |f\'| = ' + Math.abs(g).toFixed(2);
      }
      requestAnimationFrame(frame);
    }
    var defs = el('defs', {}, svg);
    var mk = el('marker', { id: 'gdArrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.warn }, mk);
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="gd"]').addEventListener('click', function () { start = null; trail.innerHTML = ''; });
  })();

  /* ========== 动图 2：初值敏感 ========== */
  (function () {
    var svg = document.getElementById('svg-multi');
    if (!svg) return;
    var X0 = 70, X1 = 850, Y0 = 40, Y1 = 250;
    function G(x, c, s, D) { return D * Math.exp(-Math.pow((x - c) / s, 2)); }
    var f = function (x) { return 1 - G(x, 0.26, 0.18, 0.5) - G(x, 0.76, 0.18, 0.8); };
    el('line', { x1: X0, y1: Y1 + 8, x2: X1, y2: Y1 + 8, stroke: C.muted, 'stroke-width': 1.5 }, svg);
    drawCurve(svg, f, X0, X1, Y0, Y1, C.ink, 2.5);
    // 两个井标注
    function toXY(x) { return [X0 + x * (X1 - X0), Y1 - f(x) * (Y1 - Y0)]; }
    var wl = toXY(0.26), wr = toXY(0.76);
    el('circle', { cx: wl[0], cy: wl[1], r: 4, fill: C.amber }, svg);
    txt(svg, wl[0], wl[1] + 22, '局部极小 ✗', { 'class': 't-label', 'text-anchor': 'middle', fill: C.amber, 'font-size': '13px' });
    el('circle', { cx: wr[0], cy: wr[1], r: 4, fill: C.accent2 }, svg);
    txt(svg, wr[0], wr[1] + 22, '全局最小 ✓', { 'class': 't-label', 'text-anchor': 'middle', fill: C.accent2, 'font-size': '13px' });
    // 两个球
    var xs1 = gdIters(f, 0.10, 0.02, 40, 0.02);
    var xs2 = gdIters(f, 0.93, 0.02, 40, 0.02);
    var b1 = el('circle', { r: 8, fill: C.amber, stroke: '#fff', 'stroke-width': 2 }, svg);
    var b2 = el('circle', { r: 8, fill: C.accent2, stroke: '#fff', 'stroke-width': 2 }, svg);
    txt(svg, X0 - 14, Y1 - f(0.10) * (Y1 - Y0), 'x₀', { 'class': 't-mono', fill: C.amber, 'font-family': MONO, 'text-anchor': 'end' });
    txt(svg, X0 - 14, Y1 - f(0.93) * (Y1 - Y0), 'x₀\'', { 'class': 't-mono', fill: C.accent2, 'font-family': MONO, 'text-anchor': 'end' });
    txt(svg, 40, 22, '同一个函数、同一个梯度下降法，只差一个初值', { 'class': 't-label', 'font-size': '13px' });

    var status = document.getElementById('status-multi');
    var nSteps = Math.max(xs1.length, xs2.length);
    var STEP = 850, TAIL = 3600, LOOP = nSteps * STEP + TAIL, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var k = Math.min(nSteps - 1, Math.floor(t / STEP));
      var p = Math.min(1, (t - k * STEP) / STEP);
      function pos(xs) {
        var i = Math.min(xs.length - 2, k);
        var q = (k >= xs.length - 1) ? 1 : p;
        var x = xs[i] + (xs[i + 1] - xs[i]) * q;
        return toXY(x);
      }
      var p1 = pos(xs1), p2 = pos(xs2);
      b1.setAttribute('cx', p1[0]); b1.setAttribute('cy', p1[1]);
      b2.setAttribute('cx', p2[0]); b2.setAttribute('cy', p2[1]);
      if (t > nSteps * STEP) {
        status.innerHTML = '<b class="bad">x₀ 收敛到局部极小 ✗</b>（错过全局最优）&nbsp;&nbsp;|&nbsp;&nbsp;<b class="ok">x₀\' 收敛到全局最小 ✓</b> —— 初值选得好是运气，选不好是事故';
      } else {
        status.innerHTML = '迭代中：x₀ = ' + (xs1[Math.min(xs1.length - 1, k + 1)]).toFixed(2) + ' → 局部谷&nbsp;&nbsp;|&nbsp;&nbsp;x₀\' = ' + (xs2[Math.min(xs2.length - 1, k + 1)]).toFixed(2) + ' → 右谷';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="multi"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 动图 3：避障约束非凸 ========== */
  (function () {
    var svg = document.getElementById('svg-avoid');
    if (!svg) return;
    // 场景面板
    var SC = { x: 30, y: 60, w: 520, h: 250 };
    var SP = { x: 590, y: 60, w: 275, h: 250 }; // 1D 空间面板
    var scene = el('g', {}, svg);
    var panel = el('g', { opacity: 0 }, svg);
    var concl = el('g', { opacity: 0 }, svg);

    // ---- 场景通用：路面 ----
    function road(g) {
      el('rect', { x: SC.x, y: SC.y, width: SC.w, height: SC.h, rx: 12, fill: 'rgba(37,99,235,0.03)', stroke: C.rule, 'stroke-dasharray': '4 4' }, g);
      el('rect', { x: SC.x + 20, y: SC.y + 90, width: SC.w - 40, height: 70, rx: 8, fill: 'rgba(91,107,130,0.07)', stroke: C.rule }, g);
    }
    function car(g, x, y) {
      el('rect', { x: x - 22, y: y - 12, width: 44, height: 24, rx: 4, fill: C.accent }, g);
      txt(g, x, y + 5, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '12px', 'font-weight': '700' });
    }
    // 静态避障元素
    var sEls = el('g', { opacity: 0 }, scene);
    road(sEls);
    car(sEls, SC.x + 60, SC.y + 125);
    el('circle', { cx: SC.x + 260, cy: SC.y + 125, r: 16, fill: C.warn }, sEls);
    txt(sEls, SC.x + 260, SC.y + 108, '树（障碍物）', { 'class': 't-mut', 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px' });
    var upD = 'M ' + (SC.x + 60) + ' ' + (SC.y + 125) + ' C ' + (SC.x + 160) + ' ' + (SC.y + 60) + ', ' + (SC.x + 360) + ' ' + (SC.y + 60) + ', ' + (SC.x + 480) + ' ' + (SC.y + 125);
    var dnD = 'M ' + (SC.x + 60) + ' ' + (SC.y + 125) + ' C ' + (SC.x + 160) + ' ' + (SC.y + 190) + ', ' + (SC.x + 360) + ' ' + (SC.y + 190) + ', ' + (SC.x + 480) + ' ' + (SC.y + 125);
    var midD = 'M ' + (SC.x + 60) + ' ' + (SC.y + 125) + ' L ' + (SC.x + 480) + ' ' + (SC.y + 125);
    var upP = el('path', { d: upD, fill: 'none', stroke: C.purple, 'stroke-width': 2.5, opacity: 0 }, sEls);
    var dnP = el('path', { d: dnD, fill: 'none', stroke: C.purple, 'stroke-width': 2.5, opacity: 0 }, sEls);
    var midP = el('path', { d: midD, fill: 'none', stroke: C.accent2, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0 }, sEls);
    var upT = txt(sEls, SC.x + 265, SC.y + 48, '绕上 ✓ 满足避障', { 'class': 't-label', 'text-anchor': 'middle', fill: C.purple, 'font-size': '13px', opacity: 0 });
    var dnT = txt(sEls, SC.x + 265, SC.y + 205, '绕下 ✓ 满足避障', { 'class': 't-label', 'text-anchor': 'middle', fill: C.purple, 'font-size': '13px', opacity: 0 });
    var midT = txt(sEls, SC.x + 265, SC.y + 142, '(上+下)/2 ✗ 撞树', { 'class': 't-label', 'text-anchor': 'middle', fill: C.warn, 'font-size': '13px', opacity: 0 });

    // 1D 面板（横向偏移 l）
    (function () {
      el('rect', { x: SP.x, y: SP.y, width: SP.w, height: SP.h, rx: 12, fill: 'rgba(255,255,255,0.6)', stroke: C.rule }, panel);
      txt(panel, SP.x + SP.w / 2, SP.y + 24, '树所在位置的横向可行域', { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '13px' });
      var ax = SP.x + 60, ay = SP.y + 60, aw = 40, ah = 160;
      el('line', { x1: ax + aw / 2, y1: ay, x2: ax + aw / 2, y2: ay + ah, stroke: C.muted, 'stroke-width': 2 }, panel);
      txt(panel, ax + aw / 2, ay - 8, 'l（横向偏移）', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
      // 上段可行
      el('rect', { x: ax, y: ay + 8, width: aw, height: 44, fill: C.accent2, opacity: 0.45, rx: 4 }, panel);
      el('rect', { x: ax, y: ay + 108, width: aw, height: 44, fill: C.accent2, opacity: 0.45, rx: 4 }, panel);
      el('rect', { x: ax, y: ay + 56, width: aw, height: 48, fill: C.warn, opacity: 0.5, rx: 4 }, panel);
      txt(panel, ax + aw + 12, ay + 34, '绕上 ✓', { 'class': 't-mut', 'font-size': '12px' });
      txt(panel, ax + aw + 12, ay + 84, '撞树 ✗', { 'class': 't-mut', fill: C.warn, 'font-size': '12px' });
      txt(panel, ax + aw + 12, ay + 134, '绕下 ✓', { 'class': 't-mut', 'font-size': '12px' });
      txt(panel, ax + aw / 2, ay + ah + 30, '可行域中间有"洞"→ 破碎 → 非凸', { 'class': 't-label', 'text-anchor': 'middle', fill: C.warn, 'font-size': '13px' });
    })();

    // 动态避障（ST 图：x=时间，y=车的纵向位置）
    var dEls = el('g', { opacity: 0 }, scene);
    (function () {
      var PX = SC.x + 55, PY = SC.y + 40, PW = SC.w - 90, PH = SC.h - 70;
      el('rect', { x: SC.x, y: SC.y, width: SC.w, height: SC.h, rx: 12, fill: 'rgba(37,99,235,0.03)', stroke: C.rule, 'stroke-dasharray': '4 4' }, dEls);
      txt(dEls, SC.x + SC.w / 2, SC.y + 26, '动态避障：行人横穿（ST 图视角）', { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '13px' });
      txt(dEls, PX + PW / 2, PY + PH + 20, '时间 t →', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '12px' });
      txt(dEls, PX - 12, PY + PH / 2, '车位置 →', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '12px', transform: 'rotate(-90 ' + (PX - 12) + ' ' + (PY + PH / 2) + ')' });
      // 行人占据时空块
      var t1 = 0.45, t2 = 0.62, yc = 0.55, dy = 0.06;
      el('rect', { x: PX + t1 * PW, y: PY + (1 - yc - dy) * PH, width: (t2 - t1) * PW, height: 2 * dy * PH, fill: C.amber, opacity: 0.4, rx: 4 }, dEls);
      txt(dEls, PX + (t1 + t2) / 2 * PW, PY + (1 - yc) * PH + 4, '行人', { 'text-anchor': 'middle', fill: C.amber, 'font-size': '11px', 'font-weight': '700' });
      // 三条速度线
      function line(slope, color, dash) {
        var d = 'M ' + PX + ' ' + (PY + 0.97 * PH) + ' L ' + (PX + Math.min(1, 0.97 / slope) * PW) + ' ' + (PY + (0.97 - Math.min(0.97, slope)) * PH + (slope > 0.97 ? 0 : 0));
        return d;
      }
      function speedLine(slope) {
        // 起点 (t=0, s=0.97)，走到 s 或 t 边界
        var tEnd = 0.97 / slope;
        if (tEnd <= 1) return { d: 'M ' + PX + ' ' + (PY + 0.97 * PH) + ' L ' + (PX + tEnd * PW) + ' ' + (PY + 0 * PH), tc: tEnd };
        return { d: 'M ' + PX + ' ' + (PY + 0.97 * PH) + ' L ' + (PX + PW) + ' ' + (PY + (0.97 - slope) * PH), tc: 1 };
      }
      var fast = speedLine(1.4), mid = speedLine(0.82), slow = speedLine(0.55);
      el('path', { d: fast.d, fill: 'none', stroke: C.accent2, 'stroke-width': 2.5 }, dEls);
      el('path', { d: mid.d, fill: 'none', stroke: C.warn, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, dEls);
      el('path', { d: slow.d, fill: 'none', stroke: C.accent2, 'stroke-width': 2.5 }, dEls);
      // 到达行人带的时刻标记
      function crossX(slope) { return PX + (0.97 - yc) / slope * PW; }
      [[fast, 1.4, '车速快 ✓（先过）'], [mid, 0.82, '车速中 ✗ 正撞上'], [slow, 0.55, '车速慢 ✓（后过）']].forEach(function (it, i) {
        var cx = crossX(it[1]);
        var cy = PY + (1 - yc) * PH;
        el('circle', { cx: cx, cy: cy, r: 5, fill: i === 1 ? C.warn : C.accent2 }, dEls);
        txt(dEls, cx, cy - 12 + (i === 1 ? 26 : 0), it[2], { 'text-anchor': 'middle', fill: i === 1 ? C.warn : C.accent2, 'font-size': '12px', 'font-weight': '700' });
      });
    })();

    // 结论条
    el('rect', { x: 30, y: 330, width: 835, height: 52, rx: 10, fill: 'rgba(220,38,38,0.06)', stroke: C.warn, 'stroke-dasharray': '5 4' }, concl);
    txt(concl, 447, 352, '静态避障 + 动态避障：两条可行解的"均值"都不可行 ⇒ 约束空间破碎 ⇒ 非凸', { 'class': 't-label', 'text-anchor': 'middle', fill: C.warn, 'font-size': '14px' });
    txt(concl, 447, 372, '∴ 自动驾驶规划天然是一个非凸问题', { 'text-anchor': 'middle', fill: C.ink, 'font-size': '13px', 'font-weight': '700' });

    var status = document.getElementById('status-avoid');
    // 时间轴：场景元素逐步出现
    var TL = [
      { t: 0, d: 1600, f: function (p) { sEls.setAttribute('opacity', 1); upP.setAttribute('opacity', p); upT.setAttribute('opacity', p); } },
      { t: 1600, d: 1400, f: function (p) { dnP.setAttribute('opacity', p); dnT.setAttribute('opacity', p); } },
      { t: 3000, d: 1600, f: function (p) { midP.setAttribute('opacity', p); midT.setAttribute('opacity', p); panel.setAttribute('opacity', Math.min(1, p * 1.4)); } },
      { t: 4600, d: 2600, f: function () {} },
      { t: 7200, d: 1200, f: function (p) { var o = 1 - p; sEls.setAttribute('opacity', o); panel.setAttribute('opacity', o); dEls.setAttribute('opacity', p); } },
      { t: 8400, d: 3200, f: function () {} },
      { t: 11600, d: 1400, f: function (p) { concl.setAttribute('opacity', p); } },
      { t: 13000, d: 3200, f: function () {} }
    ];
    var LOOP = 16200, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      for (var i = 0; i < TL.length; i++) {
        var ph = TL[i];
        if (t >= ph.t && t < ph.t + ph.d) { ph.f((t - ph.t) / ph.d); break; }
        if (t >= ph.t + ph.d) ph.f(1);
      }
      if (t < 3000) status.innerHTML = '<b class="pp">静态避障</b>：前方一棵树 —— 绕上、绕下都是满足避障约束的可行轨迹';
      else if (t < 4600) status.innerHTML = '<b class="bad">中点检验</b>：(绕上 + 绕下)/2 = 中间直线 → 撞树！两条可行解的均值不可行';
      else if (t < 7200) status.innerHTML = '横向可行域：上 ✓、下 ✓、中间 ✗ —— <b class="bad">破碎的空间，非凸</b>';
      else if (t < 11600) status.innerHTML = '<b class="pp">动态避障</b>（ST 图视角）：车速快先过 ✓、车速慢后过 ✓，中间速度正好撞上行人 ✗';
      else status.innerHTML = '<b class="bad">结论：避障约束空间非凸 → 规划天然是非凸问题</b>，这正是规划算法难做的第一座大山';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="avoid"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 动图 4：采样粗解 + 迭代精解 ========== */
  (function () {
    var svg = document.getElementById('svg-dp');
    if (!svg) return;
    var X0 = 60, X1 = 850, Y0 = 44, Y1 = 250;
    function G(x, c, s, D) { return D * Math.exp(-Math.pow((x - c) / s, 2)); }
    var f = function (x) { return 1 - G(x, 0.2, 0.14, 0.5) - G(x, 0.52, 0.13, 0.62) - G(x, 0.82, 0.15, 0.8); };
    el('line', { x1: X0, y1: Y1 + 8, x2: X1, y2: Y1 + 8, stroke: C.muted, 'stroke-width': 1.5 }, svg);
    drawCurve(svg, f, X0, X1, Y0, Y1, C.ink, 2.5);
    function toXY(x) { return [X0 + x * (X1 - X0), Y1 - f(x) * (Y1 - Y0)]; }
    txt(svg, 40, 24, '非凸：三个"谷"，最深在右', { 'class': 't-label', 'font-size': '13px' });
    txt(svg, toXY(0.82)[0], toXY(0.82)[1] + 22, '全局最小', { 'class': 't-mut', 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px' });

    var sampleXs = [0.08, 0.3, 0.5, 0.66, 0.78, 0.93];
    var dots = el('g', {}, svg);
    var ring = el('circle', { r: 10, fill: 'none', stroke: C.amber, 'stroke-width': 2.5, opacity: 0 }, svg);
    var ball = el('circle', { r: 8, fill: C.accent, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg);
    var ringT = txt(svg, 0, 0, '粗解（离散空间最优）', { 'class': 't-label', fill: C.amber, 'font-size': '13px', opacity: 0, 'text-anchor': 'middle' });
    var xs = gdIters(f, 0.78, 0.02, 40, 0.02);

    var status = document.getElementById('status-dp');
    var S1 = 700, n = sampleXs.length;
    var T1 = n * S1;               // 撒点
    var T2 = T1 + 1600;            // 选粗解
    var nSteps = xs.length - 1;
    var S3 = 750;
    var T3 = T2 + 1200 + nSteps * S3; // 迭代
    var T4 = T3 + 4200;            // 结尾点评
    var LOOP = T4 + 1200, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      // 撒点
      var nShown = Math.min(n, Math.floor(t / S1) + (t >= T1 ? n : 0));
      while (dots.childNodes.length < nShown) {
        var i = dots.childNodes.length;
        var sx = sampleXs[i], xy = toXY(sx);
        el('circle', { cx: xy[0], cy: xy[1], r: 5, fill: C.warn, opacity: 0.85 }, dots);
        txt(dots, xy[0], xy[1] - 10, 'f(' + sx.toFixed(2) + ')=' + f(sx).toFixed(2), { 'text-anchor': 'middle', 'font-size': '10px', fill: C.muted });
      }
      // 粗解高亮
      var best = 0; sampleXs.forEach(function (sx, i2) { if (f(sx) < f(sampleXs[best])) best = i2; });
      var bxy = toXY(sampleXs[best]);
      if (t >= T1) {
        ring.setAttribute('cx', bxy[0]); ring.setAttribute('cy', bxy[1]); ring.setAttribute('opacity', 1);
        ringT.setAttribute('x', bxy[0]); ringT.setAttribute('y', bxy[1] + 26); ringT.setAttribute('opacity', 1);
      } else { ring.setAttribute('opacity', 0); ringT.setAttribute('opacity', 0); }
      // 迭代
      if (t >= T2 + 1200) {
        var tt = t - T2 - 1200;
        var k = Math.min(nSteps - 1, Math.floor(tt / S3));
        var p = Math.min(1, (tt - k * S3) / S3);
        var i3 = Math.min(xs.length - 2, k);
        var x = xs[i3] + (xs[i3 + 1] - xs[i3]) * p;
        var xy3 = toXY(x);
        ball.setAttribute('cx', xy3[0]); ball.setAttribute('cy', xy3[1]); ball.setAttribute('opacity', 1);
      }
      if (t < T1) status.innerHTML = '<b class="pp">① 采样（撒点）</b>：随机在约束空间采一些离散的函数值 —— 像钓鱼前先撒饵';
      else if (t < T2) status.innerHTML = '<b style="color:' + C.amber + '">② 比大小</b>：比较采样点函数值，取最小的 —— x=' + sampleXs[best].toFixed(2) + ' 处最小';
      else if (t < T3) status.innerHTML = '<b style="color:' + C.amber + '">③ 粗解</b>：它本质是连续空间离散化后<b>离散约束空间的最优解</b>，作为迭代初值（base）';
      else if (t < T4) status.innerHTML = '<b class="ok">④ 迭代精解</b>：以粗解为初值梯度下降 → <b class="ok">最终解（全局最小 ✓）</b> —— 鱼竿下到鱼最多的地方';
      else status.innerHTML = '⚠️ 采样太少→最优谷可能没采到（局部最优）；采样太多→<b class="bad">维度灾难</b>（1维100点，2维1万，3维100万）';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="dp"]').addEventListener('click', function () { start = null; dots.innerHTML = ''; ball.setAttribute('opacity', 0); });
  })();
})();
