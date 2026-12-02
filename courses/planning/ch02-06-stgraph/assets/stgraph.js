// assets/stgraph.js — 第二章第六节动图：
//   1) svg-st1  ST 图构建：俯视场景（障碍物横穿）→ ST 阴影块绘制 → 避让曲线
//   2) svg-st2  SL 影响 ST：直线 path 阴影封死 → 弯 path 阴影断开 → 曲线穿过缝隙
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
  function seto(e, o) { e.setAttribute('opacity', o); }
  function smoothPath(pts) {
    if (pts.length < 3) return pathD(pts);
    var d = 'M ' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  /* ============ 动图 1：ST 图构建 ============ */
  (function () {
    var svg = document.getElementById('svg-st1');
    if (!svg) return;
    var status = document.getElementById('status-st1');
    // 上半：俯视。path 横线 y=150，x 60..600 表示 s 0..12m；障碍物从上往下 1m/s，前缘初始 l=3
    var PX0 = 60, PX1 = 600, PY = 150, PM = (PX1 - PX0) / 12;
    function SX(s) { return PX0 + s * PM; }
    function LY(l) { return PY - l * 22; }
    el('line', { x1: PX0, y1: PY, x2: PX1, y2: PY, stroke: C.ink, 'stroke-width': 2.5 }, svg);
    txt(svg, PX1 - 6, PY + 18, 'path（直线，长 s_end）', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    txt(svg, PX0 + 4, PY - 62, 'l=3m', { fill: C.muted, 'font-size': '10px' });
    // 自车
    el('rect', { x: PX0 - 4, y: PY - 10, width: 22, height: 14, rx: 3, fill: 'rgba(37,99,235,0.2)', stroke: C.accent, 'stroke-width': 2 }, svg);
    txt(svg, PX0 + 7, PY + 32, '自车', { fill: C.accent, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle' });
    // s1..s2 投影区标注
    var S1 = 4, S2 = 6;
    var t1m = txt(svg, SX(S1), PY + 34, 's₁', { fill: C.warn, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
    var t2m = txt(svg, SX(S2), PY + 34, 's₂', { fill: C.warn, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
    var tick1 = el('line', { x1: SX(S1), y1: PY - 5, x2: SX(S1), y2: PY + 5, stroke: C.warn, 'stroke-width': 1.5, opacity: 0 }, svg);
    var tick2 = el('line', { x1: SX(S2), y1: PY - 5, x2: SX(S2), y2: PY + 5, stroke: C.warn, 'stroke-width': 1.5, opacity: 0 }, svg);
    // 障碍物方块（2m 长 × 0.6m 宽）
    var obs = el('rect', { x: SX(5) - 8, y: LY(5), width: 16, height: 2 * 22, rx: 3, fill: 'rgba(220,38,38,0.75)', stroke: C.warn, 'stroke-width': 1.5 }, svg);
    var obsLab = txt(svg, SX(5) + 16, LY(4) + 20, '障碍物 1m/s →', { fill: C.warn, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    // 下半：ST 图。t 0..7 → x 60..600；s 0..12 → y 410..240
    var TX0 = 60, TX1 = 600, TY0 = 410, TM = (TY0 - 240) / 12;
    function TY(s) { return TY0 - s * TM; }
    function TT(t) { return TX0 + (TX1 - TX0) * t / 7; }
    el('line', { x1: TX0, y1: TY0, x2: TX1, y2: TY0, stroke: C.ink, 'stroke-width': 1.5 }, svg);
    el('line', { x1: TX0, y1: TY0, x2: TX0, y2: 232, stroke: C.ink, 'stroke-width': 1.5 }, svg);
    txt(svg, TX1 - 4, TY0 + 18, 't (s)', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    txt(svg, TX0 + 12, 244, 's → s_end', { fill: C.muted, 'font-size': '11px' });
    [3, 5].forEach(function (tk) {
      el('line', { x1: TT(tk), y1: TY0, x2: TT(tk), y2: 236, stroke: C.rule, 'stroke-width': 1 }, svg);
      txt(svg, TT(tk), TY0 + 14, tk + 's', { fill: C.muted, 'font-size': '10px', 'text-anchor': 'middle' });
    });
    // 阴影块（t∈[3,5], s∈[s1,s2]），动画时宽度随进度生长
    var shade = el('rect', { x: TT(3), y: TY(S2), width: 0, height: TY(S1) - TY(S2), fill: '#1a1a2e', opacity: 0 }, svg);
    var shadeLab = txt(svg, TT(4), TY(5) - 8, '阴影块：t∈[3,5] 占据 [s₁,s₂]', { fill: C.ink, 'font-size': '11px', 'font-weight': '700', opacity: 0, 'text-anchor': 'middle' });
    // 幕 3：蓝色避让曲线（从下方绕）
    var avoidPts = [[TX0, TY(0)], [TT(2), TY(1.6)], [TT(4.2), TY(3.2)], [TT(5.5), TY(5.2)], [TT(7), TY(8.5)]];
    var avoid = el('path', { d: smoothPath(avoidPts), fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }, svg);
    var avoidLab = txt(svg, TT(5.9), TY(8.5) - 10, '减速避让（下方绕）', { fill: C.accent, 'font-size': '12px', 'font-weight': '800', opacity: 0 });
    var TL = [2600, 3600, 2600], T0 = null;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        var lFront = 3;
        obs.setAttribute('y', LY(lFront + 2));
        seto(obsLab, 1); seto(t1m, 0); seto(t2m, 0); seto(tick1, 0); seto(tick2, 0);
        status.innerHTML = '<b class="pp">幕 1 · 场景</b>：以 path 为轴建 Frenet 系——障碍物（行人/自行车）以 1 m/s 匀速横穿，前缘距 path 3 m；它在 path 上的投影占据 [s₁, s₂]';
      } else if (t < TL[0] + TL[1]) {
        var prog = (t - TL[0]) / (TL[1] - 1200); // 0..1 映射 t=0..5s
        var tt = Math.min(5, prog * 5);
        obs.setAttribute('y', LY(3 - tt + 2));
        seto(obsLab, 1);
        // s1/s2 刻度与阴影
        var w = Math.max(0, Math.min(1, (tt - 3) / 2)) * (TT(5) - TT(3));
        shade.setAttribute('width', w); seto(shade, 1);
        if (tt >= 2.6) { seto(t1m, 1); seto(t2m, 1); seto(tick1, 1); seto(tick2, 1); seto(shadeLab, 1); }
        status.innerHTML = '<b class="pp">幕 2 · 逐时刻投影</b>：t=3s 前缘触线、t=5s 后缘离线——3~5s 之间 [s₁, s₂] 一直被占据（阴影块）；3 秒前、5 秒后整条 path 空闲';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        obs.setAttribute('y', LY(5 - 2));
        seto(shade, 1); seto(shadeLab, 1); seto(t1m, 1); seto(t2m, 1); seto(tick1, 1); seto(tick2, 1);
        seto(avoid, 1); seto(avoidLab, 1);
        status.innerHTML = '<b class="pp">幕 3 · 读曲线</b>：蓝色 ST 曲线在 3~5s 时始终 s &lt; s₁——障碍物先过、自车后过 = <b>减速避让</b>；从阴影上方绕过则是加速超车';
      } else {
        status.innerHTML = '<b class="ok">ST 图完成</b>：阴影下方 = 减速避让凸空间，上方 = 加速超车凸空间——两个决策取平均就撞上（非凸），选哪个交给 DP';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="st1"]').addEventListener('click', function () {
      T0 = null;
      seto(shade, 0); shade.setAttribute('width', 0); seto(shadeLab, 0);
      seto(avoid, 0); seto(avoidLab, 0);
      seto(t1m, 0); seto(t2m, 0); seto(tick1, 0); seto(tick2, 0);
    });
  })();

  /* ============ 动图 2：SL 影响 ST ============ */
  (function () {
    var svg = document.getElementById('svg-st2');
    if (!svg) return;
    var status = document.getElementById('status-st2');
    // 上半：path 对比（y 20..200）
    var AY = 120, AX0 = 60, AX1 = 600;
    // 对向车从右往左移动（迎面），自车在左端
    el('rect', { x: AX0 - 4, y: AY - 10, width: 22, height: 14, rx: 3, fill: 'rgba(37,99,235,0.2)', stroke: C.accent, 'stroke-width': 2 }, svg);
    txt(svg, AX0 + 7, AY + 30, '自车', { fill: C.accent, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'middle' });
    // path 直线（蓝）
    var linePath = el('line', { x1: AX0, y1: AY, x2: AX1, y2: AY, stroke: C.accent, 'stroke-width': 2.5 }, svg);
    // path 弯曲（紫，中间绕行下凹）
    var curvePts = [[AX0, AY], [AX0 + 150, AY], [AX0 + 230, AY + 46], [AX0 + 340, AY + 46], [AX0 + 420, AY], [AX1, AY]];
    var curve = el('path', { d: smoothPath(curvePts), fill: 'none', stroke: C.purple, 'stroke-width': 2.5, opacity: 0 }, svg);
    var lineLab = txt(svg, AX1 - 6, AY - 12, 'path（直线）', { fill: C.accent, 'font-size': '11px', 'font-weight': '700', 'text-anchor': 'end' });
    var curveLab = txt(svg, AX0 + 280, AY + 66, 'path（当前帧 SL 弯曲绕行）', { fill: C.purple, 'font-size': '11px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    // 对向车图标（动画沿直线移动，从右到左）
    var onCar = el('rect', { x: AX1 - 26, y: AY - 10, width: 22, height: 14, rx: 3, fill: 'rgba(220,38,38,0.8)' }, svg);
    var onLab = txt(svg, AX1 - 15, AY - 18, '对向车 10m/s', { fill: C.warn, 'font-size': '11px', 'font-weight': '700', opacity: 0, 'text-anchor': 'middle' });
    // 下半：ST 图（t 0..8 → x 60..600；s 0..12 → y 410..240）
    var TX0 = 60, TX1 = 600, TY0 = 410, TM = (TY0 - 240) / 12;
    function TY(s) { return TY0 - s * TM; }
    function TT(t) { return TX0 + (TX1 - TX0) * t / 8; }
    el('line', { x1: TX0, y1: TY0, x2: TX1, y2: TY0, stroke: C.ink, 'stroke-width': 1.5 }, svg);
    el('line', { x1: TX0, y1: TY0, x2: TX0, y2: 232, stroke: C.ink, 'stroke-width': 1.5 }, svg);
    txt(svg, TX1 - 4, TY0 + 18, 't (s)', { fill: C.muted, 'font-size': '11px', 'text-anchor': 'end' });
    txt(svg, TX0 + 12, 244, 's → s_end', { fill: C.muted, 'font-size': '11px' });
    // 直线 case：斜带阴影（对向车 10m/s 迎面：占据区间随 t 从远端压向自车）
    // 斜带四角：(0, s_end), (8, ~0.8), (8, ~0), (0, s_end-2)
    var band1 = el('path', {
      d: pathD([[TT(0), TY(12)], [TT(8), TY(1.2)], [TT(8), TY(0)], [TT(0), TY(10.2)]]) + ' Z',
      fill: '#1a1a2e', opacity: 0
    }, svg);
    var band1Lab = txt(svg, TT(4), TY(6.2), '阴影封死（斜带压向自车）', { fill: '#1a1a2e', 'font-size': '11px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    // 弯曲 case：阴影断开两块（t∈[0,2.6] 与 t∈[5.4,8]，中间空隙）
    var band2a = el('path', {
      d: pathD([[TT(0), TY(12)], [TT(2.6), TY(7.2)], [TT(2.6), TY(5.6)], [TT(0), TY(10.4)]]) + ' Z',
      fill: '#1a1a2e', opacity: 0
    }, svg);
    var band2b = el('path', {
      d: pathD([[TT(5.4), TY(3.6)], [TT(8), TY(1.0)], [TT(8), TY(0)], [TT(5.4), TY(2.0)]]) + ' Z',
      fill: '#1a1a2e', opacity: 0
    }, svg);
    var gapLab = txt(svg, TT(4), TY(4.6), '← 空隙：障碍物短暂离开 path', { fill: C.accent2, 'font-size': '11px', 'font-weight': '800', opacity: 0, 'text-anchor': 'middle' });
    // 绿色 DP+QP 曲线穿过空隙
    var goPts = [[TX0, TY(0)], [TT(2.5), TY(2.2)], [TT(4), TY(4.2)], [TT(5.8), TY(6.4)], [TT(8), TY(9.5)]];
    var goPath = el('path', { d: smoothPath(goPts), fill: 'none', stroke: C.accent2, 'stroke-width': 3, opacity: 0 }, svg);
    var goLab = txt(svg, TT(6.6), TY(9.5) - 10, 'DP+QP 从缝隙穿过', { fill: C.accent2, 'font-size': '12px', 'font-weight': '800', opacity: 0 });
    var TL = [2800, 3200, 2800], T0 = null;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        var prog = Math.min(1, t / (TL[0] - 600));
        onCar.setAttribute('x', AX1 - 26 - prog * (AX1 - AX0 - 60));
        seto(linePath, 1); seto(lineLab, 1); seto(curve, 0); seto(curveLab, 0);
        seto(band1, 1); seto(band1Lab, 1);
        seto(band2a, 0); seto(band2b, 0); seto(gapLab, 0); seto(goPath, 0); seto(goLab, 0);
        status.innerHTML = '<b class="pp">幕 1 · path 直线</b>：对向车迎面压来，ST 阴影连成一条斜带把自车封死——怎么规划速度都撞，除非倒车';
      } else if (t < TL[0] + TL[1]) {
        seto(linePath, 0.25); seto(lineLab, 0.25);
        seto(curve, 1); seto(curveLab, 1);
        seto(band1, 0); seto(band1Lab, 0);
        seto(band2a, 1); seto(band2b, 1); seto(gapLab, 1);
        onCar.setAttribute('x', AX0 + 330);
        status.innerHTML = '<b class="pp">幕 2 · path 变弯</b>：障碍物运行到弯绕区间时短暂离开 path——ST 阴影断开成两块。一个障碍物的阴影数量 = 它与 path 的交互次数';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(curve, 1); seto(curveLab, 1); seto(band2a, 1); seto(band2b, 1); seto(gapLab, 1);
        seto(goPath, 1); seto(goLab, 1);
        status.innerHTML = '<b class="pp">幕 3 · 起死回生</b>：绿色 DP+QP 曲线从空隙穿过——速度规划正常进行，不用倒车';
      } else {
        status.innerHTML = '<b class="ok">SL 影响 ST</b>：path 几何改变 → 障碍物在 path 上的投影改变 → ST 阴影改变 → 速度规划结果改变——这就是当前帧 SL 对当前帧 ST 的影响';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="st2"]').addEventListener('click', function () {
      T0 = null;
      [band1, band1Lab, band2a, band2b, gapLab, goPath, goLab, curveLab].forEach(function (e) { seto(e, 0); });
      seto(curve, 0); seto(linePath, 1); seto(lineLab, 1);
    });
  })();
})();
