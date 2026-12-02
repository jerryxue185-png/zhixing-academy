// assets/ct05.js — 第五讲动图：LQR 闭环仿真 + Q/R 实时调参卡（内置 DARE 迭代）
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'),
    amber: v('--amber', '#d97706')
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

  /* ---------- 车辆与误差模型（与数值验证一致） ---------- */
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
  var thdot = Vx / R50;                 // 参考线航向率（θ̇ᵣ = V/R）
  var K_FIXED = [0.3054, 0.0339, 1.1143, 0.0800];
  var DELTA_FF = -(Cv[1] * thdot) / B[1];   // 曲率前馈 ≈ 2.88°

  function matVec(M, x) { return M.map(function (row) { var s = 0; for (var j = 0; j < x.length; j++) s += row[j] * x[j]; return s; }); }
  function dot(u, v2) { var s = 0; for (var j = 0; j < u.length; j++) s += u[j] * v2[j]; return s; }

  /* ================= 动图 1：LQR 闭环 vs 开环 ================= */
  (function () {
    var svg = document.getElementById('svg-lqrsim');
    if (!svg) return;
    var defs = el('defs', {}, svg);
    arrow(defs, 'ah5-blue', C.accent); arrow(defs, 'ah5-purple', C.purple); arrow(defs, 'ah5-red', C.warn);

    var S = 13, OX = 40, OY = 386;
    function sx(X) { return OX + X * S; }
    function sy(Y) { return OY - Y * S; }
    function refPoint(s) { var q = s / R50; return [R50 * Math.sin(q), R50 - R50 * Math.cos(q)]; }

    var arcPts = [];
    for (var s = 0; s <= 44; s += 1) { var p = refPoint(s); arcPts.push([sx(p[0]), sy(p[1])]); }
    el('path', { d: pathD(arcPts), fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0.75 }, svg);
    txt(svg, 350, 135, '参考线 R=50m（虚线）', { 'font-size': 12, fill: C.muted });
    txt(svg, 42, 118, '蓝车：LQR 闭环 u=δff−k·e', { 'font-size': 12, fill: C.accent });

    var psDot = el('circle', { r: 5, fill: C.accent }, svg);
    var nAr = el('line', { stroke: C.purple, 'stroke-width': 2.2, 'marker-end': 'url(#ah5-purple)' }, svg);
    var dSeg = el('line', { stroke: C.warn, 'stroke-width': 2.6 }, svg);
    var dLbl = txt(svg, 0, 0, '', { 'font-size': 12.5, fill: C.warn, 'font-weight': 700 });
    var carG = el('g', {}, svg);
    el('rect', { x: -11, y: -6, width: 22, height: 12, rx: 2.5, fill: 'rgba(37,99,235,0.16)', stroke: C.accent, 'stroke-width': 1.8 }, carG);
    var wheel = el('line', { x1: -8, y1: -8, x2: 8, y2: -8, stroke: C.amber, 'stroke-width': 3, 'stroke-linecap': 'round', transform: 'rotate(0)' }, carG);  // 前轮转角可视化
    var ro = txt(svg, OX, 418, '', { 'font-size': 13.5, fill: C.ink, 'font-family': MONO });
    var ro2 = txt(svg, OX, 440, '', { 'font-size': 12.5, fill: C.muted, 'font-family': MONO });

    /* 右侧双图：e_d(t) 对比 + δ(t) */
    var CX = 560, CW = 310;
    var T1Y = 96, T1H = 150;      // e_d 图
    var T2Y = 290, T2H = 76;      // δ 图
    var TEND = 1.5;
    el('rect', { x: CX, y: T1Y, width: CW, height: T1H, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, T1Y - 8, 'e_d(t)：开环（红，δ=0）vs LQR 闭环（蓝）', { 'font-size': 12, fill: C.ink });
    el('rect', { x: CX, y: T2Y, width: CW, height: T2H, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, T2Y - 8, '方向盘转角 δ(t)（含前馈 δff=2.9°）', { 'font-size': 12, fill: C.ink });
    var dMin = -5.5, dMax = 0.5;
    function dxp(t) { return CX + t / TEND * CW; }
    function dyp(d) { return T1Y + (dMax - d) / (dMax - dMin) * T1H; }
    function dup(u) { return T2Y + (10 - u) / 20 * T2H; }   // u ∈ [-10°, 10°] → 图内
    [0, -2, -4].forEach(function (d) {
      el('line', { x1: CX, y1: dyp(d), x2: CX + CW, y2: dyp(d), stroke: C.rule, 'stroke-width': 1 }, svg);
      txt(svg, CX - 6, dyp(d) + 4, String(d), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    [0, 0.75, 1.5].forEach(function (t) { txt(svg, dxp(t), T1Y + T1H + 12, t.toFixed(2), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO }); });
    [-10, -5, 0, 5, 10].forEach(function (u) {
      el('line', { x1: CX, y1: dup(u), x2: CX + CW, y2: dup(u), stroke: C.rule, 'stroke-width': 1 }, svg);
      txt(svg, CX - 6, dup(u) + 4, u + '°', { 'font-size': 10, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    txt(svg, CX + CW / 2, T2Y + T2H + 12, 't / s', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle' });
    var openPts = [], closPts = [], delPts = [];
    var openPath = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2.2 }, svg);
    var closPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.4 }, svg);
    var delPath = el('path', { fill: 'none', stroke: C.accent2, 'stroke-width': 2 }, svg);
    txt(svg, CX + 12, T1Y + 16, '— 开环', { 'font-size': 11, fill: C.warn });
    txt(svg, CX + 12, T1Y + 32, '— 闭环', { 'font-size': 11, fill: C.accent });

    var X, Y, phi, vy, pd, s_r, x4, xo, done;
    function reset() {
      X = 0; Y = 0; phi = 0; vy = 0; pd = 0; s_r = 0;
      x4 = [0.3, 0, 0.05, -Vx / R50];        // 初始：横向偏 0.3m、航向偏 2.9°、ė_φ(0)=−θ̇ᵣ
      xo = x4.slice();
      openPts.length = 0; closPts.length = 0; delPts.length = 0;
      openPath.setAttribute('d', ''); closPath.setAttribute('d', ''); delPath.setAttribute('d', '');
      done = false;
    }
    var h = 0.004;
    function stepAll() {
      /* 闭环：连续误差模型 + u = δff − k·x */
      var u = DELTA_FF - dot(K_FIXED, x4);
      var dx4 = matVec(A, x4).map(function (v2, j) { return v2 + B[j] * u + Cv[j] * thdot; });
      x4 = x4.map(function (x, j) { return x + dx4[j] * h; });
      /* 开环（第四讲场景）*/
      var dvo = matVec(A, xo).map(function (v2, j) { return v2 + Cv[j] * thdot; });
      xo = xo.map(function (x, j) { return x + dvo[j] * h; });
      /* 参考点前进 */
      s_r += Vx * h;
      return u;
    }
    function drawFrame(u) {
      var pr = refPoint(s_r), th_r = s_r / R50;
      var psx = sx(pr[0]), psy = sy(pr[1]);
      psDot.setAttribute('cx', psx); psDot.setAttribute('cy', psy);
      var nx = Math.cos(th_r + Math.PI / 2), ny = Math.sin(th_r + Math.PI / 2);
      nAr.setAttribute('x1', psx); nAr.setAttribute('y1', psy);
      nAr.setAttribute('x2', psx + 30 * nx); nAr.setAttribute('y2', psy - 30 * ny);
      var ed = x4[0];
      var carW = [pr[0] + ed * nx, pr[1] + ed * ny];
      var cx = sx(carW[0]), cy = sy(carW[1]);
      dSeg.setAttribute('x1', psx); dSeg.setAttribute('y1', psy);
      dSeg.setAttribute('x2', cx); dSeg.setAttribute('y2', cy);
      dLbl.setAttribute('x', (psx + cx) / 2 + 8); dLbl.setAttribute('y', (psy + cy) / 2);
      dLbl.textContent = 'e_d=' + ed.toFixed(2) + 'm';
      carG.setAttribute('transform', 'translate(' + cx + ',' + cy + ') rotate(' + (-(th_r + x4[2]) * 180 / Math.PI) + ')');
      wheel.setAttribute('transform', 'rotate(' + (-u * 180 / Math.PI) + ' 0 -8)');
      var t = s_r / Vx;
      ro.textContent = 't=' + t.toFixed(2) + 's  e_d=' + ed.toFixed(2) + 'm  e_φ=' + (x4[2] * 180 / Math.PI).toFixed(1) + '°';
      ro2.textContent = 'δ=' + (u * 180 / Math.PI).toFixed(1) + '°  δff=' + (DELTA_FF * 180 / Math.PI).toFixed(1) + '°  |k|=' + K_FIXED.map(function (x2) { return x2.toFixed(3); }).join(',');
      var st = document.getElementById('status-lqrsim');
      if (st) st.textContent = done ? '闭环把 0.3m 初始误差压到毫米级；δ 稳态停在曲率前馈量 2.9° 附近——反馈收拾偏差，前馈喂饱弯道' : '仿真中…';
      closPath.setAttribute('d', pathD(closPts));
      openPath.setAttribute('d', pathD(openPts));
      delPath.setAttribute('d', pathD(delPts));
    }
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / 1000 * 0.25, TEND);
      while (closPts.length < Math.floor(t / h) + 1) {
        var u = stepAll();
        var tm = closPts.length * h;
        closPts.push([dxp(tm), dyp(x4[0])]);
        openPts.push([dxp(tm), dyp(xo[0])]);
        delPts.push([dxp(tm), dup(u * 180 / Math.PI)]);
      }
      drawFrame(DELTA_FF - dot(K_FIXED, x4));
      if (t < TEND) requestAnimationFrame(frame); else done = true;
    }
    reset();
    requestAnimationFrame(frame);
    var btn = document.querySelector('[data-replay="lqrsim"]');
    if (btn) btn.addEventListener('click', function () { reset(); start = null; requestAnimationFrame(frame); });
  })();

  /* ================= 交互卡：Q/R 实时解 Riccati ================= */
  (function () {
    var qEl = document.getElementById('qr-q'), rEl = document.getElementById('qr-r');
    if (!qEl) return;
    /* 离散化（固定） */
    var dt = 0.01;
    var n = 4;
    function eye() { return Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? 1 : 0; }); }); }
    function mul(X, Y) {
      var Z = Array.from({ length: X.length }, function () { return new Array(Y[0].length).fill(0); });
      for (var i = 0; i < X.length; i++) for (var j = 0; j < Y[0].length; j++) { var s = 0; for (var k = 0; k < Y.length; k++) s += X[i][k] * Y[k][j]; Z[i][j] = s; }
      return Z;
    }
    function inv(M) {
      var sz = M.length, aug = M.map(function (row, i) { return row.slice().concat(eye()[i]); });
      for (var col = 0; col < sz; col++) {
        var piv = col;
        for (var r = col + 1; r < sz; r++) if (Math.abs(aug[r][col]) > Math.abs(aug[piv][col])) piv = r;
        var t2 = aug[col]; aug[col] = aug[piv]; aug[piv] = t2;
        var pv = aug[col][col];
        aug[col] = aug[col].map(function (x) { return x / pv; });
        for (r = 0; r < sz; r++) if (r !== col) { var f = aug[r][col]; if (f !== 0) aug[r] = aug[r].map(function (x, j) { return x - f * aug[col][j]; }); }
      }
      return aug.map(function (row) { return row.slice(sz); });
    }
    function transpose(M) { return M[0].map(function (_, j) { return M.map(function (row) { return row[j]; }); }); }
    var Adt = A.map(function (row) { return row.map(function (x) { return x * dt; }); });
    var Ah = A.map(function (row) { return row.map(function (x) { return x * dt / 2; }); });
    var I4 = eye();
    var Abar = mul(inv(I4.map(function (row, i) { return row.map(function (x, j) { return x - Ah[i][j]; }); })),
                   I4.map(function (row, i) { return row.map(function (x, j) { return x + Ah[i][j]; }); }));
    var AbarT = transpose(Abar);
    var Bbar = B.map(function (x) { return x * dt; });

    function dareIter(Qd, Rd) {
      var Q = Array.from({ length: n }, function (_, i) { return Array.from({ length: n }, function (_, j) { return i === j ? Qd[i] : 0; }); });
      var P = Q.map(function (row) { return row.slice(); });
      var it = 0;
      for (; it < 4000; it++) {
        var PA = mul(P, Abar);                     // PĀ
        var AtPA = mul(AbarT, PA);                 // ĀᵀPĀ
        var PB = matVec(P, Bbar);                  // PB̄
        var AtPB = matVec(AbarT, PB);              // ĀᵀPB̄
        var BtPA = Abar[0].map(function (_, j) {   // B̄ᵀPĀ: BtPA[j] = Σ_i (PB̄)_i·Ā[i][j]
          var s = 0; for (var i2 = 0; i2 < n; i2++) s += PB[i2] * Abar[i2][j]; return s;
        });
        var den = Rd + dot(Bbar, PB);              // R + B̄ᵀPB̄
        var Pn = Q.map(function (row, i) {
          return row.map(function (qv, j) { return qv + AtPA[i][j] - AtPB[i] * BtPA[j] / den; });
        });
        var diff = 0;
        for (var i2 = 0; i2 < n; i2++) for (var j2 = 0; j2 < n; j2++) { var dd = Math.abs(Pn[i2][j2] - P[i2][j2]); if (dd > diff) diff = dd; }
        P = Pn;
        if (diff < 1e-9) break;
      }
      var PB2 = matVec(P, Bbar);
      var BtP = PB2;
      var k = Bbar.map(function (_, i) {           // k = B̄ᵀPĀ/(R+B̄ᵀPB̄)
        var s = 0; for (var j = 0; j < n; j++) s += BtP[j] * Abar[j][i]; return s;
      });
      var den2 = Rd + dot(Bbar, PB2);
      k = k.map(function (x) { return x / den2; });
      return { P: P, k: k, it: it };
    }
    function specRadius(M) {
      /* 特征多项式（Faddeev–LeVerrier）+ Durand–Kerner 求根，取最大模 */
      var nn = M.length;
      var c = new Array(nn + 1).fill(0); c[0] = 1;
      var Mk = eye();
      for (var k = 1; k <= nn; k++) {
        var tr = 0;
        for (var i = 0; i < nn; i++) for (var j = 0; j < nn; j++) tr += (M[i][j]) * Mk[j][i];
        c[k] = -tr / k;
        var nxt = eye();
        for (i = 0; i < nn; i++) for (var j = 0; j < nn; j++) {
          var s = 0;
          for (var l = 0; l < nn; l++) s += M[i][l] * Mk[l][j];
          nxt[i][j] = s + (j === i ? c[k] : 0);
        }
        Mk = nxt;
      }
      /* f(λ)=λ⁴+c1λ³+c2λ²+c3λ+c4（降幂 Horner） */
      function f(re, im) {
        var rre = c[0], rim = 0;
        for (var k = 1; k <= nn; k++) {
          var nre = rre * re - rim * im, nim = rre * im + rim * re;
          rre = nre + c[k]; rim = nim;
        }
        return [rre, rim];
      }
      var roots = [];
      for (var i = 0; i < nn; i++) roots.push([Math.cos(2 * Math.PI * i / nn + 0.5), Math.sin(2 * Math.PI * i / nn + 0.5)]);
      for (var it = 0; it < 200; it++) {
        var delta = 0;
        for (i = 0; i < nn; i++) {
          var fv = f(roots[i][0], roots[i][1]);
          var dre = 1, dim = 0;
          for (var j = 0; j < nn; j++) if (j !== i) {
            var are = roots[i][0] - roots[j][0], aim = roots[i][1] - roots[j][1];
            var nre = dre * are - dim * aim, nim = dre * aim + dim * are;
            dre = nre; dim = nim;
          }
          var dd = dre * dre + dim * dim || 1e-30;
          roots[i][0] -= (fv[0] * dre + fv[1] * dim) / dd;
          roots[i][1] -= (fv[1] * dre - fv[0] * dim) / dd;
          delta += Math.abs(fv[0]) + Math.abs(fv[1]);
        }
        if (delta < 1e-10) break;
      }
      var mx = 0;
      for (i = 0; i < nn; i++) mx = Math.max(mx, Math.hypot(roots[i][0], roots[i][1]));
      return mx;
    }
    function upd() {
      var q1 = +qEl.value, rd = +rEl.value;
      document.getElementById('qr-qv').textContent = 'Q₁ = ' + q1;
      document.getElementById('qr-rv').textContent = 'R = ' + rd.toFixed(1);
      var r2 = dareIter([q1, 1, 10, 0.1], rd);
      var CL = Abar.map(function (row, i) { return row.map(function (x, j) { return x - Bbar[i] * r2.k[j]; }); });
      var sp = specRadius(CL);
      var tau = sp < 1 ? -dt / Math.log(sp) : Infinity;
      var bar = document.getElementById('qr-bar');
      var pct = Math.max(0, Math.min((1.05 - sp) / 0.35, 1)) * 100;
      bar.style.width = pct + '%';
      bar.className = 'kd-bar' + (sp >= 0.995 ? ' bad' : '');
      document.getElementById('qr-spec').textContent = sp.toFixed(3);
      var hint;
      if (sp >= 0.995) hint = '⚠️ 接近单位圆边界：收敛极慢（τ≈' + tau.toFixed(1) + 's）——Q 太小/相对 R 太弱，误差几乎不被纠正。';
      else if (sp < 0.85) hint = '收敛很快（τ≈' + (tau * 1000).toFixed(0) + 'ms）但注意 k₁=' + r2.k[0].toFixed(2) + '：方向盘对横向误差非常敏感，实际车辆要掂量执行器与舒适性。';
      else hint = '谱半径 ' + sp.toFixed(3) + ' → 时间常数 τ≈' + (tau * 1000).toFixed(0) + 'ms，k₁=' + r2.k[0].toFixed(2) + '。';
      document.getElementById('qr-msg').textContent = '增益 k = [' + r2.k.map(function (x) { return x.toFixed(3); }).join(', ') + '] · Riccati 迭代 ' + r2.it + ' 次 · ' + hint;
    }
    qEl.addEventListener('input', upd);
    rEl.addEventListener('input', upd);
    upd();
  })();
})();
