// assets/ct04.js — 第四讲动图：Frenet 投影误差实时演化 + kd 交互卡 + e_φ 与航向误差示意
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
  function arrow(parent, id, color) {
    var mk = el('marker', { id: id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, parent);
    el('path', { d: 'M0 0 L10 5 L0 10 z', fill: color }, mk);
  }

  /* ================= 动图 1：Frenet 投影误差实时演化 ================= */
  (function () {
    var svg = document.getElementById('svg-errtrack');
    if (!svg) return;
    var defs = el('defs', {}, svg);
    arrow(defs, 'ah-blue', C.accent); arrow(defs, 'ah-purple', C.purple);
    arrow(defs, 'ah-green', C.accent2); arrow(defs, 'ah-red', C.warn);

    /* --- 仿真参数（与数值验证完全一致） --- */
    var m = 1500, Iz = 2500, a = 1.1, b = 1.4, Vx = 15, Caf = -120000, Car = -120000;
    var R = 50, kk = 1 / R, dt = 0.004, TEND = 1.6;
    function deriv(vy, pd) {
      return [
        (Caf + Car) / (m * Vx) * vy + ((a * Caf - b * Car) / (m * Vx) - Vx) * pd - (Caf / m) * 0,
        (a * Caf - b * Car) / (Iz * Vx) * vy + (a * a * Caf + b * b * Car) / (Iz * Vx) * pd - (a * Caf / Iz) * 0
      ];
    }
    var S = 13, OX = 40, OY = 386;                 // 世界坐标 → 屏幕
    function sx(X) { return OX + X * S; }
    function sy(Y) { return OY - Y * S; }
    function refPoint(s) { var q = s / R; return [R * Math.sin(q), R - R * Math.cos(q)]; }

    /* --- 静态：参考线弧 --- */
    var arcPts = [];
    for (var s = 0; s <= 44; s += 1) { var p = refPoint(s); arcPts.push([sx(p[0]), sy(p[1])]); }
    el('path', { d: pathD(arcPts), fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0.75 }, svg);
    txt(svg, 350, 135, '参考线 R=50m（虚线）', { 'font-size': 12, fill: C.muted });
    txt(svg, 42, 118, '蓝车：二自由度模型开环仿真（δ=0）', { 'font-size': 12, fill: C.accent });

    /* --- 动态元素 --- */
    var psDot = el('circle', { r: 5, fill: C.accent }, svg);
    var tauAr = el('line', { stroke: C.accent, 'stroke-width': 2.2, 'marker-end': 'url(#ah-blue)' }, svg);
    var nAr = el('line', { stroke: C.purple, 'stroke-width': 2.2, 'marker-end': 'url(#ah-purple)' }, svg);
    var tauLbl = txt(svg, 0, 0, 'τᵣ', { 'font-size': 12, fill: C.accent, 'font-style': 'italic' });
    var nLbl = txt(svg, 0, 0, 'nᵣ', { 'font-size': 12, fill: C.purple, 'font-style': 'italic' });
    var dSeg = el('line', { stroke: C.warn, 'stroke-width': 2.6 }, svg);
    var dLbl = txt(svg, 0, 0, '', { 'font-size': 12.5, fill: C.warn, 'font-weight': 700 });
    var carG = el('g', {}, svg);
    el('rect', { x: -11, y: -6, width: 22, height: 12, rx: 2.5, fill: 'rgba(37,99,235,0.16)', stroke: C.accent, 'stroke-width': 1.8 }, carG);
    el('line', { x1: 0, y1: 0, x2: 13, y2: 0, stroke: C.ink, 'stroke-width': 1.4 }, carG);   // 车身朝向短线（φ）
    var velAr = el('line', { stroke: C.accent2, 'stroke-width': 2.4, 'marker-end': 'url(#ah-green)' }, svg);
    var tauFaint = el('line', { stroke: C.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, svg);
    var eLbl = txt(svg, 0, 0, 'θ−θᵣ', { 'font-size': 11.5, fill: C.accent2 });

    /* --- 读数条 --- */
    var ro = txt(svg, OX, 418, '', { 'font-size': 13.5, fill: C.ink, 'font-family': MONO });
    var ro2 = txt(svg, OX, 440, '', { 'font-size': 12.5, fill: C.muted, 'font-family': MONO });

    /* --- 右侧：d(t) 真值 vs 线性模型 --- */
    var CX = 560, CY = 96, CW = 310, CH = 226;   // 图区
    el('rect', { x: CX, y: CY, width: CW, height: CH, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, CY - 8, 'd(t)：真值（实线）vs 线性误差模型（虚线）', { 'font-size': 12, fill: C.ink });
    var dMin = -5.5, dMax = 0.5;
    function dxp(t) { return CX + t / TEND * CW; }
    function dyp(d) { return CY + (dMax - d) / (dMax - dMin) * CH; }
    [0, -2, -4].forEach(function (d) {
        el('line', { x1: CX, y1: dyp(d), x2: CX + CW, y2: dyp(d), stroke: C.rule, 'stroke-width': 1 }, svg);
        txt(svg, CX - 6, dyp(d) + 4, String(d), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    [0, 0.8, 1.6].forEach(function (t) {
        txt(svg, dxp(t), CY + CH + 14, t.toFixed(1), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
    });
    txt(svg, CX + CW / 2, CY + CH + 28, 't / s', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle' });
    var truthPts = [], linPts = [];
    var truthPath = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2.4 }, svg);
    var linPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
    var lg1 = txt(svg, CX + 10, CY + 16, '— 真值 d', { 'font-size': 11, fill: C.warn });
    lg1.setAttribute('x', CX + 12);
    var lg2 = txt(svg, CX + 12, CY + 32, '-- 线性模型', { 'font-size': 11, fill: C.accent });

    /* --- 状态 --- */
    var X, Y, phi, vy, pd, s_r, th_r, x4, truth, lin, done;
    function reset() {
      X = 0; Y = 0; phi = 0; vy = 0; pd = 0; s_r = 0; th_r = 0;
      x4 = [0, 0, 0, -Vx / R];
      truth = []; lin = []; done = false;
      truthPts.length = 0; linPts.length = 0;
      truthPath.setAttribute('d', ''); linPath.setAttribute('d', '');
    }
    function Arow(j, x) {
      var A = [
        [0, 1, 0, 0],
        [0, (Caf + Car) / (m * Vx), -(Caf + Car) / m, (a * Caf - b * Car) / (m * Vx)],
        [0, 0, 0, 1],
        [0, (a * Caf - b * Car) / (Iz * Vx), -(a * Caf - b * Car) / Iz, (a * a * Caf + b * b * Car) / (Iz * Vx)]
      ];
      var Cc = [0, (a * Caf - b * Car) / (m * Vx) - Vx, 0, (a * a * Caf + b * b * Car) / (Iz * Vx)];
      return A[j][0] * x[0] + A[j][1] * x[1] + A[j][2] * x[2] + A[j][3] * x[3] + Cc[j] * (Vx / R);
    }
    function stepSim() {
      var dv = deriv(vy, pd);
      vy += dv[0] * dt; pd += dv[1] * dt; phi += pd * dt;
      var beta = Math.atan2(vy, Vx), vv = Math.hypot(Vx, vy), theta = phi + beta;
      X += vv * Math.cos(theta) * dt; Y += vv * Math.sin(theta) * dt;
      th_r += (Vx / R) * dt; s_r += Vx * dt;
      var dTrue = -(Math.hypot(X, Y - R) - R);
      var dx4 = [0, 1, 2, 3].map(function (j) { return Arow(j, x4); });
      x4 = x4.map(function (x, j) { return x + dx4[j] * dt; });
      truth.push([s_r / Vx, dTrue]); lin.push([s_r / Vx, x4[0]]);
      return { dTrue: dTrue, theta: theta, vv: vv, beta: beta };
    }
    function drawFrame(mes) {
      var pr = refPoint(s_r), th_r_now = s_r / R;
      var psx = sx(pr[0]), psy = sy(pr[1]);
      psDot.setAttribute('cx', psx); psDot.setAttribute('cy', psy);
      tauAr.setAttribute('x1', psx); tauAr.setAttribute('y1', psy);
      tauAr.setAttribute('x2', psx + 30 * Math.cos(th_r_now)); tauAr.setAttribute('y2', psy - 30 * Math.sin(th_r_now));
      nAr.setAttribute('x1', psx); nAr.setAttribute('y1', psy);
      nAr.setAttribute('x2', psx + 30 * Math.cos(th_r_now + Math.PI / 2)); nAr.setAttribute('y2', psy - 30 * Math.sin(th_r_now + Math.PI / 2));
      tauLbl.setAttribute('x', psx + 38 * Math.cos(th_r_now) - 4); tauLbl.setAttribute('y', psy - 38 * Math.sin(th_r_now) + 4);
      nLbl.setAttribute('x', psx + 38 * Math.cos(th_r_now + Math.PI / 2) - 4); nLbl.setAttribute('y', psy - 38 * Math.sin(th_r_now + Math.PI / 2) + 4);
      var cx = sx(X), cy = sy(Y);
      dSeg.setAttribute('x1', psx); dSeg.setAttribute('y1', psy);
      dSeg.setAttribute('x2', cx); dSeg.setAttribute('y2', cy);
      dLbl.setAttribute('x', (psx + cx) / 2 + 8); dLbl.setAttribute('y', (psy + cy) / 2);
      dLbl.textContent = 'd=' + mes.dTrue.toFixed(2) + 'm';
      carG.setAttribute('transform', 'translate(' + cx + ',' + cy + ') rotate(' + (-phi * 180 / Math.PI) + ')');
      var th = mes.theta;
      velAr.setAttribute('x1', cx); velAr.setAttribute('y1', cy);
      velAr.setAttribute('x2', cx + 34 * Math.cos(th)); velAr.setAttribute('y2', cy - 34 * Math.sin(th));
      tauFaint.setAttribute('x1', cx); tauFaint.setAttribute('y1', cy);
      tauFaint.setAttribute('x2', cx + 30 * Math.cos(th_r_now)); tauFaint.setAttribute('y2', cy - 30 * Math.sin(th_r_now));
      eLbl.setAttribute('x', cx + 40 * Math.cos((th + th_r_now) / 2) - 10); eLbl.setAttribute('y', cy - 40 * Math.sin((th + th_r_now) / 2));
      var eThDeg = (th - th_r_now) * 180 / Math.PI;
      var sd = mes.vv * Math.cos(th - th_r_now) / (1 - kk * mes.dTrue);
      ro.textContent = 't=' + (s_r / Vx).toFixed(2) + 's  d=' + mes.dTrue.toFixed(2) + 'm  θ−θᵣ=' + eThDeg.toFixed(1) + '°';
      ro2.textContent = '|v|=' + mes.vv.toFixed(2) + '  ṡ=' + sd.toFixed(2) + '  1−kd=' + (1 - kk * mes.dTrue).toFixed(3) + '  (ṡ=|v|cos(θ−θᵣ)/(1−kd))';
      var st = document.getElementById('status-errtrack');
      if (st) st.textContent = done ? '仿真结束：误差被曲率扰动甩出（C·θ̇ᵣ 项的功劳），线性模型几乎全程贴合真值' : '仿真中…';
      truthPath.setAttribute('d', pathD(truthPts));
      linPath.setAttribute('d', pathD(linPts));
    }
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = (ts - start) / 1000;
      var simT = Math.min(t * 0.25, TEND);        // 1.6s 仿真 ≈ 6.4s 播放
      while (truth.length < Math.floor(simT / dt) + 1) {
        var mes = stepSim();
        var tm = s_r / Vx;
        truthPts.push([dxp(tm), dyp(mes.dTrue)]);
        linPts.push([dxp(tm), dyp(x4[0])]);
      }
      var pr = refPoint(s_r);
      drawFrame({
        dTrue: truth[truth.length - 1][1],
        theta: phi + Math.atan2(vy, Vx),
        vv: Math.hypot(Vx, vy)
      });
      if (simT < TEND) requestAnimationFrame(frame);
      else done = true;
      var st2 = document.getElementById('status-errtrack');
      if (done && st2) st2.textContent = '仿真结束：误差被曲率扰动甩出（C·θ̇ᵣ 项的功劳），线性模型几乎全程贴合真值';
    }
    reset();
    requestAnimationFrame(frame);
    var btn = document.querySelector('[data-replay="errtrack"]');
    if (btn) btn.addEventListener('click', function () { reset(); start = null; requestAnimationFrame(frame); });
  })();

  /* ================= 交互卡：1−kd 分母 ================= */
  (function () {
    var kEl = document.getElementById('kd-k'), dEl = document.getElementById('kd-d'), eEl = document.getElementById('kd-e');
    if (!kEl) return;
    function upd() {
      var k = +kEl.value, d = +dEl.value, eDeg = +eEl.value;
      document.getElementById('kd-kv').textContent = 'k = ' + k.toFixed(3) + ' (R=' + Math.round(1 / k) + 'm)';
      document.getElementById('kd-dv').textContent = 'd = ' + d.toFixed(1) + ' m';
      document.getElementById('kd-ev').textContent = eDeg + '°';
      var kd = k * d, ratio = Math.cos(eDeg * Math.PI / 180) / (1 - kd);
      var bar = document.getElementById('kd-bar'), msg = document.getElementById('kd-msg');
      document.getElementById('kd-ratio').textContent = ratio.toFixed(2);
      bar.style.width = Math.max(0, Math.min(ratio, 1.2)) / 1.2 * 100 + '%';
      bar.className = 'kd-bar' + (kd >= 0.5 || ratio <= 0 ? ' bad' : '');
      if (kd >= 1) msg.textContent = '🚨 kd = ' + kd.toFixed(2) + ' ≥ 1：分母 ≤ 0，投影失效——车已偏出参考线的曲率半径，"误差语言"崩溃。';
      else if (kd >= 0.5) msg.textContent = '⚠️ kd = ' + kd.toFixed(2) + ' ≥ 0.5：投影严重畸变，ṡ 与 |v| 差了一倍以上。';
      else if (ratio <= 0) msg.textContent = '⚠️ cos(θ−θᵣ) ≤ 0：航向偏差超 90°，ṡ ≤ 0——投影点在"倒退"。';
      else if (kd >= 0.2) msg.textContent = '注意：kd = ' + kd.toFixed(2) + '，修正量 ' + (100 * kd).toFixed(0) + '%——误差模型仍成立，但已是二阶效应不可忽略的边缘。';
      else msg.textContent = '正常：kd = ' + kd.toFixed(2) + '，ṡ 与 |v| 仅差 ' + (100 * kd).toFixed(1) + '%——小误差假设成立，线性模型可靠。';
    }
    [kEl, dEl, eEl].forEach(function (x) { x.addEventListener('input', upd); });
    upd();
  })();

  /* ================= 示意图：e_φ 与航向误差 ================= */
  (function () {
    var svg = document.getElementById('svg-ephi');
    if (!svg) return;
    var defs = el('defs', {}, svg);
    arrow(defs, 'ah-g2', C.accent2); arrow(defs, 'ah-m2', C.muted);
    var cx = 380, cy = 200, L = 210;
    var THR = 0, PHI = 60, BETA = 20, TH = PHI + BETA;   // 度
    function ray(ang, len, color, dash, marker) {
      el('line', {
        x1: cx, y1: cy, x2: cx + len * Math.cos(ang * Math.PI / 180), y2: cy - len * Math.sin(ang * Math.PI / 180),
        stroke: color, 'stroke-width': 2, 'stroke-dasharray': dash || 'none', 'marker-end': marker ? 'url(#' + marker + ')' : 'none'
      }, svg);
    }
    /* 参考线切向 θᵣ（灰虚线） */
    ray(THR, 230, C.muted, '7 5', 'ah-m2');
    txt(svg, cx + 238, cy - 4, '参考线切向 θᵣ', { 'font-size': 12.5, fill: C.muted });
    /* 车身纵轴 φ（实线） */
    ray(PHI, 170, C.ink, 'none');
    txt(svg, cx + 150 * Math.cos(PHI * Math.PI / 180) + 8, cy - 150 * Math.sin(PHI * Math.PI / 180), '车身纵轴（φ）', { 'font-size': 12.5, fill: C.ink });
    /* 速度方向 θ（绿） */
    ray(TH, 130, C.accent2, 'none', 'ah-g2');
    txt(svg, cx + 118 * Math.cos(TH * Math.PI / 180) - 66, cy - 118 * Math.sin(TH * Math.PI / 180) - 4, '速度方向 θ=φ+β', { 'font-size': 12.5, fill: C.accent2 });
    /* 车体 */
    el('g', { transform: 'translate(' + cx + ',' + cy + ') rotate(' + (-PHI) + ')' }, svg);
    var car = el('g', { transform: 'translate(' + cx + ',' + cy + ') rotate(' + (-PHI) + ')' }, svg);
    el('rect', { x: -26, y: -14, width: 52, height: 28, rx: 4, fill: 'rgba(37,99,235,0.14)', stroke: C.accent, 'stroke-width': 1.8 }, car);
    el('line', { x1: 26, y1: 0, x2: 40, y2: 0, stroke: C.ink, 'stroke-width': 1.6 }, car);
    /* 弧：e_φ（橙）0→60 */
    function arc(a1, a2, r, color, w) {
      var p1 = [cx + r * Math.cos(a1 * Math.PI / 180), cy - r * Math.sin(a1 * Math.PI / 180)];
      var p2 = [cx + r * Math.cos(a2 * Math.PI / 180), cy - r * Math.sin(a2 * Math.PI / 180)];
      el('path', { d: 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 0 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1), fill: 'none', stroke: color, 'stroke-width': w || 2.4 }, svg);
    }
    arc(THR, PHI, 96, C.amber, 3);
    arc(THR, TH, 140, C.accent, 3);
    arc(PHI, TH, 52, C.accent2, 3);
    txt(svg, cx + 106 * Math.cos(32 * Math.PI / 180), cy - 106 * Math.sin(32 * Math.PI / 180) + 4, 'e_φ=φ−θᵣ', { 'font-size': 13, fill: C.amber, 'font-weight': 700 });
    txt(svg, cx + 152 * Math.cos(44 * Math.PI / 180) - 12, cy - 152 * Math.sin(44 * Math.PI / 180), 'θ−θᵣ（航向误差）', { 'font-size': 13, fill: C.accent, 'font-weight': 700 });
    txt(svg, cx + 62 * Math.cos(70 * Math.PI / 180) + 6, cy - 62 * Math.sin(70 * Math.PI / 180) + 4, 'β', { 'font-size': 13, fill: C.accent2, 'font-style': 'italic' });
    /* 右侧说明 */
    txt(svg, 660, 96, '低速（β≈0）：e_φ ≈ 航向误差', { 'font-size': 13, fill: C.ink });
    txt(svg, 660, 122, '动态（β≠0）：两者差 β，', { 'font-size': 13, fill: C.ink });
    txt(svg, 660, 142, 'β 的贡献已并入 v_y（ḋ≈v_y+Vₓe_φ）', { 'font-size': 13, fill: C.ink });
    txt(svg, 660, 174, '所以板书强调：', { 'font-size': 13, fill: C.muted });
    txt(svg, 660, 194, 'e_φ 并不是航向误差', { 'font-size': 14, fill: C.warn, 'font-weight': 700 });
  })();
})();
