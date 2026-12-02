// assets/ct12.js — 第十二讲：换道轨迹生成交互 + 稳态转向特性交互
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626')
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

  /* ================= ① 换道轨迹生成 ================= */
  var svg = document.getElementById('svg-lane');
  if (svg) {
    /* 板书换道例边界 */
    var X0 = 0, VX0 = 10, AX0 = 0, XT = 40, VXT = 20, AXT = 0;
    var YE = 10, XE = 40;
    function poly5(t, T, p0, v0, a0, pT, vT, aT) {
      var M = [
        [1, 0, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0],
        [0, 0, 2, 0, 0, 0],
        [1, T, T * T, T * T * T, T * T * T * T, T * T * T * T * T],
        [0, 1, 2 * T, 3 * T * T, 4 * T * T * T, 5 * T * T * T * T],
        [0, 0, 2, 6 * T, 12 * T * T, 20 * T * T * T]];
      var b = [p0, v0, a0, pT, vT, aT];
      /* 6x6 高斯消元 */
      var i, j, k;
      for (i = 0; i < 6; i++) {
        var piv = i;
        for (j = i + 1; j < 6; j++) if (Math.abs(M[j][i]) > Math.abs(M[piv][i])) piv = j;
        var tmp = M[i]; M[i] = M[piv]; M[piv] = tmp;
        var tb = b[i]; b[i] = b[piv]; b[piv] = tb;
        for (j = i + 1; j < 6; j++) {
          var f = M[j][i] / M[i][i];
          for (k = i; k < 6; k++) M[j][k] -= f * M[i][k];
          b[j] -= f * b[i];
        }
      }
      var c = new Array(6);
      for (i = 5; i >= 0; i--) {
        var s = b[i];
        for (k = i + 1; k < 6; k++) s -= M[i][k] * c[k];
        c[i] = s / M[i][i];
      }
      return c;
    }
    function peval(c, x, n) { /* n 阶导数 */
      var s = 0;
      for (var i = n; i < 6; i++) {
        var f = 1;
        for (var j = 0; j < n; j++) f *= (i - j);
        s += c[i] * f * Math.pow(x, i - n);
      }
      return s;
    }

    /* 面板 */
    var P0 = pn(30, 25, 440, 270, 'x-y 轨迹（几何：y(x)，与 T 无关）');
    var P1 = pn(500, 25, 390, 170, 'ẋ(t) 与 ẍ(t) 纵向');
    var P2 = pn(500, 215, 390, 170, 'y(t) 与 ÿ(t) 横向（链式法则）');
    var P3 = pn(500, 405, 390, 170, 'θ_r(t) 与 k_r(t) 接口量');
    function pn(x, y, w, h, title) {
      var g = el('g', {}, svg);
      el('rect', { x: x, y: y, width: w, height: h, fill: 'none', stroke: C.rule, 'stroke-width': 1.2, rx: 8 }, g);
      txt(g, x + 12, y + 20, title, { 'font-size': 13, fill: C.ink, 'font-weight': '600' });
      return { x: x, y: y, w: w, h: h };
    }
    function mxP(P, vv, lo, hi) { return P.x + 46 + (vv - lo) / (hi - lo) * (P.w - 66); }
    function myP(P, aa, lo, hi) { return P.y + 34 + (1 - (aa - lo) / (hi - lo)) * (P.h - 62); }
    function grid(P, fy, lo, hi, ticks, fmt) {
      ticks.forEach(function (tv) {
        var yy = fy(P, tv);
        el('line', { x1: P.x + 46, y1: yy, x2: P.x + P.w - 16, y2: yy, stroke: C.rule, 'stroke-width': 1 }, svg);
        txt(svg, P.x + 40, yy + 4, fmt ? fmt(tv) : String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
      });
    }

    /* 静态轴标 */
    [0, 10, 20, 30, 40].forEach(function (tv) {
      txt(svg, mxP(P0, tv, 0, 40), P0.y + P0.h - 12, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
    });
    txt(svg, P0.x + P0.w - 16, P0.y + P0.h - 12, 'x (m)', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end' });
    [-2, 0, 4, 8, 12].forEach(function (tv) {
      txt(svg, P0.x + 40, myP(P0, tv, -2, 12) + 4, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    txt(svg, P0.x + 14, P0.y + 34, 'y (m)', { 'font-size': 10.5, fill: C.muted });
    [P1, P2, P3].forEach(function (P, i) {
      txt(svg, P.x + P.w - 16, P.y + P.h - 12, 't (s)', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end' });
    });

    /* 起终点标记 */
    el('rect', { x: mxP(P0, 0, 0, 40) - 7, y: myP(P0, 0, -2, 12) - 5, width: 14, height: 10, fill: 'none', stroke: C.accent, 'stroke-width': 1.6 }, svg);
    el('rect', { x: mxP(P0, 40, 0, 40) - 7, y: myP(P0, 10, -2, 12) - 5, width: 14, height: 10, fill: 'none', stroke: C.accent2, 'stroke-width': 1.6 }, svg);
    txt(svg, mxP(P0, 2, 0, 40), myP(P0, 1.4, -2, 12), '起点 v=10', { 'font-size': 11, fill: C.accent });
    txt(svg, mxP(P0, 30, 0, 40), myP(P0, 8.6, -2, 12), '终点 v=20 · y=10', { 'font-size': 11, fill: C.accent2 });

    /* 动态曲线 */
    var xyPrev = el('path', { fill: 'none', stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '4 4', opacity: 0.5 }, svg);
    var xyPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.4 }, svg);
    var vxPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.2 }, svg);
    var axPath = el('path', { fill: 'none', stroke: C.purple, 'stroke-width': 1.8 }, svg);
    var yPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.2 }, svg);
    var yddPath = el('path', { fill: 'none', stroke: C.purple, 'stroke-width': 1.8 }, svg);
    var thPath = el('path', { fill: 'none', stroke: C.ink, 'stroke-width': 2.2 }, svg);
    var krPath = el('path', { fill: 'none', stroke: C.accent2, 'stroke-width': 2 }, svg);
    var carDot = el('circle', { r: 5, fill: C.warn, stroke: '#fff', 'stroke-width': 1.3 }, svg);
    var headLine = el('line', { stroke: C.warn, 'stroke-width': 1.8 }, svg);
    var prevD = { xy: '', y: '', ydd: '' };
    var raf = null;

    var tEl = document.getElementById('ln-T');
    function run() {
      if (raf) cancelAnimationFrame(raf);
      var T = +tEl.value;
      document.getElementById('ln-Tv').textContent = 'T = ' + T.toFixed(2) + ' s';
      var cx = poly5(T, T, X0, VX0, AX0, XT, VXT, AXT);
      var cy = poly5(XE, XE, 0, 0, 0, YE, 0, 0);
      var N = 400, dt = T / N;
      var xy = '', vx = '', ax = '', ys = '', ydd = '', th = '', krS = '';
      var x0 = 0, x1 = 0, x2 = 0, y1v = 0, y2v = 0, thM = 0, krM = 0, yddM = 0, vpf = 0;
      var i, t, xx, v1, a2v, yy, yp, ypp, thv, krv;
      var pts = [];
      for (i = 0; i <= N; i++) {
        t = i * dt;
        xx = peval(cx, t, 0); v1 = peval(cx, t, 1); a2v = peval(cx, t, 2);
        yy = peval(cy, xx, 0); yp = peval(cy, xx, 1); ypp = peval(cy, xx, 2);
        y1v = yp * v1; y2v = ypp * v1 * v1 + yp * a2v;
        thv = Math.atan(yp);
        krv = ypp / Math.pow(1 + yp * yp, 1.5);
        if (i === 0) { x0 = xx; }
        if (i === N) { vpf = Math.hypot(v1, y1v); }
        thM = Math.max(thM, Math.abs(thv));
        krM = Math.max(krM, Math.abs(krv));
        yddM = Math.max(yddM, Math.abs(y2v));
        xy += (xy ? 'L' : 'M') + mxP(P0, xx, 0, 40).toFixed(1) + ' ' + myP(P0, yy, -2, 12).toFixed(1);
        vx += (vx ? 'L' : 'M') + mxP(P1, t, 0, T).toFixed(1) + ' ' + myP(P1, v1, 5, 25).toFixed(1);
        ax += (ax ? 'L' : 'M') + mxP(P1, t, 0, T).toFixed(1) + ' ' + myP(P1, a2v, -8, 8).toFixed(1);
        ys += (ys ? 'L' : 'M') + mxP(P2, t, 0, T).toFixed(1) + ' ' + myP(P2, yy, -1, 11).toFixed(1);
        ydd += (ydd ? 'L' : 'M') + mxP(P2, t, 0, T).toFixed(1) + ' ' + myP(P2, y2v, -14, 14).toFixed(1);
        th += (th ? 'L' : 'M') + mxP(P3, t, 0, T).toFixed(1) + ' ' + myP(P3, thv, -0.1, 0.5).toFixed(1);
        krS += (krS ? 'L' : 'M') + mxP(P3, t, 0, T).toFixed(1) + ' ' + myP(P3, krv, -0.04, 0.04).toFixed(1);
        pts.push([t, xx, yy, thv]);
      }
      document.getElementById('ln-theta').textContent = (thM * 180 / Math.PI).toFixed(1) + '°';
      document.getElementById('ln-kappa').textContent = (krM * 1000).toFixed(1) + ' ×10⁻³ 1/m（R_min ' + (1 / krM).toFixed(0) + ' m）';
      document.getElementById('ln-ydd').textContent = yddM.toFixed(2) + ' m/s²';
      document.getElementById('ln-vp').textContent = vpf.toFixed(2) + ' m/s';
      xyPrev.setAttribute('d', prevD.xy); 
      /* 上一帧对照（灰虚线）只在 y(t)/ÿ(t) 显示 */
      xyPath.setAttribute('d', xy);
      vxPath.setAttribute('d', vx); axPath.setAttribute('d', ax);
      yPath.setAttribute('d', ys); yddPath.setAttribute('d', ydd);
      thPath.setAttribute('d', th); krPath.setAttribute('d', krS);
      prevD.y = ys; prevD.ydd = ydd; prevD.xy = xy;

      /* 图例 */
      lg(P1, [['ẋ', C.accent], ['ẍ', C.purple]]);
      lg(P2, [['y', C.accent], ['ÿ', C.purple]]);
      lg(P3, [['θ_r', C.ink], ['k_r', C.accent2]]);
      function lg(P, items) {
        var old = P.legend || [];
        old.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        P.legend = [];
        var lx = P.x + 52;
        items.forEach(function (it) {
          var t1 = txt(svg, lx, P.y + 20, it[0], { 'font-size': 11.5, fill: it[1], 'font-weight': '600', 'font-family': MONO });
          P.legend.push(t1); lx += t1.getComputedTextLength() + 16;
        });
      }

      /* 动画描绘车点 */
      var idx = 0;
      (function frame() {
        var step = 5;
        var e = Math.min(N, idx + step);
        idx = e;
        var p = pts[Math.min(e, N)];
        var cx0 = mxP(P0, p[1], 0, 40), cy0 = myP(P0, p[2], -2, 12);
        carDot.setAttribute('cx', cx0); carDot.setAttribute('cy', cy0);
        var hx = Math.cos(p[3]) * 26, hy = -Math.sin(p[3]) * 26;
        headLine.setAttribute('x1', cx0); headLine.setAttribute('y1', cy0);
        headLine.setAttribute('x2', cx0 + hx); headLine.setAttribute('y2', cy0 + hy);
        if (e < N) raf = requestAnimationFrame(frame);
      })();
    }
    tEl.addEventListener('input', run);
    document.getElementById('ln-replay').addEventListener('click', run);
    run();
  }

  /* ================= ② 稳态转向特性 ================= */
  var su = document.getElementById('svg-ustd');
  if (su) {
    var M = 1500, L = 2.5, KF = 120000, DELTA = 0.05;
    var AG = pn2(30, 25, 550, 470, '稳态横摆角速度增益 ω/δ  随 v');
    var RG = pn2(610, 25, 280, 250, '转弯半径 R(v)  δ=0.05 rad');
    function pn2(x, y, w, h, title) {
      var g = el('g', {}, su);
      el('rect', { x: x, y: y, width: w, height: h, fill: 'none', stroke: C.rule, 'stroke-width': 1.2, rx: 8 }, g);
      txt(g, x + 12, y + 20, title, { 'font-size': 13, fill: C.ink, 'font-weight': '600' });
      return { x: x, y: y, w: w, h: h };
    }
    var ALO = 0, AHI = 40;
    function axg(P, vv) { return P.x + 52 + (vv - ALO) / (AHI - ALO) * (P.w - 72); }
    function ayg(P, aa, lo, hi) { return P.y + 34 + (1 - (aa - lo) / (hi - lo)) * (P.h - 62); }
    [5, 10, 15, 20, 25, 30, 35].forEach(function (tv) {
      txt(su, axg(AG, tv), AG.y + AG.h - 12, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
    });
    txt(su, AG.x + AG.w - 16, AG.y + AG.h - 12, 'v (m/s)', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end' });
    txt(su, AG.x + 16, AG.y + 34, 'ω/δ (1/s per rad)', { 'font-size': 10.5, fill: C.muted });
    [0, 10, 20, 30, 40].forEach(function (tv) {
      txt(su, AG.x + 46, ayg(AG, tv, 0, 40) + 4, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
      el('line', { x1: AG.x + 52, y1: ayg(AG, tv, 0, 40), x2: AG.x + AG.w - 16, y2: ayg(AG, tv, 0, 40), stroke: C.rule, 'stroke-width': 1 }, su);
    });
    /* 右下图轴 */
    [0, 10, 20, 30, 35].forEach(function (tv) {
      txt(su, axg(RG, tv), RG.y + RG.h - 12, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
    });
    txt(su, RG.x + RG.w - 16, RG.y + RG.h - 12, 'v (m/s)', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end' });
    [50, 150, 250].forEach(function (tv) {
      txt(su, RG.x + 46, ayg(RG, tv, 0, 300) + 4, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
      el('line', { x1: RG.x + 52, y1: ayg(RG, tv, 0, 300), x2: RG.x + RG.w - 16, y2: ayg(RG, tv, 0, 300), stroke: C.rule, 'stroke-width': 1 }, su);
    });
    txt(su, RG.x + 14, RG.y + 34, 'R (m)', { 'font-size': 10.5, fill: C.muted });
    /* 阿克曼参考线 R = L/δ = 50 */
    el('line', { x1: axg(RG, 0), y1: ayg(RG, 50, 0, 300), x2: axg(RG, 35), y2: ayg(RG, 50, 0, 300), stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, su);
    txt(su, axg(RG, 26), ayg(RG, 50, 0, 300) - 6, '阿克曼 L/δ = 50', { 'font-size': 10.5, fill: C.muted });

    var gainPath = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2.6 }, su);
    var neutPath = el('path', { fill: 'none', stroke: C.muted, 'stroke-width': 1.3, 'stroke-dasharray': '6 4', opacity: 0.8 }, su);
    var rPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.4 }, su);
    var ucLine = el('line', { stroke: C.warn, 'stroke-width': 1.6, 'stroke-dasharray': '6 4', visibility: 'hidden' }, su);
    var ucTxt = txt(su, 0, 0, '', { 'font-size': 11, fill: C.warn, 'font-family': MONO, visibility: 'hidden' });
    var tagTxt = txt(su, 0, 0, '', { 'font-size': 15, 'font-weight': '700' });

    var aEl = document.getElementById('us-a'), krEl = document.getElementById('us-kr');
    function Kof(a_, krm) { var b_ = L - a_; return M * (b_ * KF - a_ * KF * krm) / (L * L * KF * KF * krm); }
    function gainOf(vv, K) { return vv / L / (1 + K * vv * vv); }
    function upd() {
      var a_ = +aEl.value, krm = +krEl.value;
      var b_ = L - a_;
      document.getElementById('us-av').textContent = 'a = ' + a_.toFixed(2) + ' m（b = ' + b_.toFixed(2) + '）';
      document.getElementById('us-krv').textContent = 'kr/kf = ' + krm.toFixed(2);
      var K = Kof(a_, krm);
      document.getElementById('us-K').textContent = K.toExponential(2) + ' s²/m²';
      var tag, col;
      if (K > 1e-9) { tag = '不足转向（K>0）'; col = C.accent2; }
      else if (K < -1e-9) { tag = '过度转向（K<0）'; col = C.warn; }
      else { tag = '中性转向（K=0）'; col = C.accent; }
      var tagEl = document.getElementById('us-tag');
      tagEl.textContent = tag; tagEl.style.color = col;
      var g20 = gainOf(20, K);
      document.getElementById('us-g20').textContent = g20.toFixed(2) + '（线性 v/L = 8.00）';
      var r20 = 20 / (g20 * DELTA);
      document.getElementById('us-r20').textContent = r20.toFixed(0) + ' m（阿克曼 50 m）';

      /* 增益曲线 */
      var ptsG = [], ptsN = [], ptsR = [];
      var vmax = AHI, ucr = K < 0 ? Math.sqrt(-1 / K) : Infinity;
      var gTop = 40;
      for (var vv = 0.5; vv <= AHI; vv += 0.25) {
        var gg = gainOf(vv, K);
        if (gg < gTop) ptsG.push([axg(AG, vv), ayg(AG, gg, 0, gTop)]);
        ptsN.push([axg(AG, vv), ayg(AG, vv / L, 0, gTop)]);
        if (vv <= 35) {
          var rr = vv / (gg * DELTA);
          if (rr < 300) ptsR.push([axg(RG, vv), ayg(RG, rr, 0, 300)]);
        }
      }
      gainPath.setAttribute('d', pathD(ptsG));
      neutPath.setAttribute('d', pathD(ptsN));
      rPath.setAttribute('d', pathD(ptsR));
      if (ucr < AHI) {
        ucLine.setAttribute('x1', axg(AG, ucr)); ucLine.setAttribute('y1', AG.y + 30);
        ucLine.setAttribute('x2', axg(AG, ucr)); ucLine.setAttribute('y2', AG.y + AG.h - 20);
        ucLine.setAttribute('visibility', 'visible');
        ucTxt.setAttribute('x', axg(AG, ucr) - 8); ucTxt.setAttribute('y', AG.y + 48);
        ucTxt.setAttribute('text-anchor', 'end');
        ucTxt.textContent = 'u_cr=' + ucr.toFixed(0) + ' m/s 失稳';
        ucTxt.setAttribute('visibility', 'visible');
      } else { ucLine.setAttribute('visibility', 'hidden'); ucTxt.setAttribute('visibility', 'hidden'); }
      /* 大分类标签 */
      tagTxt.setAttribute('x', AG.x + AG.w - 24); tagTxt.setAttribute('y', AG.y + 66);
      tagTxt.setAttribute('text-anchor', 'end'); tagTxt.setAttribute('fill', col);
      tagTxt.textContent = tag;
    }
    aEl.addEventListener('input', upd);
    krEl.addEventListener('input', upd);
    upd();
  }
})();
