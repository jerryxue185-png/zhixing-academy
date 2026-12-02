// assets/ct06.js — 第六讲：前馈+反馈闭环动图、三角形几何示意、前馈计算器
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
  function matVec(M, x) { return M.map(function (row) { var s = 0; for (var j = 0; j < x.length; j++) s += row[j] * x[j]; return s; }); }
  function dot(u, v2) { var s = 0; for (var j = 0; j < u.length; j++) s += u[j] * v2[j]; return s; }

  /* ---------- 车辆与误差模型（与第五、六讲验证一致） ---------- */
  var m = 1500, Iz = 2500, a = 1.1, b = 1.4, Vx = 15, Caf = -120000, Car = -120000;
  var A = [
    [0, 1, 0, 0],
    [0, (Caf + Car) / (m * Vx), -(Caf + Car) / m, (a * Caf - b * Car) / (m * Vx)],
    [0, 0, 0, 1],
    [0, (a * Caf - b * Car) / (Iz * Vx), -(a * Caf - b * Car) / Iz, (a * a * Caf + b * b * Car) / (Iz * Vx)]
  ];
  var B = [0, -Caf / m, 0, -a * Caf / Iz];
  var Cv = [0, (a * Caf - b * Car) / (m * Vx) - Vx, 0, (a * a * Caf + b * b * Car) / (Iz * Vx)];
  var R50 = 50, kk = 1 / R50;
  var thdot = Vx / R50;
  var K_FIXED = [0.3054, 0.0339, 1.1143, 0.0800];
  /* 第六讲完整前馈公式（k₃=反馈增益第 3 分量） */
  function ffw(vx, kappa) {
    var L = a + b;
    return (kappa * vx / vx) * (L - b * K_FIXED[2] - (m * vx * vx / L) * (b / Caf + a * K_FIXED[2] / Car - a / Car));
  }
  var DELTA_FF = ffw(Vx, kk);   // ≈ 3.04°

  /* ================= 动图：前馈+反馈闭环（车身歪 β、速度贴线） ================= */
  (function () {
    var svg = document.getElementById('svg-ffwsim');
    if (!svg) return;
    var defs = el('defs', {}, svg);
    arrow(defs, 'ah6-purple', C.purple); arrow(defs, 'ah6-red', C.warn);
    arrow(defs, 'ah6-green', C.accent2); arrow(defs, 'ah6-ink', C.ink);

    var S = 13, OX = 40, OY = 386;
    function sx(X) { return OX + X * S; }
    function sy(Y) { return OY - Y * S; }
    function refPoint(s) { var q = s / R50; return [R50 * Math.sin(q), R50 - R50 * Math.cos(q)]; }

    var arcPts = [];
    for (var s = 0; s <= 44; s += 1) { var p = refPoint(s); arcPts.push([sx(p[0]), sy(p[1])]); }
    el('path', { d: pathD(arcPts), fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0.75 }, svg);
    txt(svg, 350, 135, '参考线 R=50m（虚线）', { 'font-size': 12, fill: C.muted });
    txt(svg, 42, 118, '蓝车：δ = δf − k·e（前馈+反馈）', { 'font-size': 12, fill: C.accent });
    /* 放大示意小窗：稳态 β×30（车身歪、速度贴线） */
    (function () {
      var bx = 330, by = 34;
      el('rect', { x: bx, y: by, width: 210, height: 64, rx: 8, fill: 'rgba(255,255,255,0.75)', stroke: C.rule }, svg);
      txt(svg, bx + 10, by + 18, '稳态示意（β 放大 30 倍）', { 'font-size': 11, fill: C.muted });
      var ox = bx + 26, oy = by + 46, len = 150;
      var bvis = 0.19 * 30 * Math.PI / 180;
      el('line', { x1: ox, y1: oy, x2: ox + len, y2: oy, stroke: C.accent2, 'stroke-width': 2.4, 'marker-end': 'url(#ah6-green)' }, svg);
      el('line', { x1: ox, y1: oy, x2: ox + len * Math.cos(-bvis), y2: oy + len * Math.sin(bvis), stroke: C.ink, 'stroke-width': 2 }, svg);
      txt(svg, ox + len - 46, oy - 8, '速度 v', { 'font-size': 11, fill: C.accent2 });
      txt(svg, ox + len - 46, oy + 16, '车身（歪 β）', { 'font-size': 11, fill: C.ink });
      el('path', { d: 'M' + (ox + 62) + ' ' + (oy - 12) + ' A62 62 0 0 1 ' + (ox + 62) + ' ' + (oy + 10), fill: 'none', stroke: C.warn, 'stroke-width': 1.4 }, svg);
      txt(svg, ox + 68, oy + 4, 'β', { 'font-size': 12, fill: C.warn, 'font-weight': 700 });
    })();

    var nAr = el('line', { stroke: C.purple, 'stroke-width': 2.2, 'marker-end': 'url(#ah6-purple)' }, svg);
    var dSeg = el('line', { stroke: C.warn, 'stroke-width': 2.6 }, svg);
    var dLbl = txt(svg, 0, 0, '', { 'font-size': 12.5, fill: C.warn, 'font-weight': 700 });
    var carG = el('g', {}, svg);
    el('rect', { x: -11, y: -6, width: 22, height: 12, rx: 2.5, fill: 'rgba(37,99,235,0.16)', stroke: C.accent, 'stroke-width': 1.8 }, carG);
    var headLine = el('line', { x1: 0, y1: 0, x2: 20, y2: 0, stroke: C.ink, 'stroke-width': 1.8 }, carG);   // 车身朝向（歪 −β）
    var velAr = el('line', { stroke: C.accent2, 'stroke-width': 2.6, 'marker-end': 'url(#ah6-green)' }, svg);
    var tauFaint = el('line', { stroke: C.muted, 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, svg);
    var betaLbl = txt(svg, 0, 0, 'β', { 'font-size': 12.5, fill: C.accent2, 'font-weight': 700 });
    var ro = txt(svg, OX, 418, '', { 'font-size': 13.5, fill: C.ink, 'font-family': MONO });
    var ro2 = txt(svg, OX, 440, '', { 'font-size': 12.5, fill: C.muted, 'font-family': MONO });

    var CX = 560, CW = 310;
    var T1Y = 96, T1H = 150, T2Y = 290, T2H = 76;
    var TEND = 1.5;
    el('rect', { x: CX, y: T1Y, width: CW, height: T1H, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, T1Y - 8, 'e_d(t) 与 e_φ(t)：稳态 0 与 −β', { 'font-size': 12, fill: C.ink });
    el('rect', { x: CX, y: T2Y, width: CW, height: T2H, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, T2Y - 8, '转角 δ(t)：稳态 = 前馈 + 反馈账', { 'font-size': 12, fill: C.ink });
    var dMin = -1.2, dMax = 0.6, ephMin = -1.2, ephMax = 0.6;
    function dxp(t) { return CX + t / TEND * CW; }
    function dyp(d) { return T1Y + (dMax - d) / (dMax - dMin) * T1H; }
    function eyp(e) { return T1Y + (ephMax - e) / (ephMax - ephMin) * T1H; }
    function dup(u) { return T2Y + (10 - u) / 20 * T2H; }
    [[0, dyp(0)], [-0.9, dyp(-0.9)], [-0.00325, eyp(-0.00325)]].forEach(function (pair) {
      el('line', { x1: CX, y1: pair[1], x2: CX + CW, y2: pair[1], stroke: C.rule, 'stroke-width': 1 }, svg);
    });
    txt(svg, CX - 6, dyp(0) + 4, '0', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    txt(svg, CX - 6, dyp(-0.9) + 4, '-0.9m', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    txt(svg, CX - 6, eyp(-0.00325) + 4, '-β', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    [0, 0.75, 1.5].forEach(function (t) { txt(svg, dxp(t), T2Y + T2H + 12, t.toFixed(2), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO }); });
    txt(svg, CX + CW / 2, T2Y + T2H + 26, 't / s', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle' });
    var edPts = [], epPts = [], delPts = [];
    var edPath = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2.2 }, svg);
    var epPath = el('path', { fill: 'none', stroke: C.purple, 'stroke-width': 2.2 }, svg);
    var delPath = el('path', { fill: 'none', stroke: C.accent2, 'stroke-width': 2 }, svg);
    txt(svg, CX + 12, T1Y + 16, '— e_d', { 'font-size': 11, fill: C.warn });
    txt(svg, CX + 12, T1Y + 32, '— e_φ (稳态→−β)', { 'font-size': 11, fill: C.purple });

    var s_r, x4, done;
    var h = 0.004;
    function reset() {
      s_r = 0;
      x4 = [0.3, 0, 0.05, -Vx / R50];
      edPts.length = 0; epPts.length = 0; delPts.length = 0;
      edPath.setAttribute('d', ''); epPath.setAttribute('d', ''); delPath.setAttribute('d', '');
      done = false;
    }
    function stepAll() {
      var u = DELTA_FF - dot(K_FIXED, x4);
      var dx4 = matVec(A, x4).map(function (v2, j) { return v2 + B[j] * u + Cv[j] * thdot; });
      x4 = x4.map(function (x, j) { return x + dx4[j] * h; });
      s_r += Vx * h;
      return u;
    }
    function drawFrame(u) {
      var pr = refPoint(s_r), th_r = s_r / R50;
      var psx = sx(pr[0]), psy = sy(pr[1]);
      var nx = Math.cos(th_r + Math.PI / 2), ny = Math.sin(th_r + Math.PI / 2);
      nAr.setAttribute('x1', psx); nAr.setAttribute('y1', psy);
      nAr.setAttribute('x2', psx + 26 * nx); nAr.setAttribute('y2', psy - 26 * ny);
      var ed = x4[0];
      var carW = [pr[0] + ed * nx, pr[1] + ed * ny];
      var cx = sx(carW[0]), cy = sy(carW[1]);
      dSeg.setAttribute('x1', psx); dSeg.setAttribute('y1', psy);
      dSeg.setAttribute('x2', cx); dSeg.setAttribute('y2', cy);
      dLbl.setAttribute('x', (psx + cx) / 2 + 8); dLbl.setAttribute('y', (psy + cy) / 2);
      dLbl.textContent = 'e_d=' + ed.toFixed(2) + 'm';
      carG.setAttribute('transform', 'translate(' + cx + ',' + cy + ') rotate(' + (-(th_r + x4[2]) * 180 / Math.PI) + ')');
      /* 真实速度方向：v_y = ė_d − Vx·e_φ，θ = θᵣ + e_φ + β */
      var vy = x4[1] - Vx * x4[2];
      var beta = Math.atan2(vy, Vx);
      var th = th_r + x4[2] + beta;
      velAr.setAttribute('x1', cx); velAr.setAttribute('y1', cy);
      velAr.setAttribute('x2', cx + 30 * Math.cos(th)); velAr.setAttribute('y2', cy - 30 * Math.sin(th));
      tauFaint.setAttribute('x1', cx); tauFaint.setAttribute('y1', cy);
      tauFaint.setAttribute('x2', cx + 28 * Math.cos(th_r)); tauFaint.setAttribute('y2', cy - 28 * Math.sin(th_r));
      betaLbl.setAttribute('x', cx + 34 * Math.cos((th + th_r + x4[2]) / 2) - 6); betaLbl.setAttribute('y', cy - 34 * Math.sin((th + th_r + x4[2]) / 2) + 4);
      var t = s_r / Vx;
      ro.textContent = 't=' + t.toFixed(2) + 's  e_d=' + (ed * 100).toFixed(1) + 'cm  e_φ=' + (x4[2] * 180 / Math.PI).toFixed(2) + '°';
      ro2.textContent = 'β=' + (beta * 180 / Math.PI).toFixed(2) + '°  航向误差=' + ((th - th_r) * 180 / Math.PI).toFixed(3) + '°  δ=' + (u * 180 / Math.PI).toFixed(2) + '° (δf=' + (DELTA_FF * 180 / Math.PI).toFixed(2) + '°)';
      var st = document.getElementById('status-ffwsim');
      if (st) st.textContent = done ? '稳态：e_d≈0、e_φ=−β（车身歪 β）、航向误差≈0——"不用去理会"的可视化' : '仿真中…';
      edPath.setAttribute('d', pathD(edPts));
      epPath.setAttribute('d', pathD(epPts));
      delPath.setAttribute('d', pathD(delPts));
    }
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / 1000 * 0.25, TEND);
      while (edPts.length < Math.floor(t / h) + 1) {
        var u = stepAll();
        var tm = edPts.length * h;
        edPts.push([dxp(tm), dyp(x4[0])]);
        epPts.push([dxp(tm), eyp(x4[2])]);
        delPts.push([dxp(tm), dup(u * 180 / Math.PI)]);
      }
      drawFrame(DELTA_FF - dot(K_FIXED, x4));
      if (t < TEND) requestAnimationFrame(frame); else done = true;
    }
    reset();
    requestAnimationFrame(frame);
    var btn = document.querySelector('[data-replay="ffwsim"]');
    if (btn) btn.addEventListener('click', function () { reset(); start = null; requestAnimationFrame(frame); });
  })();

  /* ================= 静态图：三角形内角和 β = b/R + αᵣ ================= */
  (function () {
    var svg = document.getElementById('svg-triageo');
    if (!svg) return;
    var cx0 = 240, cy0 = 210;
    /* 左：三角形 O-P-Q（O 为曲率中心，P 后轴、Q 前轴） */
    var beta = 10 * Math.PI / 180, ar = 6 * Math.PI / 180, gam = beta - ar;
    var Rlen = 190;
    var O = [cx0, cy0 + 90];
    var angP = 90 + 40, angQ = 90 - 40;   // 两条半径方向（度，屏幕角）
    function pt(base, angDeg, len) { return [base[0] + len * Math.cos(angDeg * Math.PI / 180), base[1] - len * Math.sin(angDeg * Math.PI / 180)]; }
    var P = pt(O, angP, Rlen), Q = pt(O, angQ, Rlen);
    el('path', { d: pathD([pt(O, angQ - 14, Rlen), pt(O, angQ - 2, Rlen)].concat(Array.from({ length: 16 }, function (_, i) { return pt(O, angQ - 2 - i * (angQ - 2 - angP - 12) / 15, Rlen); }))), fill: 'none', stroke: C.muted, 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, svg);
    el('line', { x1: O[0], y1: O[1], x2: P[0], y2: P[1], stroke: C.accent, 'stroke-width': 1.8 }, svg);
    el('line', { x1: O[0], y1: O[1], x2: Q[0], y2: Q[1], stroke: C.accent, 'stroke-width': 1.8 }, svg);
    el('line', { x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], stroke: C.ink, 'stroke-width': 2.4 }, svg);
    txt(svg, O[0] - 14, O[1] + 4, 'O', { 'font-size': 13, fill: C.accent, 'font-weight': 700 });
    txt(svg, P[0] - 20, P[1] + 14, 'P(后轴)', { 'font-size': 12, fill: C.ink });
    txt(svg, Q[0] + 6, Q[1] + 4, 'Q(前轴)', { 'font-size': 12, fill: C.ink });
    txt(svg, O[0] - 8, O[1] - 26, 'γ=b/R', { 'font-size': 12, fill: C.accent });
    txt(svg, (P[0] + Q[0]) / 2 - 14, (P[1] + Q[1]) / 2 - 12, '弦≈b', { 'font-size': 12, fill: C.ink });
    /* 角标注：在 Q 处 90°−β，在 P 处 90°+αᵣ */
    var midQ = [(P[0] + Q[0] + O[0]) / 3, (P[1] + Q[1] + O[1]) / 3];
    txt(svg, Q[0] - 34, Q[1] + 24, '90°−β', { 'font-size': 11.5, fill: C.warn });
    txt(svg, P[0] + 6, P[1] - 12, '90°+αᵣ', { 'font-size': 11.5, fill: C.accent2 });
    txt(svg, cx0 - 118, 52, '内角和：γ + (90°−β) + (90°+αᵣ) = 180°', { 'font-size': 12.5, fill: C.ink });
    txt(svg, cx0 - 118, 74, '⟹ γ = β − αᵣ，即 β = b/R + αᵣ', { 'font-size': 12.5, fill: C.warn, 'font-weight': 700 });

    /* 右：弧长-圆心角 θ = S/R */
    var Ox = 660, Oy = 250, Rr = 150;
    var a1 = 118, a2 = 62;
    var S1 = pt(Ox ? [Ox, Oy] : [0, 0], a1, Rr), S2 = pt([Ox, Oy], a2, Rr);
    var fan = [[Ox, Oy], S1];
    for (var ang = a1; ang >= a2; ang -= 2) fan.push(pt([Ox, Oy], ang, Rr));
    fan.push(S2); fan.push([Ox, Oy]);
    el('path', { d: pathD(fan), fill: 'rgba(37,99,235,0.10)', stroke: 'none' }, svg);
    el('line', { x1: Ox, y1: Oy, x2: S1[0], y2: S1[1], stroke: C.accent, 'stroke-width': 1.8 }, svg);
    el('line', { x1: Ox, y1: Oy, x2: S2[0], y2: S2[1], stroke: C.accent, 'stroke-width': 1.8 }, svg);
    el('path', { d: pathD([S1, S2]), fill: 'none', stroke: C.warn, 'stroke-width': 2.6 }, svg);
    el('line', { x1: S1[0], y1: S1[1], x2: S2[0], y2: S2[1], stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, svg);
    txt(svg, Ox - 16, Oy + 16, 'O', { 'font-size': 13, fill: C.accent, 'font-weight': 700 });
    txt(svg, (S1[0] + S2[0]) / 2 - 34, (S1[1] + S2[1]) / 2 - 10, '弧 S', { 'font-size': 12, fill: C.warn });
    txt(svg, (S1[0] + S2[0]) / 2 + 6, (S1[1] + S2[1]) / 2 + 16, '弦≈b', { 'font-size': 12, fill: C.muted });
    txt(svg, Ox + 26, Oy - 66, 'θ = S/R', { 'font-size': 12.5, fill: C.accent, 'font-weight': 700 });
    txt(svg, Ox + 8, Oy + 40, 'R ≫ S 时：弦 ≈ 弧，θ ≈ b/R', { 'font-size': 12, fill: C.ink });
    txt(svg, Ox + 8, Oy + 62, '（弧度制的圆心角定义）', { 'font-size': 11.5, fill: C.muted });
  })();

  /* ================= 交互卡：前馈计算器 ================= */
  (function () {
    var vEl = document.getElementById('ffw-v'), rEl = document.getElementById('ffw-r');
    if (!vEl) return;
    var k3 = 1.1143, L = a + b;
    function upd() {
      var vx = +vEl.value, R = +rEl.value, kap = 1 / R;
      document.getElementById('ffw-vv').textContent = 'Vx = ' + vx + ' m/s (' + Math.round(vx * 3.6) + ' km/h)';
      document.getElementById('ffw-rv').textContent = 'R = ' + R + ' m';
      function deg(x) { return (x * 180 / Math.PI).toFixed(2) + '°'; }
      var ack = kap * L;
      var dyn = -kap * (m * vx * vx / L) * (b / Caf + a * k3 / Car - a / Car);  // 公式括号内该项带负号
      var k3t = -kap * b * k3;
      var total = ack + dyn + k3t;
      var beta = kap * (b + (a / L) * m * vx * vx / Car);
      var ar = (a / L) * m * vx * vx / (R * Car);
      document.getElementById('ffw-ack').textContent = deg(ack);
      document.getElementById('ffw-dyn').textContent = deg(dyn);
      document.getElementById('ffw-k3').textContent = deg(k3t);
      document.getElementById('ffw-total').textContent = deg(total) + ' (' + (total > 0 ? '左' : '右') + '转)';
      document.getElementById('ffw-beta').textContent = deg(beta);
      document.getElementById('ffw-ar').textContent = deg(ar);
    }
    vEl.addEventListener('input', upd);
    rEl.addEventListener('input', upd);
    upd();
  })();
})();
