// assets/ct07.js — 第七讲：投影多值示意、匹配点法动图、Δs 交互卡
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
  function arrow(parent, id, color) {
    var mk = el('marker', { id: id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, parent);
    el('path', { d: 'M0 0 L10 5 L0 10 z', fill: color }, mk);
  }

  /* ================= 静态图：投影的唯一性/多值性 ================= */
  (function () {
    var svg = document.getElementById('svg-proj');
    if (!svg) return;
    /* 左：直线 */
    (function () {
      var ox = 20, oy = 200;
      el('line', { x1: ox, y1: oy, x2: ox + 240, y2: oy - 60, stroke: C.ink, 'stroke-width': 2.4 }, svg);
      var A = [ox + 90, oy - 150];
      el('circle', { cx: A[0], cy: A[1], r: 4.5, fill: C.warn }, svg);
      txt(svg, A[0] - 20, A[1] - 8, 'A', { 'font-size': 13, fill: C.warn, 'font-weight': 700 });
      var foot = [ox + 122, oy - 31];
      el('line', { x1: A[0], y1: A[1], x2: foot[0], y2: foot[1], stroke: C.accent, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, svg);
      el('rect', { x: foot[0] - 9, y: foot[1] - 4, width: 9, height: 9, fill: 'none', stroke: C.accent, 'stroke-width': 1.4, transform: 'rotate(' + 22.5 + ' ' + foot[0] + ' ' + foot[1] + ')' }, svg);
      el('circle', { cx: foot[0], cy: foot[1], r: 4, fill: C.accent2 }, svg);
      txt(svg, foot[0] + 10, foot[1] - 10, 'A′（唯一）', { 'font-size': 12, fill: C.accent2 });
      txt(svg, ox + 8, oy + 24, '直线：投影唯一', { 'font-size': 12, fill: C.ink });
    })();
    /* 中：圆 */
    (function () {
      var cx = 450, cy = 128, R = 78;
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, svg);
      var A = [cx + 6, cy + 30];
      el('circle', { cx: A[0], cy: A[1], r: 4.5, fill: C.warn }, svg);
      txt(svg, A[0] + 8, A[1] + 14, 'A', { 'font-size': 13, fill: C.warn, 'font-weight': 700 });
      [130, 95, 60].forEach(function (ang) {
        var f = [cx + R * Math.cos(ang * Math.PI / 180), cy - R * Math.sin(ang * Math.PI / 180)];
        el('line', { x1: A[0], y1: A[1], x2: f[0], y2: f[1], stroke: C.accent, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, svg);
        el('circle', { cx: f[0], cy: f[1], r: 3.6, fill: C.accent2 }, svg);
      });
      txt(svg, cx - 70, cy + R + 26, '圆：处处"垂直"，多值', { 'font-size': 12, fill: C.ink });
    })();
    /* 右：椭圆 */
    (function () {
      var cx = 740, cy = 128, rx = 105, ry = 62;
      el('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: 'none', stroke: C.ink, 'stroke-width': 2.4 }, svg);
      var A = [cx - 12, cy + 26];
      el('circle', { cx: A[0], cy: A[1], r: 4.5, fill: C.warn }, svg);
      txt(svg, A[0] + 10, A[1] + 14, 'A', { 'font-size': 13, fill: C.warn, 'font-weight': 700 });
      [218, 322].forEach(function (ang) {
        var f = [cx + rx * Math.cos(ang * Math.PI / 180), cy - ry * Math.sin(ang * Math.PI / 180)];
        el('line', { x1: A[0], y1: A[1], x2: f[0], y2: f[1], stroke: C.accent, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, svg);
        el('circle', { cx: f[0], cy: f[1], r: 3.6, fill: C.accent2 }, svg);
      });
      txt(svg, cx - 92, cy + ry + 26, '椭圆：多条法线通过，多值', { 'font-size': 12, fill: C.ink });
    })();
  })();

  /* ================= 动图：匹配点法 ================= */
  (function () {
    var svg = document.getElementById('svg-match');
    if (!svg) return;
    var defs = el('defs', {}, svg);
    arrow(defs, 'ah7-blue', C.accent); arrow(defs, 'ah7-green', C.accent2);
    arrow(defs, 'ah7-gray', C.muted); arrow(defs, 'ah7-red', C.warn);

    var R = 50, kap = 1 / R, dsSample = 2.0, NPTS = 30;
    var off = 0.3, Vx = 15;
    var S = 12.2, OX = 44, OY = 392;
    function sx(X) { return OX + X * S; }
    function sy(Y) { return OY - Y * S; }
    function ptAt(s) { var q = s / R; return [R * Math.sin(q), R - R * Math.cos(q), q]; }
    var ARC_LEN = (NPTS - 1) * dsSample;

    var pts = [];
    for (var i = 0; i < NPTS; i++) {
      var p3 = ptAt(i * dsSample);
      pts.push({ x: p3[0], y: p3[1], th: p3[2], s: i * dsSample });
      var sp = [sx(p3[0]), sy(p3[1])];
      el('circle', { cx: sp[0], cy: sp[1], r: 2.6, fill: C.muted, opacity: 0.85 }, svg);
      el('line', { x1: sp[0] - 6 * Math.cos(p3[2]), y1: sp[1] + 6 * Math.sin(p3[2]), x2: sp[0] + 6 * Math.cos(p3[2]), y2: sp[1] - 6 * Math.sin(p3[2]), stroke: C.rule, 'stroke-width': 1.6 }, svg);
    }
    txt(svg, sx(pts[0].x) - 4, sy(pts[0].y) + 20, '离散参考线 Δs=2m', { 'font-size': 12, fill: C.muted });
    txt(svg, 42, 108, '蓝车：横偏 0.3m 沿弧前进', { 'font-size': 12, fill: C.accent });
    /* 图例（右上） */
    var leg = [[C.warn, '匹配点（最近点）'], [C.accent2, '投影点（解析真值）'], [C.muted, 'θᵣ=θₘ（Apollo）'], [C.accent, 'θᵣ=θₘ+κₘ·e_s（老王）']];
    leg.forEach(function (item, i) {
      el('circle', { cx: 610, cy: 30 + i * 17, r: 4, fill: item[0] }, svg);
      txt(svg, 622, 34 + i * 17, item[1], { 'font-size': 11.5, fill: C.ink });
    });

    var matchDot = el('circle', { r: 6, fill: 'none', stroke: C.warn, 'stroke-width': 2.4 }, svg);
    var matchDot2 = el('circle', { r: 3.4, fill: C.warn }, svg);
    var projDot = el('circle', { r: 3.6, fill: C.accent2 }, svg);
    var edSeg = el('line', { stroke: C.purple, 'stroke-width': 2.6 }, svg);
    var esSeg = el('line', { stroke: C.ink, 'stroke-width': 2.2 }, svg);
    var edLbl = txt(svg, 0, 0, '', { 'font-size': 11.5, fill: C.purple, 'font-weight': 700 });
    var esLbl = txt(svg, 0, 0, '', { 'font-size': 11.5, fill: C.ink, 'font-weight': 700 });
    var arApollo = el('line', { stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#ah7-gray)' }, svg);
    var arWang = el('line', { stroke: C.accent, 'stroke-width': 2, 'marker-end': 'url(#ah7-blue)' }, svg);
    var arTrue = el('line', { stroke: C.accent2, 'stroke-width': 2, 'marker-end': 'url(#ah7-green)' }, svg);
    var carG = el('g', {}, svg);
    el('rect', { x: -10, y: -5.5, width: 20, height: 11, rx: 2.5, fill: 'rgba(37,99,235,0.16)', stroke: C.accent, 'stroke-width': 1.8 }, carG);

    var ro = txt(svg, OX, 424, '', { 'font-size': 13, fill: C.ink, 'font-family': MONO });
    var ro2 = txt(svg, OX, 444, '', { 'font-size': 12.3, fill: C.muted, 'font-family': MONO });

    /* 右下：θᵣ 误差双曲线 */
    var CX = 560, CW = 316, CY = 130, CH = 250;
    el('rect', { x: CX, y: CY, width: CW, height: CH, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, CY - 8, 'θᵣ 估计误差：Apollo（灰）vs 老王（蓝）', { 'font-size': 12, fill: C.ink });
    var eMin = -1.35, eMax = 1.35;
    function dxp(t) { return CX + t / 2.0 * CW; }
    function eyp(e) { return CY + (eMax - e) / (eMax - eMin) * CH; }
    [1.15, 0, -1.15].forEach(function (e) {
      el('line', { x1: CX, y1: eyp(e), x2: CX + CW, y2: eyp(e), stroke: C.rule, 'stroke-width': 1 }, svg);
      txt(svg, CX - 6, eyp(e) + 4, e + '°', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    txt(svg, CX + CW / 2, CY + CH + 16, 't / s', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle' });
    var apPts = [], waPts = [];
    var apPath = el('path', { fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    var waPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.2 }, svg);
    txt(svg, CX + 12, CY + 18, '— Apollo：κ·e_s 锯齿', { 'font-size': 11, fill: C.muted });
    txt(svg, CX + 12, CY + 34, '— 老王：贴零（≤0.007°）', { 'font-size': 11, fill: C.accent });

    var TEND = 2.0, h = 0.004;
    var start = null, s_car, done;
    function reset() { s_car = 6.0; apPts.length = 0; waPts.length = 0; apPath.setAttribute('d', ''); waPath.setAttribute('d', ''); done = false; }
    function carPos(s) {
      var pc = ptAt(s);
      var nxm = Math.sin(pc[2]), nym = Math.cos(pc[2]);   // 外法向 = (sin, −cos)?? 圆心在 (0,R)：外向 = (sin, −cos)
      return [pc[0] + off * Math.sin(pc[2]), pc[1] - off * Math.cos(pc[2]), pc[2]];
    }
    function computeFrame(t) {
      var c = carPos(s_car);
      /* 匹配点：最近点 */
      var bi = -1, bd = 1e18;
      for (var i = 0; i < NPTS; i++) {
        var d2 = (c[0] - pts[i].x) * (c[0] - pts[i].x) + (c[1] - pts[i].y) * (c[1] - pts[i].y);
        if (d2 < bd) { bd = d2; bi = i; }
      }
      var mp = pts[bi];
      var txm = Math.cos(mp.th), tym = Math.sin(mp.th);
      var nxm = -Math.sin(mp.th), nym = Math.cos(mp.th);
      var ed = (c[0] - mp.x) * nxm + (c[1] - mp.y) * nym;
      var es = (c[0] - mp.x) * txm + (c[1] - mp.y) * tym;
      var thr_wang = mp.th + kap * es;
      var thr_true = s_car / R;                       // 投影点切向角（圆弧解析）
      var err_apollo = (mp.th - thr_true) * 180 / Math.PI;
      var err_wang = (thr_wang - thr_true) * 180 / Math.PI;
      /* 绘制 */
      var mpS = [sx(mp.x), sy(mp.y)];
      matchDot.setAttribute('cx', mpS[0]); matchDot.setAttribute('cy', mpS[1]);
      matchDot2.setAttribute('cx', mpS[0]); matchDot2.setAttribute('cy', mpS[1]);
      var proj = ptAt(s_car);
      var prS = [sx(proj[0]), sy(proj[1])];
      projDot.setAttribute('cx', prS[0]); projDot.setAttribute('cy', prS[1]);
      var carS = [sx(c[0]), sy(c[1])];
      edSeg.setAttribute('x1', prS[0]); edSeg.setAttribute('y1', prS[1]);
      edSeg.setAttribute('x2', carS[0]); edSeg.setAttribute('y2', carS[1]);
      esSeg.setAttribute('x1', mpS[0]); esSeg.setAttribute('y1', mpS[1]);
      esSeg.setAttribute('x2', prS[0]); esSeg.setAttribute('y2', prS[1]);
      edLbl.setAttribute('x', (prS[0] + carS[0]) / 2 + 6); edLbl.setAttribute('y', (prS[1] + carS[1]) / 2);
      edLbl.textContent = 'e_d';
      esLbl.setAttribute('x', (mpS[0] + prS[0]) / 2 - 4); esLbl.setAttribute('y', (mpS[1] + prS[1]) / 2 - 8);
      esLbl.textContent = 'e_s';
      var alen = 26;
      [arApollo, arWang, arTrue].forEach(function (arr, idx) {
        var th = idx === 0 ? mp.th : (idx === 1 ? thr_wang : thr_true);
        arr.setAttribute('x1', prS[0]); arr.setAttribute('y1', prS[1]);
        arr.setAttribute('x2', prS[0] + alen * Math.cos(th)); arr.setAttribute('y2', prS[1] - alen * Math.sin(th));
      });
      carG.setAttribute('transform', 'translate(' + carS[0] + ',' + carS[1] + ') rotate(' + (-(c[2]) * 180 / Math.PI) + ')');
      ro.textContent = 't=' + t.toFixed(2) + 's  e_d=' + ed.toFixed(2) + 'm  e_s=' + es.toFixed(2) + 'm';
      ro2.textContent = 'θᵣ误差: Apollo=' + err_apollo.toFixed(3) + '°  老王=' + err_wang.toFixed(4) + '°';
      var st = document.getElementById('status-match');
      if (st) st.textContent = done ? 'Apollo 误差呈 κ·e_s 锯齿（±1.15°），老王法贴零——改进 170 倍' : '仿真中…';
      apPath.setAttribute('d', pathD(apPts));
      waPath.setAttribute('d', pathD(waPts));
    }
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / 1000 * 0.25, TEND);
      while (apPts.length < Math.floor(t / h) + 1) {
        var tm = apPts.length * h;
        var c = carPos(s_car);
        var bi = -1, bd = 1e18;
        for (var i = 0; i < NPTS; i++) {
          var d2 = (c[0] - pts[i].x) * (c[0] - pts[i].x) + (c[1] - pts[i].y) * (c[1] - pts[i].y);
          if (d2 < bd) { bd = d2; bi = i; }
        }
        var mp = pts[bi];
        var es = (c[0] - mp.x) * Math.cos(mp.th) + (c[1] - mp.y) * Math.sin(mp.th);
        var thr_true = s_car / R;
        apPts.push([dxp(tm), eyp((mp.th - thr_true) * 180 / Math.PI)]);
        waPts.push([dxp(tm), eyp((mp.th + kap * es - thr_true) * 180 / Math.PI)]);
      }
      computeFrame(t);
      if (t < TEND) { s_car = 6.0 + Vx * t; requestAnimationFrame(frame); }
      else { done = true; s_car = 6.0 + Vx * TEND; computeFrame(TEND); }
    }
    reset();
    requestAnimationFrame(frame);
    var btn = document.querySelector('[data-replay="match"]');
    if (btn) btn.addEventListener('click', function () { reset(); start = null; requestAnimationFrame(frame); });
  })();

  /* ================= 交互卡：Δs 的影响 ================= */
  (function () {
    var dEl = document.getElementById('ds-range'), rEl = document.getElementById('ds-r');
    if (!dEl) return;
    var OFF = 0.3;
    function upd() {
      var ds = +dEl.value, R = +rEl.value, kap = 1 / R;
      document.getElementById('ds-sv').textContent = 'Δs = ' + ds.toFixed(1) + ' m';
      document.getElementById('ds-rv').textContent = 'R = ' + R + ' m';
      function deg(x) { return (x * 180 / Math.PI).toFixed(3) + '°'; }
      var apollo = kap * ds / 2;
      var wang = OFF * ds / (2 * R * R);            // ≈ κ·(off·Δs/2/R)：横偏耦合的弦修正
      var ratio = wang > 0 ? apollo / wang : 0;
      var tableErr = -5 * ds * ds / (R * R);        // 120m 弧弦累加 ≈ −5Δs²/R² (m)
      document.getElementById('ds-apollo').textContent = deg(apollo) + '（±锯齿）';
      document.getElementById('ds-wang').textContent = deg(wang);
      document.getElementById('ds-ratio').textContent = ratio > 100 ? Math.round(ratio) + ' 倍' : ratio.toFixed(1) + ' 倍';
      document.getElementById('ds-table').textContent = (tableErr * 100).toFixed(2) + ' cm（120m 弧）';
      document.getElementById('ds-msg').textContent = 'Δs 越小 Apollo 法越好，但代价是规划点更密；老王法误差 ∝ off·Δs/R²，两者都随 Δs 减小——而老王法始终小 ' + (ratio > 100 ? Math.round(ratio) : ratio.toFixed(1)) + ' 倍以上。R 越大（弯越缓）两者都变小。';
    }
    dEl.addEventListener('input', upd);
    rEl.addEventListener('input', upd);
    upd();
  })();
})();
