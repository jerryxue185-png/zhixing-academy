// assets/ct10.js — 第十讲：标定实验仿真 + 油门标定表热力图 + 刹车一维曲线
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), bg: v('--bg2', '#f5f7fb')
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

  /* ---- 合成车辆（衔接第九讲电机） ---- */
  var M_MAX = 380, P_MAX = 180000, WC = P_MAX / M_MAX;          // 473.68 rad/s
  var MA = 1500, RW = 0.3, I0 = 9, ETA = 0.95, RHO = 1.225, CDA = 0.65, FR = 0.010, G = 9.81, TAU = 0.25;
  function Mmot(w, thr) { w = Math.abs(w); return thr * (w <= WC ? M_MAX : M_MAX * WC / w); }
  function aOf(vv, thr) {
    var w = vv * I0 / RW;
    var F = Mmot(w, thr) * I0 * ETA / RW;
    var Fr = MA * G * FR + 0.5 * RHO * CDA * vv * vv;
    return (F - Fr) / MA;
  }
  function aBrake(b, vv) {
    var Mb = 3000 * Math.pow(b, 0.8);
    var Fr = MA * G * FR + 0.5 * RHO * CDA * vv * vv;
    return -(Mb / RW + Fr) / MA;
  }
  function simulate(thr) {
    var dt = 0.02, T = 45, n = Math.round(T / dt);
    var ts = new Float64Array(n), vs = new Float64Array(n), as = new Float64Array(n);
    var vv = 0, Mac = 0;
    for (var i = 0; i < n; i++) {
      var Mcmd = Mmot(vv * I0 / RW, thr);
      var F = Mac * I0 * ETA / RW;
      var Fr = MA * G * FR + 0.5 * RHO * CDA * vv * vv;
      var a = (F - Fr) / MA;
      ts[i] = i * dt; vs[i] = vv; as[i] = a;
      vv += a * dt; Mac += (Mcmd - Mac) / TAU * dt;
    }
    return { ts: ts, vs: vs, as: as };
  }

  /* ================= ① 标定实验四面板 ================= */
  var svg = document.getElementById('svg-calib');
  if (svg) {
    var T_END = 45;
    /* 面板框 + 轴映射 */
    function panel(x, y, w, h, title) {
      var g = el('g', {}, svg);
      el('rect', { x: x, y: y, width: w, height: h, fill: 'none', stroke: C.rule, 'stroke-width': 1.2, rx: 8 }, g);
      txt(g, x + 12, y + 20, title, { 'font-size': 13, fill: C.ink, 'font-weight': '600' });
      return { x: x, y: y, w: w, h: h };
    }
    var P1 = panel(30, 25, 430, 265, 'thr(t) 标定输入（恒定）');
    var P2 = panel(470, 25, 430, 265, 'v(t) 车速响应');
    var P3 = panel(30, 310, 430, 265, 'a(t) 加速度响应');
    var P4 = panel(470, 310, 430, 265, 'a–v 相平面（消去 t）');
    function mx(P, t) { return P.x + 50 + t / T_END * (P.w - 70); }
    /* P2/P3/P4 底部 y */
    function myV(P, vv) { return P.y + 30 + (1 - vv / 50) * (P.h - 60); }
    var aMaxDyn = 3;
    function myA(P, aa) { return P.y + 30 + (1 - (aa + 0.5) / (aMaxDyn + 0.5)) * (P.h - 60); }
    function myPV(P, aa) { return P.y + 30 + (1 - aa / 7) * (P.h - 60); }
    function mxV(P, vv) { return P.x + 44 + vv / 50 * (P.w - 66); }

    /* 轴刻度 */
    [[P2, myV, [0, 25, 50], 'v (m/s)'], [P3, myA, null, 'a (m/s²)'], [P4, myPV, [0, 3.5, 7], 'a']].forEach(function (cfg) {
      var P = cfg[0], fy = cfg[1], ticks = cfg[2] || [0, 1.5, 3];
      ticks.forEach(function (tv) {
        var yy = fy(P, tv);
        el('line', { x1: P.x + 44, y1: yy, x2: P.x + P.w - 16, y2: yy, stroke: C.rule, 'stroke-width': 1 }, svg);
        txt(svg, P.x + 40, yy + 4, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
      });
      txt(svg, P.x + 14, P.y + P.h - 12, cfg[3], { 'font-size': 10.5, fill: C.muted });
    });
    [P1, P2, P3].forEach(function (P) {
      [0, 15, 30, 45].forEach(function (tt) {
        txt(svg, mx(P, tt), P.y + P.h - 12, String(tt), { 'font-size': 10, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
      });
      txt(svg, P.x + P.w - 16, P.y + P.h - 12, 't (s)', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end' });
    });
    [0, 25, 50].forEach(function (tv) {
      txt(svg, mxV(P4, tv), P4.y + P4.h - 12, String(tv), { 'font-size': 10, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
    });
    txt(svg, P4.x + P4.w - 16, P4.y + P4.h - 12, 'v (m/s)', { 'font-size': 10.5, fill: C.muted, 'text-anchor': 'end' });

    /* P4 参考曲线族（thr=0.2..1.0） */
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (th) {
      var pts = [];
      for (var vv = 0; vv <= 50; vv += 0.5) {
        var aa = aOf(vv, th);
        if (aa >= 0 && aa <= 7) pts.push([mxV(P4, vv), myPV(P4, aa)]);
      }
      el('path', { d: pathD(pts), fill: 'none', stroke: C.muted, 'stroke-width': 1.1, opacity: 0.4 }, svg);
      var lbl = pts.length ? pts[pts.length - 1] : null;
      if (lbl) txt(svg, lbl[0] - 34, lbl[1] - 4, 'thr=' + th, { 'font-size': 9.5, fill: C.muted, 'font-family': MONO });
    });

    /* 动态元素 */
    var thrLine = el('line', { stroke: C.accent, 'stroke-width': 2.4 }, svg);
    var thrTxt = txt(svg, 0, 0, '', { 'font-size': 11, fill: C.accent, 'font-family': MONO });
    var vPath = el('path', { fill: 'none', stroke: C.accent, 'stroke-width': 2.4 }, svg);
    var aPath = el('path', { fill: 'none', stroke: C.purple, 'stroke-width': 2.4 }, svg);
    var avPath = el('path', { fill: 'none', stroke: C.warn, 'stroke-width': 2.2 }, svg);
    var peakDot = el('circle', { r: 4.5, fill: C.warn, stroke: '#fff', 'stroke-width': 1.2 }, svg);
    var avDot = el('circle', { r: 5, fill: C.warn, stroke: '#fff', 'stroke-width': 1.3 }, svg);
    var dV = '', dA = '', dAV = '';

    var thrEl = document.getElementById('cal-thr');
    var raf = null;
    function run() {
      if (raf) cancelAnimationFrame(raf);
      var thr = +thrEl.value;
      document.getElementById('cal-thrv').textContent = 'thr = ' + thr.toFixed(2);
      thrLine.setAttribute('x1', mx(P1, 0)); thrLine.setAttribute('y1', P1.y + 30 + (1 - thr) * (P1.h - 60));
      thrLine.setAttribute('x2', mx(P1, T_END)); thrLine.setAttribute('y2', P1.y + 30 + (1 - thr) * (P1.h - 60));
      thrTxt.setAttribute('x', mx(P1, 22)); thrTxt.setAttribute('y', P1.y + 30 + (1 - thr) * (P1.h - 60) - 8);
      thrTxt.textContent = 'thr = ' + thr.toFixed(2);

      var sim = simulate(thr);
      var peakI = 0;
      for (var i = 1; i < sim.as.length; i++) if (sim.as[i] > sim.as[peakI]) peakI = i;
      aMaxDyn = Math.max(2.2, sim.as[peakI] * 1.18);
      document.getElementById('cal-peak').textContent = 'a 峰值 ' + sim.as[peakI].toFixed(2) + ' m/s² @ t=' + sim.ts[peakI].toFixed(1) + ' s';
      document.getElementById('cal-vsat').textContent = '平衡车速 ' + (sim.vs[sim.vs.length - 1] * 3.6).toFixed(0) + ' km/h';
      peakDot.setAttribute('cx', mx(P3, sim.ts[peakI]));
      peakDot.setAttribute('cy', myA(P3, sim.as[peakI]));

      dV = ''; dA = ''; dAV = '';
      var i0 = 0;
      function frame() {
        var i1 = Math.min(sim.ts.length, i0 + 9);
        for (var i = i0; i < i1; i++) {
          dV += (dV ? 'L' : 'M') + mx(P2, sim.ts[i]).toFixed(1) + ' ' + myV(P2, sim.vs[i]).toFixed(1);
          dA += (dA ? 'L' : 'M') + mx(P3, sim.ts[i]).toFixed(1) + ' ' + myA(P3, sim.as[i]).toFixed(1);
          dAV += (dAV ? 'L' : 'M') + mxV(P4, sim.vs[i]).toFixed(1) + ' ' + myPV(P4, sim.as[i]).toFixed(1);
        }
        i0 = i1;
        vPath.setAttribute('d', dV); aPath.setAttribute('d', dA); avPath.setAttribute('d', dAV);
        var cur = i1 - 1;
        avDot.setAttribute('cx', mxV(P4, sim.vs[cur]));
        avDot.setAttribute('cy', myPV(P4, sim.as[cur]));
        if (i1 < sim.ts.length) raf = requestAnimationFrame(frame);
      }
      frame();
    }
    thrEl.addEventListener('input', run);
    document.getElementById('cal-replay').addEventListener('click', run);
    run();
  }

  /* ================= ② 标定表热力图 ================= */
  var cv = document.getElementById('cv-heat');
  if (cv) {
    var W = cv.width, H = cv.height;
    var PX = 78, PY = 26, PW = W - PX - 26, PH = H - PY - 78;
    function thrFor(vv, aa) {
      var amax = aOf(vv, 1), amin = aOf(vv, 0);
      if (aa < amin - 1e-9 || aa > amax + 1e-9) return NaN;
      var lo = 0, hi = 1;
      for (var k = 0; k < 30; k++) { var mid = (lo + hi) / 2; if (aOf(vv, mid) < aa) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }
    var off = document.createElement('canvas'); off.width = W; off.height = H;
    var oc = off.getContext('2d');
    oc.fillStyle = '#fff'; oc.fillRect(0, 0, W, H);
    var NGV = 100, NGA = 50;
    for (var ig = 0; ig < NGV; ig++) {
      var vlo = ig / NGV * 50, vv = vlo + 0.25;
      for (var jg = 0; jg < NGA; jg++) {
        var alo = jg / NGA * 5, aa = alo + 0.05;
        var th = thrFor(vv, aa);
        var x = PX + vlo / 50 * PW, y = PY + PH - (alo + 0.1) / 5 * PH;
        var cw = PW / NGV + 0.6, ch = PH / NGA + 0.6;
        if (isNaN(th)) { oc.fillStyle = '#e6eaf2'; }
        else {
          var hue = 228 - th * 228;
          oc.fillStyle = 'hsl(' + hue.toFixed(0) + ',72%,' + (52 - th * 8).toFixed(0) + '%)';
        }
        oc.fillRect(x, y, cw, ch);
      }
    }
    /* 轴与刻度 */
    oc.strokeStyle = '#17233b'; oc.lineWidth = 1.6;
    oc.strokeRect(PX, PY, PW, PH);
    oc.fillStyle = '#5b6b82'; oc.font = '20px JetBrains Mono, monospace'; oc.textAlign = 'center';
    for (var vt = 0; vt <= 50; vt += 10) oc.fillText(String(vt), PX + vt / 50 * PW, H - 40);
    oc.font = '17px system-ui, sans-serif';
    oc.fillText('车速 v (m/s)', PX + PW / 2, H - 12);
    oc.textAlign = 'right'; oc.font = '20px JetBrains Mono, monospace';
    for (var at = 0; at <= 5; at += 1) {
      var ay = PY + PH - at / 5 * PH;
      oc.fillText(at.toFixed(0), PX - 10, ay + 7);
    }
    oc.save(); oc.translate(20, PY + PH / 2); oc.rotate(-Math.PI / 2); oc.textAlign = 'center';
    oc.font = '17px system-ui, sans-serif'; oc.fillText('需求加速度 a (m/s²)', 0, 0); oc.restore();
    /* 转折车速虚线 */
    var VT = WC * RW / I0;
    oc.strokeStyle = 'rgba(255,255,255,0.95)'; oc.lineWidth = 2.5; oc.setLineDash([9, 7]);
    oc.beginPath(); oc.moveTo(PX + VT / 50 * PW, PY); oc.lineTo(PX + VT / 50 * PW, PY + PH); oc.stroke();
    oc.setLineDash([]);
    oc.fillStyle = 'rgba(255,255,255,0.82)';
    var lbl = '恒扭矩/恒功率分界 ' + VT.toFixed(1) + ' m/s';
    oc.font = '16px system-ui, sans-serif';
    var tw = oc.measureText(lbl).width;
    oc.fillRect(PX + VT / 50 * PW + 4, PY + 10, tw + 14, 26);
    oc.fillStyle = '#17233b'; oc.textAlign = 'left';
    oc.fillText(lbl, PX + VT / 50 * PW + 11, PY + 28);
    /* 色标 */
    var lgX = PX + 20, lgW = 300;
    for (var li = 0; li < lgW; li++) {
      var th2 = li / lgW;
      oc.fillStyle = 'hsl(' + (228 - th2 * 228).toFixed(0) + ',72%,' + (52 - th2 * 8).toFixed(0) + '%)';
      oc.fillRect(lgX + li, H - 62, 1.4, 14);
    }
    oc.fillStyle = '#5b6b82'; oc.font = '15px JetBrains Mono, monospace';
    oc.fillText('thr=0', lgX, H - 66); oc.textAlign = 'right'; oc.fillText('thr=1', lgX + lgW, H - 66);

    var ctx = cv.getContext('2d');
    var tip = document.getElementById('heat-tip');
    function drawCross(hx, hy) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(off, 0, 0);
      if (hx != null) {
        ctx.strokeStyle = 'rgba(23,35,59,0.85)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(hx, PY); ctx.lineTo(hx, PY + PH); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(PX, hy); ctx.lineTo(PX + PW, hy); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    drawCross(null, null);
    cv.addEventListener('mousemove', function (ev) {
      var r = cv.getBoundingClientRect();
      var px = (ev.clientX - r.left) / r.width * W;
      var py = (ev.clientY - r.top) / r.height * H;
      if (px < PX || px > PX + PW || py < PY || py > PY + PH) { drawCross(null, null); tip.style.display = 'none'; return; }
      var vv = (px - PX) / PW * 50;
      var aa = (1 - (py - PY) / PH) * 5;
      var th = thrFor(vv, aa);
      drawCross(px, py);
      tip.style.display = 'block';
      tip.innerHTML = 'v = ' + vv.toFixed(1) + ' m/s (' + (vv * 3.6).toFixed(0) + ' km/h)<br>a = ' + aa.toFixed(2) + ' m/s²<br>thr = ' + (isNaN(th) ? '不可达（灰色区）' : th.toFixed(3));
      var tx = (ev.clientX - r.left) + 14, ty = (ev.clientY - r.top) + 14;
      if (tx > r.width - 190) tx -= 210;
      if (ty > r.height - 90) ty -= 100;
      tip.style.left = tx + 'px'; tip.style.top = ty + 'px';
    });
    cv.addEventListener('mouseleave', function () { drawCross(null, null); tip.style.display = 'none'; });
  }

  /* ================= ③ 刹车一维曲线 ================= */
  var sb = document.getElementById('svg-brake');
  if (sb) {
    var BX = 78, BY = 40, BW = 590, BH = 250;
    el('line', { x1: BX, y1: BY, x2: BX + BW, y2: BY, stroke: C.ink, 'stroke-width': 1.4 }, sb);
    el('line', { x1: BX, y1: BY, x2: BX, y2: BY + BH, stroke: C.ink, 'stroke-width': 1.4 }, sb);
    function bx(b) { return BX + b * BW; }
    function byy(a) { return BY + (0 - a) / 8.5 * BH; }
    [0, 0.25, 0.5, 0.75, 1].forEach(function (b) {
      txt(sb, bx(b), BY + BH + 20, String(b), { 'font-size': 11, fill: C.muted, 'text-anchor': 'middle', 'font-family': MONO });
    });
    txt(sb, BX + BW / 2, BY + BH + 42, '制动踏板开度 brake', { 'font-size': 12, fill: C.muted, 'text-anchor': 'middle' });
    [0, -2, -4, -6, -8].forEach(function (a) {
      el('line', { x1: BX, y1: byy(a), x2: BX + BW, y2: byy(a), stroke: C.rule, 'stroke-width': 1 }, sb);
      txt(sb, BX - 8, byy(a) + 4, String(a), { 'font-size': 11, fill: C.muted, 'text-anchor': 'end', 'font-family': MONO });
    });
    txt(sb, BX - 46, BY + BH / 2, 'a (m/s²)', { 'font-size': 12, fill: C.muted });
    function brakePath(vv, color, wdt) {
      var pts = [];
      for (var b = 0.01; b <= 1.0001; b += 0.01) pts.push([bx(b), byy(aBrake(b, vv))]);
      el('path', { d: pathD(pts), fill: 'none', stroke: color, 'stroke-width': wdt || 2.4 }, sb);
    }
    brakePath(10, C.ink, 2.6);
    brakePath(40, C.accent2, 2.2);
    /* 图例 */
    txt(sb, BX + BW - 10, BY + 18, 'v = 10 m/s', { 'font-size': 12, fill: C.ink, 'text-anchor': 'end', 'font-weight': '600' });
    txt(sb, BX + BW - 10, BY + 36, 'v = 40 m/s（几乎重合）', { 'font-size': 12, fill: C.accent2, 'text-anchor': 'end', 'font-weight': '600' });
    /* 差距标注：b=0.7 处两曲线间距 = 空气阻力 */
    var b0 = 0.7, a10 = aBrake(b0, 10), a40 = aBrake(b0, 40);
    el('line', { x1: bx(b0), y1: byy(a10), x2: bx(b0), y2: byy(a40), stroke: C.warn, 'stroke-width': 1.8 }, sb);
    el('circle', { cx: bx(b0), cy: byy(a10), r: 3, fill: C.warn }, sb);
    el('circle', { cx: bx(b0), cy: byy(a40), r: 3, fill: C.warn }, sb);
    txt(sb, bx(b0) + 12, byy(a40) + 16, 'Δ≈空气阻力（v=10 与 v=40 的差）', { 'font-size': 11.5, fill: C.warn });
    txt(sb, BX + 12, BY + 24, '先陡后缓：小开度分辨率高，大开度趋于饱和', { 'font-size': 12, fill: C.muted });
  }
})();
