// assets/frenet2.js — 第三节(下)动图：投影点匹配 + 以直代弧算 s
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
  // 通用参考线（正弦弧）
  function makeCurve(X0, X1, YC, AMP) {
    function y(x) { return YC - AMP * Math.sin((x - X0) / (X1 - X0) * Math.PI * 2.0 + 0.35); }
    function dy(x) { return -AMP * Math.cos((x - X0) / (X1 - X0) * Math.PI * 2.0 + 0.35) * (Math.PI * 2.0 / (X1 - X0)); }
    return { y: y, dy: dy };
  }

  /* ========== 动图 1：投影点匹配 ========== */
  (function () {
    var svg = document.getElementById('svg-proj');
    if (!svg) return;
    arrow(svg, C.warn, 'arW'); arrow(svg, C.accent2, 'arG'); arrow(svg, C.purple, 'arP');
    var X0 = 60, X1 = 850, cv = makeCurve(X0, X1, 245, 58);
    // 参考线
    var pts = [];
    for (var i = 0; i <= 200; i++) { var x = X0 + i / 200 * (X1 - X0); pts.push([x, cv.y(x)]); }
    el('path', { d: pathD(pts), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, svg);
    txt(svg, (X0 + X1) / 2, 30, 'reference line：离散点 + 每点的 (x, y, θ, k)', { 'class': 't-label', 'text-anchor': 'middle' });
    // 离散点 + 切向小线
    var disc = [];
    for (var j = 0; j <= 11; j++) {
      var dx = X0 + 20 + j / 11 * (X1 - X0 - 40);
      disc.push([dx, cv.y(dx)]);
    }
    var dotsG = el('g', {}, svg);
    disc.forEach(function (p) {
      el('circle', { cx: p[0], cy: p[1], r: 5, fill: C.ink }, dotsG);
      var ddy = cv.dy(p[0]), m = Math.hypot(1, ddy);
      el('line', { x1: p[0] - 14 / m, y1: p[1] - ddy / m * 14 / m, x2: p[0] + 14 / m, y2: p[1] + ddy / m * 14 / m, stroke: C.muted, 'stroke-width': 1.5, opacity: 0.6 }, dotsG);
    });
    // 车
    var CAR = { x: 470, y: 96 };
    el('rect', { x: CAR.x - 20, y: CAR.y - 12, width: 40, height: 24, rx: 4, fill: C.accent }, svg);
    txt(svg, CAR.x, CAR.y + 5, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '12px', 'font-weight': '700' });
    // 匹配点（离车最近的离散点）
    var mi = 0, md = 1e9;
    disc.forEach(function (p, idx) { var d = Math.hypot(p[0] - CAR.x, p[1] - CAR.y); if (d < md) { md = d; mi = idx; } });
    var M = disc[mi];
    // 高亮圈
    var ring = el('circle', { cx: M[0], cy: M[1], r: 11, fill: 'none', stroke: C.amber, 'stroke-width': 3, opacity: 0 }, svg);
    txt(svg, M[0], M[1] - 24, '匹配点 (xₘ, yₘ, θₘ, kₘ)', { 'class': 't-label', 'text-anchor': 'middle', fill: C.amber, 'font-size': '13px', opacity: 0 });
    // 遍历虚线组
    var scanG = el('g', { opacity: 0 }, svg);
    // d 向量
    var dA = el('line', { x1: M[0], y1: M[1], x2: CAR.x, y2: CAR.y, stroke: C.warn, 'stroke-width': 3, 'marker-end': 'url(#arW)', opacity: 0 }, svg);
    txt(svg, (M[0] + CAR.x) / 2 + 14, (M[1] + CAR.y) / 2, 'd', { 'class': 't-mono', fill: C.warn, 'font-size': '16px', 'font-family': MONO, opacity: 0 });
    // τ 向量（匹配点切向）
    var tdy = cv.dy(M[0]), tm = Math.hypot(1, tdy);
    var tvx = 1 / tm, tvy = tdy / tm, TL = 90;
    var tA = el('line', { x1: M[0], y1: M[1], x2: M[0] + tvx * TL, y2: M[1] + tvy * TL, stroke: C.accent2, 'stroke-width': 3, 'marker-end': 'url(#arG)', opacity: 0 }, svg);
    txt(svg, M[0] + tvx * TL + 8, M[1] + tvy * TL + 4, 'τ', { 'class': 't-mono', fill: C.accent2, 'font-size': '16px', 'font-family': MONO, opacity: 0 });
    // 分量向量 (d·τ)·τ
    var dotDT = (CAR.x - M[0]) * tvx + (CAR.y - M[1]) * tvy;
    var compEnd = [M[0] + tvx * dotDT, M[1] + tvy * dotDT];
    var compA = el('line', { x1: M[0], y1: M[1], x2: compEnd[0], y2: compEnd[1], stroke: C.purple, 'stroke-width': 4, 'marker-end': 'url(#arP)', opacity: 0 }, svg);
    txt(svg, compEnd[0] - 14, compEnd[1] - 10, '(d·τ)·τ', { 'class': 't-mono', fill: C.purple, 'font-size': '13px', 'font-family': MONO, opacity: 0 });
    // 投影点
    var pr = el('circle', { cx: compEnd[0], cy: compEnd[1], r: 7, fill: C.warn, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg);
    txt(svg, compEnd[0], compEnd[1] + 26, '投影点 r_r', { 'class': 't-label', 'text-anchor': 'middle', fill: C.warn, 'font-size': '13px', opacity: 0 });
    // l 虚线（投影点 → 车）
    var lLine = el('line', { x1: compEnd[0], y1: compEnd[1], x2: CAR.x, y2: CAR.y, stroke: C.accent, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, svg);
    txt(svg, (compEnd[0] + CAR.x) / 2 + 30, (compEnd[1] + CAR.y) / 2, 'l（横向偏移）', { 'class': 't-mut', 'font-size': '12px', opacity: 0 });

    var status = document.getElementById('status-proj');
    var TL_ = [1500, 2900, 1200, 1500, 1700, 3400];
    var TT = [0]; TL_.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[6] + 800, start = null;
    function fade(e, o) { e.setAttribute('opacity', o); }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      if (t < TT[1]) {
        // 遍历
        var n = Math.min(disc.length, Math.floor((t - TT[0]) / TT[1] * disc.length * 2.2) + 1);
        scanG.innerHTML = '';
        for (var k = 0; k < n && k < disc.length; k++) {
          var p2 = disc[k];
          el('line', { x1: p2[0], y1: p2[1], x2: CAR.x, y2: CAR.y, stroke: C.muted, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: k === n - 1 ? 0.9 : 0.25 }, scanG);
        }
        scanG.setAttribute('opacity', 1);
        status.innerHTML = '<b>① 遍历离散点</b>：计算每个离散点与车的距离（虚线为当前正在计算的点）';
        fade(ring, 0); fade(dA, 0); fade(tA, 0); fade(compA, 0); fade(pr, 0); fade(lLine, 0);
        svg.querySelectorAll('[data-lab-m],[data-lab-d],[data-lab-t],[data-lab-c],[data-lab-r],[data-lab-l]').forEach(function (e) { fade(e, 0); });
      } else if (t < TT[2]) {
        scanG.setAttribute('opacity', 0);
        fade(ring, 1); svg.querySelector('[data-lab-m]').setAttribute('opacity', 1);
        status.innerHTML = '<b style="color:' + C.amber + '">② 匹配点</b>：距离最短的离散点——它是投影近似的基准';
      } else if (t < TT[3]) {
        fade(dA, 1); svg.querySelector('[data-lab-d]').setAttribute('opacity', 1);
        status.innerHTML = '<b class="bad">③ 构造向量</b>：d = 匹配点指向车；<b class="ok">τ = 匹配点处的单位切向量</b>';
        fade(tA, 1); svg.querySelector('[data-lab-t]').setAttribute('opacity', 1);
      } else if (t < TT[4]) {
        fade(compA, 1); svg.querySelector('[data-lab-c]').setAttribute('opacity', 1);
        status.innerHTML = '<b class="pp">④ 取分量</b>：d·τ 是 d 在切向上的分量大小，乘 τ 变成分量向量（紫色）';
      } else {
        fade(pr, 1); fade(lLine, 1); svg.querySelector('[data-lab-r]').setAttribute('opacity', 1); svg.querySelector('[data-lab-l]').setAttribute('opacity', 1);
        status.innerHTML = '<b class="ok">⑤ 投影点</b>：r_r = r_m + (d·τ)·τ；投影点到车的连线 ≈ 横向偏移 l。直线轴时为精确解，曲率小 + 点密时精度高';
      }
      requestAnimationFrame(frame);
    }
    // 给标签打标记
    svg.querySelectorAll('text').forEach(function (e) {
      var s = e.textContent;
      if (s.indexOf('匹配点') === 0) e.setAttribute('data-lab-m', 1);
      else if (s === 'd') e.setAttribute('data-lab-d', 1);
      else if (s === 'τ') e.setAttribute('data-lab-t', 1);
      else if (s === '(d·τ)·τ') e.setAttribute('data-lab-c', 1);
      else if (s.indexOf('投影点') === 0) e.setAttribute('data-lab-r', 1);
      else if (s.indexOf('横向偏移') === 0) e.setAttribute('data-lab-l', 1);
    });
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="proj"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 动图 2：以直代弧算 s ========== */
  (function () {
    var svg = document.getElementById('svg-sarc');
    if (!svg) return;
    var X0 = 60, X1 = 800, cv = makeCurve(X0, X1, 175, 42);
    var pts = [];
    for (var i = 0; i <= 200; i++) { var x = X0 + i / 200 * (X1 - X0); pts.push([x, cv.y(x)]); }
    el('path', { d: pathD(pts), fill: 'none', stroke: C.rule, 'stroke-width': 8, opacity: 0.5 }, svg);
    txt(svg, (X0 + X1) / 2, 30, '从 s = 0 开始，逐段累加直线长度（以直代弧）', { 'class': 't-label', 'text-anchor': 'middle' });
    // 离散点
    var disc = [];
    for (var j = 0; j <= 9; j++) { var dx = X0 + 25 + j / 9 * (X1 - X0 - 50); disc.push([dx, cv.y(dx)]); }
    disc.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 5, fill: C.ink }, svg); });
    // 投影点（第 7 段之后）
    var STOP = 7; // 累加到第 7 段
    // 累加线段
    var segG = el('g', {}, svg);
    var counter = txt(svg, 850, 60, 's = 0 m', { 'class': 't-mono', 'text-anchor': 'end', fill: C.accent, 'font-family': MONO, 'font-size': '20px' });
    var cum = [0];
    for (var k2 = 1; k2 <= STOP; k2++) {
      var d = Math.hypot(disc[k2][0] - disc[k2 - 1][0], disc[k2][1] - disc[k2 - 1][1]);
      cum.push(cum[k2 - 1] + d);
    }
    // 投影点标记（最后一段末端附近）
    var endPt = disc[STOP];
    var prDot = el('circle', { cx: endPt[0], cy: endPt[1], r: 7, fill: C.warn, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg);
    txt(svg, endPt[0], endPt[1] - 18, '投影点', { 'class': 't-label', 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px', opacity: 0 });
    txt(svg, 850, 84, '单位：像素 ≈ 米', { 'class': 't-mut', 'text-anchor': 'end', 'font-size': '11px' });

    var status = document.getElementById('status-sarc');
    var SEG = 700, TAIL = 3400, LOOP = STOP * SEG + TAIL, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var n = Math.min(STOP, Math.floor(t / SEG) + (t >= STOP * SEG ? STOP : 0));
      while (segG.childNodes.length / 2 < n) {
        var k3 = segG.childNodes.length / 2;
        var a = disc[k3], b = disc[k3 + 1];
        el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.accent2, 'stroke-width': 4 }, segG);
        el('circle', { cx: b[0], cy: b[1], r: 4, fill: C.accent2 }, segG);
      }
      if (t >= STOP * SEG) {
        prDot.setAttribute('opacity', 1); svg.querySelector('[data-stop]').setAttribute('opacity', 1);
        counter.textContent = 's = ' + cum[STOP].toFixed(1) + ' m';
        status.innerHTML = '<b class="ok">累加到投影点 → s</b>。点足够密时误差可忽略；公里级规划误差会累积。优点：简单 + <b class="ok">鲁棒</b>（参数微小变化不影响结果）';
      } else {
        var partial = cum[Math.min(n, STOP)];
        counter.textContent = 's = ' + partial.toFixed(1) + ' m';
        status.innerHTML = '<b>以直代弧</b>：第 ' + (n) + ' 段 —— 用折线长度近似弧长，逐段累加';
      }
      requestAnimationFrame(frame);
    }
    svg.querySelectorAll('text').forEach(function (e) { if (e.textContent === '投影点') e.setAttribute('data-stop', 1); });
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="sarc"]').addEventListener('click', function () { start = null; segG.innerHTML = ''; prDot.setAttribute('opacity', 0); svg.querySelector('[data-stop]').setAttribute('opacity', 0); });
  })();
})();
