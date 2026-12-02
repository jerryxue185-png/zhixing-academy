/* mpv13 · VO vs RVO 对比动图
   左：VO——每个智能体按"对方当前速度"选避让速度，互相预判错位 → 轨迹蛇形震荡；
   右：RVO——新速度 = 当前速度与避让速度的平均（各承担 1/2 责任）→ 平滑绕行。 */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) { for (var k in attrs) { n.setAttribute(k, attrs[k]); } }
    if (parent) { parent.appendChild(n); }
    return n;
  }

  function buildPanel(svg, px0, px1, title, titleColor) {
    var g = el('g', null, svg);
    el('rect', { x: px0, y: 12, width: px1 - px0, height: 366, rx: 10, fill: '#fafcff', stroke: '#dde5ef' }, g);
    var t = el('text', { x: (px0 + px1) / 2, y: 34, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: titleColor }, g);
    t.textContent = title;
    // 起终点
    function goal(x, y, label) {
      el('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: '#9aa7b8', 'stroke-width': 2, 'stroke-dasharray': '3 3' }, g);
      var gt = el('text', { x: x, y: y + 26, 'text-anchor': 'middle', 'font-size': 12, fill: '#8a97a8' }, g);
      gt.textContent = label;
    }
    // A 从左端出发 → goal 在右端；B 从右端出发 → goal 在左端
    goal(px1 - 40, 215, 'goal A');
    goal(px0 + 40, 215, 'goal B');
    return g;
  }

  function agentPair(parentG, px0, px1, yBase) {
    var trailA = el('polyline', { fill: 'none', stroke: 'rgba(37,99,235,0.45)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parentG);
    var trailB = el('polyline', { fill: 'none', stroke: 'rgba(16,150,72,0.45)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parentG);
    var a = el('circle', { r: 9, fill: '#2563eb', stroke: '#fff', 'stroke-width': 2 }, parentG);
    var b = el('circle', { r: 9, fill: '#109648', stroke: '#fff', 'stroke-width': 2 }, parentG);
    var la = el('text', { 'font-size': 11, 'font-weight': 700, fill: '#2563eb', 'text-anchor': 'middle' }, parentG); la.textContent = 'A';
    var lb = el('text', { 'font-size': 11, 'font-weight': 700, fill: '#109648', 'text-anchor': 'middle' }, parentG); lb.textContent = 'B';
    // 速度箭头（每控制周期刷新）
    var va = el('line', { stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'marker-end': 'url(#v13-arr-blue)', opacity: 0 }, parentG);
    var vb = el('line', { stroke: '#109648', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'marker-end': 'url(#v13-arr-green)', opacity: 0 }, parentG);
    return { trailA: trailA, trailB: trailB, a: a, b: b, la: la, lb: lb, va: va, vb: vb };
  }

  function initDemo() {
    var svg = document.getElementById('svg-vorvo');
    if (!svg || svg.dataset.live) { return; }
    svg.dataset.live = '1';
    svg.setAttribute('viewBox', '0 0 760 400');

    var defs = el('defs', null, svg);
    function marker(id, color) {
      var m = el('marker', { id: id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6.5, markerHeight: 6.5, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }, m);
    }
    marker('v13-arr-blue', '#2563eb');
    marker('v13-arr-green', '#109648');

    el('rect', { x: 0, y: 0, width: 760, height: 400, fill: '#f2f6fb' }, svg);
    el('line', { x1: 380, y1: 16, x2: 380, y2: 384, stroke: '#c9d4e2', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, svg);

    buildPanel(svg, 12, 368, 'VO：按对方当前速度避让 → 预判错位 → 震荡', '#c0392b');
    buildPanel(svg, 392, 748, 'RVO：新速度 = (当前 + 避让)/2 · 各担 1/2', '#109648');

    var pL = agentPair(svg, 12, 368, 215);
    var pR = agentPair(svg, 392, 748, 215);
    var badge = el('text', { x: 380, y: 390, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#43506b' }, svg);
    badge.textContent = '两智能体对穿换位';

    // ── 轨迹预烘焙 ──
    // VO：分段折线（每个控制周期一个转折 → 蛇形震荡），A 先上后下交织，B 镜像
    var VO_OFF = [0, -26, -40, -20, 10, 24, 12, -8, -16, -6, 0];
    // RVO：平滑半波（各让一半）
    var NSEG = VO_OFF.length - 1;      // 10 个控制周期
    var SEG = 36;                      // 每周期 36 帧
    var CYC = NSEG * SEG;              // 一轮总帧数

    function voY(s) { // s ∈ [0,1] 分段线性
      var k = Math.min(NSEG - 1, Math.floor(s * NSEG));
      var f = s * NSEG - k;
      return VO_OFF[k] + (VO_OFF[k + 1] - VO_OFF[k]) * f;
    }
    function rvoY(s) { return -34 * Math.sin(Math.PI * s); }

    var state = { frame: 0, lastTs: null, trailL: [[], []], trailR: [[], []] };

    function resetTrails() {
      state.trailL = [[], []]; state.trailR = [[], []];
      pL.trailA.setAttribute('points', ''); pL.trailB.setAttribute('points', '');
      pR.trailA.setAttribute('points', ''); pR.trailB.setAttribute('points', '');
    }
    var replayBtn = document.querySelector('[data-replay="vorvo"]');
    if (replayBtn) { replayBtn.addEventListener('click', function () { state.frame = 0; resetTrails(); }); }

    function setPos(pair, px0, px1, x, y, vx, vy, colorArr) {
      pair.a.setAttribute('cx', x); pair.a.setAttribute('cy', y);
      pair.la.setAttribute('x', x); pair.la.setAttribute('y', y + 3.5);
      var bx = px0 + px1 - x; var by = 215 - (y - 215); // B 镜像
      pair.b.setAttribute('cx', bx); pair.b.setAttribute('cy', by);
      pair.lb.setAttribute('x', bx); pair.lb.setAttribute('y', by + 3.5);
      // 速度箭头
      if (vx !== null) {
        var n = Math.sqrt(vx * vx + vy * vy) || 1;
        var ux = vx / n * 30, uy = vy / n * 30;
        pair.va.setAttribute('x1', x); pair.va.setAttribute('y1', y);
        pair.va.setAttribute('x2', x + ux); pair.va.setAttribute('y2', y + uy);
        pair.va.setAttribute('opacity', '0.9');
        pair.vb.setAttribute('x1', bx); pair.vb.setAttribute('y1', by);
        pair.vb.setAttribute('x2', bx - ux); pair.vb.setAttribute('y2', by - uy);
        pair.vb.setAttribute('opacity', '0.9');
      } else {
        pair.va.setAttribute('opacity', '0'); pair.vb.setAttribute('opacity', '0');
      }
    }

    function pushTrail(pair, which, x, y) {
      var tr = which === 0 ? pair.trailA : pair.trailB;
      var arr = which === 0 ? state.trailL : state.trailR;
      var list = arr[which === 0 ? 0 : 1];
      list.push(x, y);
      if (list.length > 240) { list.splice(0, 2); }
      tr.setAttribute('points', list.join(' '));
    }

    function frame(ts) {
      if (state.lastTs === null) { state.lastTs = ts; }
      var dt = Math.min(50, ts - state.lastTs);
      state.lastTs = ts;
      state.frame += dt / 16.7;
      var fr = state.frame;

      if (fr >= CYC + 24) { state.frame = 0; resetTrails(); }
      var ff = Math.min(fr, CYC);
      var s = ff / CYC;
      var k = Math.floor(ff / SEG);          // 当前控制周期
      var inSeg = (ff - k * SEG) / SEG;      // 周期内进度

      // VO 面板：x 匀速，y 分段折线
      var xL = 52 + s * 264;
      var yL = 215 + voY(s);
      // 周期起点的速度方向（段间位移）
      var vxl, vyl;
      if (inSeg < 0.35 && k < NSEG) {
        var dx = 264 / CYC * SEG;
        var dy = VO_OFF[k + 1] - VO_OFF[k];
        vxl = dx; vyl = dy;
      } else { vxl = null; vyl = null; }
      setPos(pL, 12, 368, xL, yL, vxl, vyl);
      pushTrail(pL, 0, xL, yL);
      pushTrail(pL, 1, 12 + 368 - xL, 215 - (yL - 215));

      // RVO 面板：平滑半波
      var xR = 432 + s * 264;
      var yR = 215 + rvoY(s);
      var vxr, vyr;
      if (inSeg < 0.35 && k < NSEG) {
        var dx2 = 264 / CYC * SEG;
        var dy2 = rvoY((k + 1) / NSEG) - rvoY(k / NSEG);
        vxr = dx2; vyr = dy2;
      } else { vxr = null; vyr = null; }
      setPos(pR, 392, 748, xR, yR, vxr, vyr);
      pushTrail(pR, 0, xR, yR);
      pushTrail(pR, 1, 392 + 748 - xR, 215 - (yR - 215));

      // 徽标
      if (fr < CYC) {
        badge.textContent = '控制周期 ' + (k + 1) + ' / ' + NSEG + '：每周期重新观测对方速度并重选';
      } else {
        badge.textContent = '循环重播';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function boot() { try { initDemo(); } catch (e) { /* 静默 */ } }

  document.addEventListener('click', boot);
  document.addEventListener('pointerdown', boot);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
