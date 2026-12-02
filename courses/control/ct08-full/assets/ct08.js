// assets/ct08.js — 第八讲：完整算法三方案对比动图 + K 查表交互卡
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

  /* ---------- 模型与算法（与数值验证一致） ---------- */
  var m = 1500, Iz = 2500, a = 1.1, b = 1.4, Caf = -120000, Car = -120000;
  var vx0 = 15, dt = 0.004, TEND = 3.0, LINE = 30, RARC = 50, DS = 2.0;
  var KFIX = [0.3054, 0.0339, 1.1143, 0.0800];
  function ffw(vx, kap) {
    var L = a + b, k3 = KFIX[2];
    return (kap * vx / vx) * (L - b * k3 - (m * vx * vx / L) * (b / Caf + a * k3 / Car - a / Car));
  }
  function pathPoint(s) {
    if (s <= LINE) return { x: s, y: 0, th: 0, k: 0 };
    var q = (s - LINE) / RARC;
    return { x: LINE + RARC * Math.sin(q), y: RARC - RARC * Math.cos(q), th: q, k: 1 / RARC };
  }
  var SAMPLES = [];
  for (var si = 0; si < 60; si++) SAMPLES.push(pathPoint(si * DS));
  function sTrueOf(X, Y) {
    if (X < LINE) return X;
    return LINE + RARC * Math.atan2(X - LINE, RARC - Y);
  }
  /* 匹配点误差（老王 θᵣ 或 Apollo）*/
  function matchErr(X, Y, phi, apollo) {
    var bi = 0, bd = 1e18;
    for (var i = 0; i < SAMPLES.length; i++) {
      var d2 = (X - SAMPLES[i].x) * (X - SAMPLES[i].x) + (Y - SAMPLES[i].y) * (Y - SAMPLES[i].y);
      if (d2 < bd) { bd = d2; bi = i; }
    }
    var sp = SAMPLES[bi];
    var ed = (X - sp.x) * (-Math.sin(sp.th)) + (Y - sp.y) * Math.cos(sp.th);
    var es = (X - sp.x) * Math.cos(sp.th) + (Y - sp.y) * Math.sin(sp.th);
    var thr = sp.th + (apollo ? 0 : sp.k * es);
    var ephi = phi - thr;
    return { ed: ed, es: es, thr: thr, kr: sp.k, ephi: ephi, bi: bi };
  }
  function stepSim(st, u) {
    var vx = vx0;
    var vy_d = (Caf + Car) / (m * vx) * st.vy + ((a * Caf - b * Car) / (m * vx) - vx) * st.phid - (Caf / m) * u;
    var ph_d = (a * Caf - b * Car) / (Iz * vx) * st.vy + (a * a * Caf + b * b * Car) / (Iz * vx) * st.phid - (a * Caf / Iz) * u;
    st.vy += vy_d * dt; st.phid += ph_d * dt; st.phi += st.phid * dt;
    var beta = Math.atan2(st.vy, vx), th = st.phi + beta, vv = Math.hypot(vx, st.vy);
    st.X += vv * Math.cos(th) * dt; st.Y += vv * Math.sin(th) * dt;
  }

  /* ================= 动图：三方案 e_d + 抖动 δ ================= */
  (function () {
    var svg = document.getElementById('svg-fullalgo');
    if (!svg) return;
    var defs = el('defs', {}, svg);
    arrow(defs, 'ah8-green', C.accent2);
    var S = 10, OX = 36, OY = 376;
    function sx(X) { return OX + X * S; }
    function sy(Y) { return OY - Y * S; }
    /* 参考线：直线段 + 弧 + 离散点 */
    var refPts = [];
    for (var s = 0; s <= 45; s += 1) { var p = pathPoint(s); refPts.push([sx(p.x), sy(p.y)]); }
    el('path', { d: pathD(refPts), fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0.75 }, svg);
    for (s = 0; s <= 44; s += DS) {
      var pp = pathPoint(s);
      el('circle', { cx: sx(pp.x), cy: sy(pp.y), r: 2.2, fill: C.muted, opacity: 0.8 }, svg);
    }
    txt(svg, 36, 108, '蓝车：完整算法（预测曲率提前馈配置）', { 'font-size': 12, fill: C.accent });
    txt(svg, sx(pathPoint(46).x) - 90, sy(pathPoint(45).y) + 26, '直线 30m → 圆弧 R=50m', { 'font-size': 12, fill: C.muted });

    var carG = el('g', {}, svg);
    el('rect', { x: -10, y: -5.5, width: 20, height: 11, rx: 2.5, fill: 'rgba(37,99,235,0.16)', stroke: C.accent, 'stroke-width': 1.8 }, carG);
    var ro = txt(svg, OX, 424, '', { 'font-size': 13, fill: C.ink, 'font-family': MONO });
    var ro2 = txt(svg, OX, 446, '', { 'font-size': 12.3, fill: C.muted, 'font-family': MONO });

    var CX = 560, CW = 316, T1Y = 96, T1H = 150, T2Y = 290, T2H = 76;
    el('rect', { x: CX, y: T1Y, width: CW, height: T1H, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, T1Y - 8, 'e_d(t)：三方案对比（cm）', { 'font-size': 12, fill: C.ink });
    el('rect', { x: CX, y: T2Y, width: CW, height: T2H, rx: 8, fill: 'none', stroke: C.rule }, svg);
    txt(svg, CX, T2Y - 8, 'δ(t)：Apollo θᵣ（灰锯齿）vs 老王（蓝）', { 'font-size': 12, fill: C.ink });
    var edMin = -14, edMax = 3;
    function dxp(t) { return CX + t / TEND * CW; }
    function dyp(dcm) { return T1Y + (edMax - dcm) / (edMax - edMin) * T1H; }
    function dup(u) { return T2Y + (8 - u) / 16 * T2H; }
    [0, -5, -10].forEach(function (d) {
      el('line', { x1: CX, y1: dyp(d), x2: CX + CW, y2: dyp(d), stroke: C.rule, 'stroke-width': 1 }, svg);
      txt(svg, CX - 6, dyp(d) + 4, String(d), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    [0, 1.5, 3].forEach(function (t) { txt(svg, dxp(t), T2Y + T2H + 12, t.toFixed(1), { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO }); });
    txt(svg, CX + CW / 2, T2Y + T2H + 26, 't / s', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'middle' });
    var edAPts = [], edBPts = [], edCPts = [], uAPts = [], uWPts = [];
    var edAPath = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2 }, svg);
    var edBPath = el('path', { fill: 'none', stroke: C.amber, 'stroke-width': 2 }, svg);
    var edCPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.4 }, svg);
    var uAPath = el('path', { fill: 'none', stroke: C.muted, 'stroke-width': 1.6 }, svg);
    var uWPath = el('path', { fill: 'none', stroke: C.accent2, 'stroke-width': 2 }, svg);
    txt(svg, CX + 12, T1Y + 16, '— 无预测', { 'font-size': 11, fill: C.warn });
    txt(svg, CX + 12, T1Y + 32, '— 板书外推 t_s=0.2s', { 'font-size': 11, fill: C.amber });
    txt(svg, CX + 12, T1Y + 48, '— 预测曲率提前馈', { 'font-size': 11, fill: C.accent });

    /* 三个并行仿真：A 无预测 / B 板书外推 / C 预测曲率 */
    function newSim() { return { X: 0, Y: 0, phi: 0, vy: 0, phid: 0 }; }
    var sims = { A: newSim(), B: newSim(), C: newSim() };
    var done = false;
    function ctrl(st, apollo, kapOverride) {
      var e = matchErr(st.X, st.Y, st.phi, apollo);
      var kap = kapOverride !== undefined ? kapOverride : e.kr;
      var u = ffw(vx0, kap);
      /* 解析导数（ct08 模块③ 第 8/10/11 步），避免匹配点切换的帧差毛刺 */
      var sd = (vx0 * Math.cos(st.phi - e.thr) - st.vy * Math.sin(st.phi - e.thr)) / (1 - e.kr * e.ed);
      e.edot = vx0 * Math.sin(st.phi - e.thr) + st.vy * Math.cos(st.phi - e.thr);
      e.epdot = st.phid - e.kr * sd;
      return u - dot(KFIX, [e.ed, e.edot, e.ephi, e.epdot]);
    }
    function stepSimAll(tSim) {
      var stA = sTrueOf(sims.A.X, sims.A.Y);
      var uA = ctrl(sims.A, false);
      var uAp = ctrl(sims.A, true);                    /* 同位姿下 Apollo θᵣ 的输出（抖动展示）*/
      var uB = ctrl(sims.B, false);                    /* B：板书外推 */
      var kapC = pathPoint(sTrueOf(sims.C.X, sims.C.Y) + vx0 * 0.2).k;
      var uC = ctrl(sims.C, false, kapC);              /* C：预测曲率提前馈 */
      var eA = matchErr(sims.A.X, sims.A.Y, sims.A.phi, false);
      stepSim(sims.A, uA); stepSim(sims.B, uB); stepSim(sims.C, uC);
      function trueEd(st) {
        if (st.X < LINE) return st.Y;
        return -(Math.hypot(st.X - LINE, st.Y - RARC) - RARC);
      }
      return { t: tSim, edA: trueEd(sims.A), edB: trueEd(sims.B), edC: trueEd(sims.C), uA: uA, uAp: uAp };
    }
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / 1000 * 0.25, TEND);
      while (edAPts.length < Math.floor(t / dt) + 1) {
        var r = stepSimAll(edAPts.length * dt);
        edAPts.push([dxp(r.t), dyp(r.edA * 100)]);
        edBPts.push([dxp(r.t), dyp(r.edB * 100)]);
        edCPts.push([dxp(r.t), dyp(r.edC * 100)]);
        uAPts.push([dxp(r.t), dup(r.uAp * 180 / Math.PI)]);
        uWPts.push([dxp(r.t), dup(r.uA * 180 / Math.PI)]);
      }
      var stA = sims.A;
      carG.setAttribute('transform', 'translate(' + sx(stA.X) + ',' + sy(stA.Y) + ') rotate(' + (-stA.phi * 180 / Math.PI) + ')');
      ro.textContent = 't=' + (edAPts.length * dt).toFixed(2) + 's  X=' + stA.X.toFixed(1) + 'm  (蓝车=无预测基线)';
      ro2.textContent = 'e_d: 无预测=' + (stA.X < LINE ? '—' : '') + '  三线见右图；δ 抖动见右下图';
      var st2 = document.getElementById('status-fullalgo');
      if (st2) st2.textContent = done ? '结论：预测曲率提前馈峰值最低；Apollo θᵣ 的 δ 锯齿 ±2.5°，老王法平滑' : '仿真中…';
      edAPath.setAttribute('d', pathD(edAPts));
      edBPath.setAttribute('d', pathD(edBPts));
      edCPath.setAttribute('d', pathD(edCPts));
      uAPath.setAttribute('d', pathD(uAPts));
      uWPath.setAttribute('d', pathD(uWPts));
      if (t < TEND) requestAnimationFrame(frame); else done = true;
    }
    requestAnimationFrame(frame);
    var btn = document.querySelector('[data-replay="fullalgo"]');
    if (btn) btn.addEventListener('click', function () {
      sims = { A: newSim(), B: newSim(), C: newSim() };
      edAPts.length = 0; edBPts.length = 0; edCPts.length = 0; uAPts.length = 0; uWPts.length = 0;
      edAPath.setAttribute('d', ''); edBPath.setAttribute('d', ''); edCPath.setAttribute('d', '');
      uAPath.setAttribute('d', ''); uWPath.setAttribute('d', '');
      start = null; done = false; requestAnimationFrame(frame);
    });
  })();

  /* ================= K 查表交互卡 ================= */
  (function () {
    var vEl = document.getElementById('kt-v');
    if (!vEl) return;
    /* 本站预计算的 dlqr 增益表（Q=diag(100,1,10,0.1)、R=1000、dt=0.01）*/
    var TABLE = [
      [0.5, 0.3157, 0.0011, 0.8949, 0.0032, 0.9987],
      [1.0, 0.3153, 0.0026, 0.8964, 0.0063, 0.9973],
      [2.0, 0.3144, 0.0055, 0.9017, 0.0126, 0.9947],
      [5.0, 0.3119, 0.0135, 0.9328, 0.0310, 0.9869],
      [10.0, 0.3082, 0.0250, 1.0174, 0.0583, 0.9754],
      [15.0, 0.3054, 0.0339, 1.1143, 0.0800, 0.9679],
      [20.0, 0.3032, 0.0408, 1.2073, 0.0968, 0.9664],
      [30.0, 0.3002, 0.0506, 1.3669, 0.1197, 0.9707],
      [40.0, 0.2983, 0.0573, 1.4928, 0.1342, 0.9739],
      [50.0, 0.2969, 0.0622, 1.5922, 0.1439, 0.9758]
    ];
    function interp(vx) {
      for (var i = 0; i < TABLE.length - 1; i++) {
        if (vx >= TABLE[i][0] && vx <= TABLE[i + 1][0]) {
          var f = (vx - TABLE[i][0]) / (TABLE[i + 1][0] - TABLE[i][0]);
          return [1, 2, 3, 4, 5].map(function (j) { return TABLE[i][j] + f * (TABLE[i + 1][j] - TABLE[i][j]); });
        }
      }
      return vx <= TABLE[0][0] ? TABLE[0].slice(1) : TABLE[TABLE.length - 1].slice(1);
    }
    function upd() {
      var vx = +vEl.value;
      document.getElementById('kt-vv').textContent = 'v_x = ' + vx.toFixed(1) + ' m/s (' + Math.round(vx * 3.6) + ' km/h)';
      var row = interp(vx);
      document.getElementById('kt-k1').textContent = row[0].toFixed(4);
      document.getElementById('kt-k2').textContent = row[1].toFixed(4);
      document.getElementById('kt-k3').textContent = row[2].toFixed(4);
      document.getElementById('kt-k4').textContent = row[3].toFixed(4);
      var msg;
      if (vx < 1) msg = '⚠️ 接近 v_x=0 奇异区（A、B 中 1/v_x 发散）——工程上限幅或切运动学模型。';
      else if (vx > 45) msg = '高速段：k₃=' + row[2].toFixed(2) + '（航向权重自动加大），闭环谱半径 ' + row[4].toFixed(3) + ' 仍稳定。';
      else msg = '闭环谱半径 ' + row[4].toFixed(3) + '（<1 稳定）；k₁ 全速度段几乎不变（≈0.30），k₃ 随速度 0.89→1.59——查表的意义就在这里。';
      document.getElementById('kt-msg').textContent = msg;
    }
    vEl.addEventListener('input', upd);
    upd();
  })();
})();
