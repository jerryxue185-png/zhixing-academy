// assets/refline2.js — 第二章第二节(中)动图：
//   1) svg-match   增量式匹配点查找（从上周期结果"下山"，含 L–index 曲线）
//   2) svg-stitch  轨迹拼接（去尾补头、只算新点、辅助点等式约束）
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
  function arrow(parent, color, id) {
    var defs = parent.querySelector('defs') || el('defs', {}, parent);
    var mk = el('marker', { id: id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }, mk);
  }
  function seto(e, o) { e.setAttribute('opacity', o); }

  /* ================= 动图 1：增量式匹配点查找 ================= */
  (function () {
    var svg = document.getElementById('svg-match');
    if (!svg) return;
    arrow(svg, C.accent2, 'mtG'); arrow(svg, C.purple, 'mtP');
    // 上半：导航路径点
    var pts = [], N = 14, X0 = 62, DX = 58;
    for (var i = 0; i < N; i++) pts.push([X0 + i * DX, 168 + 14 * Math.sin(i * 0.9 + 0.5)]);
    el('path', { d: pathD(pts), fill: 'none', stroke: '#94a3b8', 'stroke-width': 2, opacity: 0.5 }, svg);
    var dots = [];
    pts.forEach(function (p, k) {
      dots.push(el('circle', { cx: p[0], cy: p[1], r: 4, fill: '#64748b' }, svg));
      txt(svg, p[0], p[1] + 24, String(k), { 'text-anchor': 'middle', fill: C.muted, 'font-size': '10px', 'font-family': MONO });
    });
    txt(svg, 450, 24, '导航路径点（index 0…13）', { 'text-anchor': 'middle', 'class': 't-label' });
    // 车：本周期位置（index 8 上方略偏右）
    var CAR = [pts[8][0] + 4, pts[8][1] - 92];
    var carG = el('g', { opacity: 0, transform: 'translate(' + CAR[0] + ',' + CAR[1] + ')' }, svg);
    el('rect', { x: -17, y: -11, width: 34, height: 22, rx: 4, fill: C.accent }, carG);
    txt(carG, 0, 4, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '11px', 'font-weight': '700' });
    txt(carG, 0, 26, '本周期位置', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '10px', 'font-weight': '700' });
    // 上周期匹配点 index 7
    var prevDot = el('circle', { cx: pts[7][0], cy: pts[7][1], r: 7, fill: C.accent2, stroke: '#fff', 'stroke-width': 2, opacity: 0 }, svg);
    var prevLab = txt(svg, pts[7][0], pts[7][1] - 16, '上周期匹配点 (7)', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    // 本周期匹配点 index 8
    var curDot = el('circle', { cx: pts[8][0], cy: pts[8][1], r: 8, fill: C.warn, stroke: '#fff', 'stroke-width': 2.5, opacity: 0 }, svg);
    var curLab = txt(svg, pts[8][0], pts[8][1] - 40, '本周期匹配点 (8) ✓', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 灰色扫描线（普通方案：从头）与绿色扫描线
    var grayLine = el('line', { x1: CAR[0], y1: CAR[1], x2: CAR[0], y2: CAR[1], stroke: '#9aa7b8', 'stroke-width': 1.5, opacity: 0 }, svg);
    var greenLine = el('line', { x1: CAR[0], y1: CAR[1], x2: CAR[0], y2: CAR[1], stroke: C.accent2, 'stroke-width': 2.5, opacity: 0 }, svg);
    var Llab = txt(svg, CAR[0] + 12, CAR[1] + 20, '', { fill: C.muted, 'font-size': '11px', 'font-family': MONO, opacity: 0 });
    // 方向判断示意（阶段 5）
    var dvec = el('g', { opacity: 0 }, svg);
    el('line', { x1: CAR[0], y1: CAR[1], x2: pts[7][0], y2: pts[7][1], stroke: C.purple, 'stroke-width': 2, 'marker-end': 'url(#mtP)' }, dvec);
    txt(dvec, (CAR[0] + pts[7][0]) / 2 - 14, (CAR[1] + pts[7][1]) / 2, 'd', { fill: C.purple, 'font-size': '13px', 'font-style': 'italic', 'font-family': 'Georgia, serif' });
    el('line', { x1: pts[7][0], y1: pts[7][1], x2: pts[7][0] + 46, y2: pts[7][1] - 8, stroke: C.amber, 'stroke-width': 2, 'marker-end': 'url(#mtO)' }, dvec);
    txt(dvec, pts[7][0] + 50, pts[7][1] - 6, 'τ', { fill: C.amber, 'font-size': '13px', 'font-style': 'italic', 'font-family': 'Georgia, serif' });
    arrow(svg, C.amber, 'mtO');
    var dotLab = txt(svg, pts[7][0] + 66, pts[7][1] + 20, 'd·τ > 0 ⇒ 往前遍历', { fill: C.ink, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    dvec.appendChild(dotLab);

    // 下半：L–index 曲线
    function Lof(k) { return Math.hypot(pts[k][0] - CAR[0], pts[k][1] - CAR[1]); }
    var LY0 = 385, LH = 118, LX0 = 62, LX1 = 858;
    var chartG = el('g', { opacity: 0 }, svg);
    el('line', { x1: LX0, y1: LY0, x2: LX1, y2: LY0, stroke: C.rule, 'stroke-width': 1.5 }, chartG);
    txt(chartG, (LX0 + LX1) / 2, LY0 + 30, 'index', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px' });
    txt(chartG, 24, LY0 - LH / 2, 'L（距离）', { fill: C.muted, 'font-size': '11px' });
    var Ls = pts.map(function (_, k) { return Lof(k); });
    var Lmin = Math.min.apply(null, Ls), Lmax = Math.max.apply(null, Ls);
    function cx(k) { return LX0 + k / (N - 1) * (LX1 - LX0); }
    function cy(L) { return LY0 - (L - Lmin) / (Lmax - Lmin) * LH; }
    var lpts = pts.map(function (_, k) { return [cx(k), cy(Ls[k])]; });
    el('path', { d: pathD(lpts), fill: 'none', stroke: C.ink, 'stroke-width': 2.2, opacity: 0.85 }, chartG);
    var gCursor = el('circle', { cx: cx(0), cy: cy(Ls[0]), r: 5, fill: '#9aa7b8', opacity: 0 }, svg);
    var vCursor = el('circle', { cx: cx(7), cy: cy(Ls[7]), r: 6, fill: C.accent2, opacity: 0 }, svg);
    var stopCursor = el('circle', { cx: cx(8), cy: cy(Ls[8]), r: 6, fill: C.warn, opacity: 0 }, svg);
    txt(svg, LX0 + (LX1 - LX0) / 2, 318, 'L–index 曲线：找匹配点 = 找谷底', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '12px', opacity: 0 });
    var chartTitle = svg.lastChild;

    var status = document.getElementById('status-match');
    var TL = [1700, 1700, 1500, 2200, 1700, 2000, 2800];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[7] + 900, start = null;
    function reset() {
      [carG, prevDot, prevLab, curDot, curLab, grayLine, greenLine, Llab, dvec, chartG, gCursor, vCursor, stopCursor, chartTitle].forEach(function (e) { seto(e, 0); });
      dots.forEach(function (d) { d.setAttribute('fill', '#64748b'); d.setAttribute('r', 4); });
    }
    function moveLine(line, k) { line.setAttribute('x2', pts[k][0]); line.setAttribute('y2', pts[k][1]); }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      reset();
      seto(carG, 1);
      if (t < TT[1]) {
        seto(prevDot, 1); seto(prevLab, 1);
        status.innerHTML = '<b>场景</b>：上个规划周期找到了匹配点 index 7（绿）——把结果保存下来，本周期车前进到了新位置';
      } else if (t < TT[2]) {
        seto(prevDot, 1); seto(prevLab, 1); seto(grayLine, 0.7); seto(gCursor, 0.9); seto(chartG, 1); seto(chartTitle, 1);
        var u = (t - TT[1]) / TL[1];
        var k = Math.min(8, Math.floor(u * 14));
        moveLine(grayLine, k); gCursor.setAttribute('cx', cx(k)); gCursor.setAttribute('cy', cy(Ls[k]));
        Llab.textContent = 'L[' + k + ']=' + Ls[k].toFixed(0); seto(Llab, 1);
        status.innerHTML = '<b class="bad">普通做法</b>：每个周期都从 index 0 开始遍历——导航路径很长时，每次遍历都很费时';
      } else if (t < TT[3]) {
        seto(prevDot, 1); seto(prevLab, 1); seto(chartG, 1); seto(chartTitle, 1); seto(vCursor, 1);
        dots[7].setAttribute('fill', C.accent2); dots[7].setAttribute('r', 6);
        status.innerHTML = '<b class="ok">改进</b>：以上周期匹配点（index 7）为起点开始遍历——迭代点已经贴着谷底';
      } else if (t < TT[4]) {
        seto(prevDot, 1); seto(prevLab, 1); seto(greenLine, 1); seto(vCursor, 1); seto(chartG, 1); seto(chartTitle, 1); seto(Llab, 1);
        var u2 = (t - TT[3]) / TL[3];
        var k2 = 7 + Math.min(2, Math.floor(u2 * 3.2));
        moveLine(greenLine, k2);
        Llab.textContent = 'L[' + k2 + ']=' + Ls[k2].toFixed(0);
        vCursor.setAttribute('cx', cx(k2)); vCursor.setAttribute('cy', cy(Ls[k2]));
        dots[k2] && dots[k2].setAttribute('fill', C.accent2);
        status.innerHTML = '<b class="pp">遍历中</b>：L 一直在减小——还在逼近匹配点（在 L–index 曲线上就是继续下山）';
      } else if (t < TT[5]) {
        [prevDot, prevLab, curDot, curLab].forEach(function (e) { seto(e, 1); });
        seto(chartG, 1); seto(chartTitle, 1); seto(stopCursor, 1); seto(vCursor, 0.5);
        dots[8].setAttribute('fill', C.warn); dots[8].setAttribute('r', 7);
        status.innerHTML = '<b class="ok">发现 L[9] > L[8]</b>：立刻退出遍历——本周期匹配点 = index 8（只走了 2 步，而不是 9 步）';
      } else if (t < TT[6]) {
        [curDot, curLab, dvec].forEach(function (e) { seto(e, 1); });
        seto(prevDot, 1);
        status.innerHTML = '<b class="pp">先判断方向</b>：d·τ > 0 往前遍历，d·τ < 0 往后，|d·τ| < 10⁻³ 直接沿用上周期匹配点';
      } else {
        seto(chartG, 1); seto(chartTitle, 1); seto(stopCursor, 1); seto(curDot, 1); seto(curLab, 1);
        status.innerHTML = '<b class="ok">本质是梯度下降</b>：普通方案每次回到山顶从头下山；增量方案从上次的迭代点继续下山——<b>d</b>·<b>τ</b> 扮演梯度的角色';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="match"]').addEventListener('click', function () { start = null; });
  })();

  /* ================= 动图 2：轨迹拼接 ================= */
  (function () {
    var svg = document.getElementById('svg-stitch');
    if (!svg) return;
    var NSn = 20, SX0 = 80, SDX = 40, SY = 150;
    var spts = [];
    for (var i = 0; i < NSn; i++) spts.push([SX0 + i * SDX, SY + 10 * Math.sin(i * 0.55)]);
    txt(svg, 450, 26, '参考线点列（总点数固定）', { 'text-anchor': 'middle', 'class': 't-label' });
    el('path', { d: pathD(spts), fill: 'none', stroke: '#94a3b8', 'stroke-width': 2, opacity: 0.5 }, svg);
    var rawDots = [], smDots = [];
    spts.forEach(function (p) {
      rawDots.push(el('circle', { cx: p[0], cy: p[1], r: 4, fill: C.ink, opacity: 0 }, svg));
    });
    // 平滑结果点列：整体上移显示，并用浅蓝虚线连成"平滑后的参考线"
    var SM_DY = -36;
    spts.forEach(function (p) {
      smDots.push(el('circle', { cx: p[0], cy: p[1] + SM_DY, r: 4.5, fill: C.accent, opacity: 0 }, svg));
    });
    var smLine = el('path', { d: pathD(spts.map(function (p) { return [p[0], p[1] + SM_DY]; })), fill: 'none', stroke: C.accent, 'stroke-width': 1.8, 'stroke-dasharray': '5 4', opacity: 0 }, svg);
    txt(svg, spts[0][0] - 6, SY + SM_DY - 14, '平滑后', { 'text-anchor': 'start', fill: C.accent, 'font-size': '10px', opacity: 0 });
    var smLineLab = svg.lastChild;
    txt(svg, spts[0][0] - 6, SY + 26, '平滑前', { 'text-anchor': 'start', fill: C.muted, 'font-size': '10px', opacity: 0 });
    var rawLab = svg.lastChild;
    // 上周期窗口 [2..17]，本周期窗口 [4..19]
    var OW = [2, 17], NW = [4, 19];
    function band(w, color, op) {
      return el('rect', { x: spts[w[0]][0] - 22, y: SY - 46, width: (spts[w[1]][0] - spts[w[0]][0]) + 44, height: 92, rx: 12, fill: color, opacity: 0 }, svg);
    }
    var oldBand = band(OW, 'rgba(217,119,6,0.10)');
    var newBand = band(NW, 'rgba(124,58,237,0.10)');
    var obT = txt(svg, spts[OW[0]][0] + 60, SY - 54, '上周期窗口', { fill: C.amber, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var nbT = txt(svg, spts[NW[1]][0] - 30, SY + 66, '本周期窗口（前移 2 点）', { 'text-anchor': 'end', fill: C.purple, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    // 车与位移箭头
    var carG = el('g', { opacity: 0 }, svg);
    el('rect', { x: -15, y: -9, width: 30, height: 18, rx: 4, fill: C.accent }, carG);
    txt(carG, 0, 4, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '10px', 'font-weight': '700' });
    function carAt(k) { carG.setAttribute('transform', 'translate(' + spts[k][0] + ',' + (SY - 78) + ')'); }
    carAt(3);
    var mvA = el('line', { x1: spts[3][0], y1: SY - 78, x2: spts[5][0], y2: SY - 78, stroke: C.warn, 'stroke-width': 2.5, opacity: 0 }, svg);
    arrow(svg, C.warn, 'stW');
    mvA.setAttribute('marker-end', 'url(#stW)');
    var mvT = txt(svg, spts[4][0], SY - 90, '100 ms 内车只挪了一点', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '11px', opacity: 0 });
    // 去尾补头标记
    var dropG = el('g', { opacity: 0 }, svg);
    [2, 3].forEach(function (k) {
      el('line', { x1: spts[k][0] - 7, y1: spts[k][1] - 7, x2: spts[k][0] + 7, y2: spts[k][1] + 7, stroke: C.warn, 'stroke-width': 2.5 }, dropG);
      el('line', { x1: spts[k][0] - 7, y1: spts[k][1] + 7, x2: spts[k][0] + 7, y2: spts[k][1] - 7, stroke: C.warn, 'stroke-width': 2.5 }, dropG);
    });
    txt(dropG, spts[2][0], SY + 44, '去掉旧尾部 2 点', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '11px', 'font-weight': '700' });
    var addG = el('g', { opacity: 0 }, svg);
    [18, 19].forEach(function (k) {
      el('circle', { cx: spts[k][0], cy: spts[k][1], r: 7, fill: 'none', stroke: C.accent2, 'stroke-width': 2.5 }, addG);
    });
    txt(addG, spts[18][0] - 8, SY - 42, '拼上新头部 2 点', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '11px', 'font-weight': '700' });
    // 辅助点 P1 P2（index 16,17 上周期已平滑）
    var auxG = el('g', { opacity: 0 }, svg);
    [16, 17].forEach(function (k, j) {
      el('rect', { x: spts[k][0] - 12, y: spts[k][1] - 12, width: 24, height: 24, rx: 5, fill: 'none', stroke: C.amber, 'stroke-width': 2 }, auxG);
      txt(auxG, spts[k][0], spts[k][1] - 18, 'P' + (j + 1), { 'text-anchor': 'middle', fill: C.amber, 'font-size': '11px', 'font-weight': '700' });
    });
    txt(auxG, spts[16][0] + 40, SY + 66, '等式约束钉死（上周结果）', { 'text-anchor': 'middle', fill: C.amber, 'font-size': '11px', 'font-weight': '700' });
    // 新点 ±0.1 标注
    var newLab = txt(svg, spts[19][0] - 6, SY + 44, '新点 ±0.1', { 'text-anchor': 'middle', fill: C.purple, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    var scaleLab = txt(svg, 450, 335, '', { 'text-anchor': 'middle', fill: C.ink, 'font-size': '13px', 'font-weight': '700', 'font-family': MONO, opacity: 0 });

    var status = document.getElementById('status-stitch');
    var TL = [2000, 1700, 1900, 2100, 1900, 2400];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[6] + 900, start = null;
    function reset() {
      rawDots.concat(smDots).forEach(function (d) { seto(d, 0); });
      [oldBand, newBand, obT, nbT, carG, mvA, mvT, dropG, addG, auxG, newLab, scaleLab, smLine, smLineLab, rawLab].forEach(function (e) { seto(e, 0); });
    }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      reset();
      if (t < TT[1]) {
        seto(oldBand, 1); seto(obT, 1); seto(carG, 1); seto(smLine, 1); seto(smLineLab, 1); seto(rawLab, 1);
        rawDots.forEach(function (d, k) { if (k >= OW[0] && k <= OW[1]) seto(d, 0.9); });
        smDots.forEach(function (d, k) { if (k >= OW[0] && k <= OW[1]) seto(d, 0.9); });
        status.innerHTML = '<b>上个周期</b>：下排黑点 = 平滑前的参考线，上排蓝点 = 平滑后的结果——两者都保存下来';
      } else if (t < TT[2]) {
        seto(oldBand, 0.5); seto(obT, 1); seto(newBand, 1); seto(nbT, 1); seto(carG, 1); seto(mvA, 1); seto(mvT, 1); seto(smLine, 1); seto(smLineLab, 1); seto(rawLab, 1);
        carAt(5);
        rawDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        smDots.forEach(function (d, k) { if (k >= OW[0] && k <= OW[1]) seto(d, 0.6); });
        status.innerHTML = '<b class="pp">100 ms 后</b>：窗口向前移 2 个点——两个窗口<strong>大量重叠</strong>，重叠点的平滑结果上周已算过';
      } else if (t < TT[3]) {
        seto(oldBand, 0.4); seto(newBand, 0.9); seto(nbT, 1); seto(carG, 1); seto(dropG, 1); seto(addG, 1); seto(smLine, 1); seto(smLineLab, 1); seto(rawLab, 1);
        rawDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        smDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.6); });
        status.innerHTML = '<b class="pp">去尾补头</b>：后面新进 2 个点，前面必然多出 2 个点——去掉旧尾部、拼上新头部，总点数不变（n = 2）';
      } else if (t < TT[4]) {
        seto(newBand, 0.9); seto(nbT, 1); seto(carG, 1); seto(addG, 1); seto(scaleLab, 1); seto(smLine, 1); seto(smLineLab, 1); seto(rawLab, 1);
        rawDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        smDots.forEach(function (d, k) { if (k >= NW[0] && k <= 17) seto(d, 0.9); });
        scaleLab.textContent = 'QP 规模 = (n+2)×2 = (2+2)×2 = 8 个变量（而不是全量 16×2 = 32）';
        status.innerHTML = '<b class="ok">只算新点</b>：重复点直接复用上周结果——FEM 至少需要 3 个点，新点要借 2 个已算好的旧点作辅助';
      } else if (t < TT[5]) {
        seto(newBand, 0.9); seto(nbT, 1); seto(carG, 1); seto(auxG, 1); seto(newLab, 1); seto(scaleLab, 1); seto(smLine, 1); seto(smLineLab, 1); seto(rawLab, 1);
        rawDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        smDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        status.innerHTML = '<b class="pp">约束</b>：辅助点 P₁ P₂ 用等式约束钉死在上周平滑结果上（只作辅助，不真优化）；新点放松为 ±0.1';
      } else {
        seto(newBand, 0.9); seto(nbT, 1); seto(carG, 1); seto(auxG, 1); seto(scaleLab, 1); seto(smLine, 1); seto(smLineLab, 1); seto(rawLab, 1);
        rawDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        smDots.forEach(function (d, k) { if (k >= NW[0] && k <= NW[1]) seto(d, 0.9); });
        status.innerHTML = '<b class="ok">三板斧合体</b>：降频调度 + 增量匹配 + 轨迹拼接——参考线模块的"快"就是这么攒出来的';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="stitch"]').addEventListener('click', function () { start = null; });
  })();
})();
