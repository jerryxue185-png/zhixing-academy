// assets/frenet.js — 第一章第三节(上)动图：龙格现象 + Frenet 基向量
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

  /* ========== 动图 1：龙格现象 ========== */
  (function () {
    var svg = document.getElementById('svg-runge');
    if (!svg) return;
    var X0 = 80, X1 = 860, YB = 262, YT = 30; // 绘图区
    function f(x) { return 1 / (1 + 25 * x * x); }
    function toXY(x) { return [X0 + (x + 1) / 2 * (X1 - X0), YB - f(x) * (YB - YT)]; }
    // 坐标轴
    el('line', { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.muted, 'stroke-width': 1.5 }, svg);
    el('line', { x1: X0, y1: YB, x2: X0, y2: YT - 8, stroke: C.muted, 'stroke-width': 1.5 }, svg);
    txt(svg, X1 - 4, YB + 20, 'x', { 'class': 't-mut', 'text-anchor': 'end' });
    txt(svg, X0 - 12, YT, 'y', { 'class': 't-mut' });
    txt(svg, X0 + 30, YB - 10, 'y = 1/(25x² + 1)', { 'class': 't-mut', fill: C.accent2 });
    // 原函数
    var fnPts = [];
    for (var i = 0; i <= 240; i++) { var x = -1 + 2 * i / 240; fnPts.push(toXY(x)); }
    var fnPath = el('path', { d: pathD(fnPts), fill: 'none', stroke: C.accent2, 'stroke-width': 2.5 }, svg);
    fnPath.setAttribute('stroke-dasharray', fnPath.getTotalLength());
    fnPath.setAttribute('stroke-dashoffset', fnPath.getTotalLength());
    // 9 个等距节点
    var nodes = [];
    for (var j = 0; j <= 8; j++) nodes.push(-1 + j * 0.25);
    // 拉格朗日插值
    function lagrange(x) {
      var s = 0;
      for (var a = 0; a < nodes.length; a++) {
        var term = f(nodes[a]);
        for (var b = 0; b < nodes.length; b++) {
          if (b === a) continue;
          term *= (x - nodes[b]) / (nodes[a] - nodes[b]);
        }
        s += term;
      }
      return s;
    }
    var polyPts = [];
    var ymin = 0, ymax = 0;
    for (var i2 = 0; i2 <= 260; i2++) {
      var x2 = -1 + 2 * i2 / 260;
      var yv = lagrange(x2);
      polyPts.push([X0 + (x2 + 1) / 2 * (X1 - X0), YB - Math.max(-0.9, Math.min(1.9, yv)) * (YB - YT) * 0.72 - (YB - YT) * 0.28]);
      ymin = Math.min(ymin, yv); ymax = Math.max(ymax, yv);
    }
    var polyPath = el('path', { d: pathD(polyPts), fill: 'none', stroke: C.accent, 'stroke-width': 2.2, 'stroke-dasharray': '7 5' }, svg);
    polyPath.setAttribute('opacity', 0);
    // 节点组
    var dotsG = el('g', {}, svg);
    // 震荡标注
    var oscG = el('g', { opacity: 0 }, svg);
    el('rect', { x: X0, y: YT - 6, width: (X1 - X0) * 0.16, height: YB - YT + 12, fill: C.amber, opacity: 0.12, rx: 8 }, oscG);
    el('rect', { x: X1 - (X1 - X0) * 0.16, y: YT - 6, width: (X1 - X0) * 0.16, height: YB - YT + 12, fill: C.amber, opacity: 0.12, rx: 8 }, oscG);
    txt(oscG, X0 + (X1 - X0) * 0.08, YT + 16, '震荡！', { 'class': 't-label', 'text-anchor': 'middle', fill: C.amber, 'font-size': '14px' });
    txt(oscG, X1 - (X1 - X0) * 0.08, YT + 16, '震荡！', { 'class': 't-label', 'text-anchor': 'middle', fill: C.amber, 'font-size': '14px' });
    txt(svg, X1, 22, '8 次插值多项式 vs 原函数', { 'class': 't-mono', 'text-anchor': 'end', fill: C.accent, 'font-family': MONO, 'font-size': '12px' });

    var status = document.getElementById('status-runge');
    var P1 = 1300, P2 = 1900, P3 = 2600, P4 = 2800, LOOP = P1 + P2 + P3 + P4, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      if (t < P1) {
        var p = t / P1;
        fnPath.setAttribute('stroke-dashoffset', fnPath.getTotalLength() * (1 - p));
        status.innerHTML = '<b class="ok">原函数</b>：处处光滑，两个"峰肩"位于区间中部';
      } else if (t < P1 + P2) {
        var n2 = Math.min(9, Math.floor((t - P1) / P2 * 9) + 1);
        while (dotsG.childNodes.length < n2) {
          var idx = dotsG.childNodes.length, xy = toXY(nodes[idx]);
          el('circle', { cx: xy[0], cy: xy[1], r: 5, fill: C.warn }, dotsG);
        }
        status.innerHTML = '<b style="color:' + C.warn + '">采样</b>：在 [-1, 1] 上等距取 9 个点（想当然：次数越高拟合越好）';
      } else if (t < P1 + P2 + P3) {
        var p3 = (t - P1 - P2) / P3;
        polyPath.setAttribute('opacity', 1);
        polyPath.setAttribute('stroke-dashoffset', polyPath.getTotalLength() * (1 - p3));
        status.innerHTML = '<b class="pp">高次插值</b>：过全部 9 个节点的 8 次多项式 —— 节点处完美贴合，节点之间……';
      } else {
        oscG.setAttribute('opacity', 1);
        status.innerHTML = '<b class="bad">龙格现象</b>：区间两端剧烈震荡！次数越高震荡越猛 —— <b class="ok">结论：用分段低次多项式拟合</b>';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="runge"]').addEventListener('click', function () {
      start = null; dotsG.innerHTML = ''; oscG.setAttribute('opacity', 0); polyPath.setAttribute('opacity', 0);
    });
  })();

  /* ========== 动图 2：Frenet 基向量 ========== */
  (function () {
    var svg = document.getElementById('svg-frenet');
    if (!svg) return;
    var X0 = 60, X1 = 840, YC = 165;
    function cy(x) { return YC - 62 * Math.sin((x - X0) / (X1 - X0) * Math.PI * 2.2); }
    function cyd(x) { return -62 * Math.cos((x - X0) / (X1 - X0) * Math.PI * 2.2) * (Math.PI * 2.2 / (X1 - X0)); }
    // 曲线
    var pts = [];
    for (var i = 0; i <= 220; i++) { var x = X0 + i / 220 * (X1 - X0); pts.push([x, cy(x)]); }
    el('path', { d: pathD(pts), fill: 'none', stroke: C.ink, 'stroke-width': 3 }, svg);
    txt(svg, (X0 + X1) / 2, 40, '道路的几何（曲线）—— Frenet 坐标轴', { 'class': 't-label', 'text-anchor': 'middle' });
    // Cartesian 常向量（左下角）
    var OX = 90, OY = 292;
    el('path', { d: 'M ' + OX + ' ' + OY + ' L ' + (OX + 46) + ' ' + OY, stroke: C.muted, 'stroke-width': 2.5, fill: 'none' }, svg);
    el('path', { d: 'M ' + OX + ' ' + OY + ' L ' + OX + ' ' + (OY - 46), stroke: C.muted, 'stroke-width': 2.5, fill: 'none' }, svg);
    txt(svg, OX + 54, OY + 4, 'i', { 'class': 't-mono', fill: C.muted, 'font-size': '14px', 'font-family': MONO });
    txt(svg, OX - 4, OY - 52, 'j', { 'class': 't-mono', fill: C.muted, 'font-size': '14px', 'font-family': MONO });
    txt(svg, OX + 70, OY - 30, 'Cartesian 基向量：处处相同（常向量）', { 'class': 't-mut', 'font-size': '12px' });
    // Frenet 公式标注
    txt(svg, X1, 70, 'dτ/ds = k·n', { 'class': 't-mono', 'text-anchor': 'end', fill: C.purple, 'font-family': MONO, 'font-size': '14px' });
    txt(svg, X1, 92, 'dn/ds = −k·τ', { 'class': 't-mono', 'text-anchor': 'end', fill: C.purple, 'font-family': MONO, 'font-size': '14px' });
    // 运动点 + 基向量
    var pt = el('circle', { r: 7, fill: C.accent, stroke: '#fff', 'stroke-width': 2 }, svg);
    var tauA = el('g', {}, svg);
    var norA = el('g', {}, svg);
    var tauLine = el('line', { stroke: C.warn, 'stroke-width': 3 }, tauA);
    var tauHead = el('circle', { r: 3.5, fill: C.warn }, tauA);
    var norLine = el('line', { stroke: C.purple, 'stroke-width': 3 }, norA);
    var norHead = el('circle', { r: 3.5, fill: C.purple }, norA);
    txt(tauA, 0, 0, 'τ', { 'class': 't-mono', fill: C.warn, 'font-size': '14px', 'font-family': MONO });
    txt(norA, 0, 0, 'n', { 'class': 't-mono', fill: C.purple, 'font-size': '14px', 'font-family': MONO });
    // 轨迹尾迹（显示基向量旋转历史）
    var trail = el('g', { opacity: 0.35 }, svg);
    var lastTrail = 0;
    var status = document.getElementById('status-frenet');
    var T1 = 6500, HOLD = 2200, LOOP = T1 + HOLD, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var p = Math.min(1, t / T1);
      var x = X0 + 30 + p * (X1 - X0 - 60);
      var y = cy(x);
      pt.setAttribute('cx', x); pt.setAttribute('cy', y);
      var dy = cyd(x), m = Math.hypot(1, dy);
      var tx = 1 / m, ty = dy / m;           // 切向
      var nx = -ty, ny = tx;                 // 左法向
      var L = 62;
      tauLine.setAttribute('x1', x); tauLine.setAttribute('y1', y);
      tauLine.setAttribute('x2', x + tx * L); tauLine.setAttribute('y2', y + ty * L);
      tauHead.setAttribute('cx', x + tx * L); tauHead.setAttribute('cy', y + ty * L);
      var tl = tauA.childNodes[2]; tl.setAttribute('x', x + tx * L + 10); tl.setAttribute('y', y + ty * L + 5);
      norLine.setAttribute('x1', x); norLine.setAttribute('y1', y);
      norLine.setAttribute('x2', x + nx * L); norLine.setAttribute('y2', y + ny * L);
      norHead.setAttribute('cx', x + nx * L); norHead.setAttribute('cy', y + ny * L);
      var nl = norA.childNodes[2]; nl.setAttribute('x', x + nx * L + 10); nl.setAttribute('y', y + ny * L + 5);
      // 尾迹
      if (t - lastTrail > 380 && t < T1) {
        lastTrail = t;
        el('line', { x1: x, y1: y, x2: x + tx * 30, y2: y + ty * 30, stroke: C.warn, 'stroke-width': 1.5, opacity: 0.4 }, trail);
      }
      if (t >= T1) {
        status.innerHTML = '<b class="pp">τ 转过了一整圈</b>（看淡红色尾迹）→ dτ/ds ≠ 0，这正是 Frenet 公式要描述的事；而 i, j 从来不动 → di/dx = 0';
      } else {
        status.innerHTML = '点沿曲线运动：<b class="bad">τ（切向）一路旋转</b>，<b class="pp">n（法向）跟着转</b> —— Frenet 基向量是位置的函数，不是常向量！';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="frenet"]').addEventListener('click', function () {
      start = null; lastTrail = 0; trail.innerHTML = '';
    });
  })();
})();
