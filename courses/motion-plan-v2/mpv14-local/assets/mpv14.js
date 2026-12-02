/* mpv14 · EGO-Planner 碰撞推离动图
   初值轨迹（不考虑碰撞）穿过障碍物 → 检查控制点发现碰撞 → A* 找表面点 p、
   得 PV 对（p, v）与"障碍物距离" d → 惩罚使控制点沿推离方向逐次外移，
   d 从 0 增到 0.8（≥ 安全阈值 0.6）→ 轨迹脱离障碍物。 */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) { for (var k in attrs) { n.setAttribute(k, attrs[k]); } }
    if (parent) { parent.appendChild(n); }
    return n;
  }

  // Catmull-Rom → 三次贝塞尔（平滑连线）
  function smoothPath(pts) {
    if (pts.length < 2) { return ''; }
    var d = 'M ' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }

  function initDemo() {
    var svg = document.getElementById('svg-ego');
    if (!svg || svg.dataset.live) { return; }
    svg.dataset.live = '1';
    svg.setAttribute('viewBox', '0 0 760 400');

    var defs = el('defs', null, svg);
    var mk = el('marker', { id: 'v14-arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: '#2f9e63' }, mk);

    el('rect', { x: 0, y: 0, width: 760, height: 400, rx: 12, fill: '#fafcff' }, svg);

    // 障碍物（栅格块）
    var obsG = el('g', null, svg);
    el('rect', { x: 340, y: 60, width: 120, height: 140, fill: '#4b5563', opacity: 0.85 }, obsG);
    for (var gx = 340; gx <= 460; gx += 20) {
      el('line', { x1: gx, y1: 60, x2: gx, y2: 200, stroke: '#ffffff', 'stroke-width': 1, opacity: 0.25 }, obsG);
    }
    for (var gy = 60; gy <= 200; gy += 20) {
      el('line', { x1: 340, y1: gy, x2: 460, y2: gy, stroke: '#ffffff', 'stroke-width': 1, opacity: 0.25 }, obsG);
    }
    var obsT = el('text', { x: 400, y: 88, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 13, 'font-weight': 700 }, obsG);
    obsT.textContent = '障碍物';

    // 起终点
    function goal(x, y, label) {
      el('circle', { cx: x, cy: y, r: 10, fill: 'none', stroke: '#9aa7b8', 'stroke-width': 2, 'stroke-dasharray': '3 3' }, svg);
      var t = el('text', { x: x, y: y + 24, 'text-anchor': 'middle', 'font-size': 12, fill: '#8a97a8' }, svg);
      t.textContent = label;
    }
    goal(60, 320, 'start');
    goal(720, 320, 'goal');

    // 分界面（过 p 垂直于 v）
    var sep = el('line', { x1: 300, y1: 200, x2: 500, y2: 200, stroke: '#e5484d', 'stroke-width': 1.5, 'stroke-dasharray': '6 4', opacity: 0 }, svg);
    var sepT = el('text', { x: 505, y: 204, 'font-size': 11.5, fill: '#e5484d', opacity: 0 }, svg);
    sepT.textContent = '分界面（过 p ⊥ v）';

    // 轨迹（随迭代更新）
    var traj = el('path', { fill: 'none', stroke: '#111827', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);

    // PV 对：p（表面点）+ v（推离箭头）
    var pDot = el('circle', { r: 5.5, fill: '#e5484d', stroke: '#fff', 'stroke-width': 1.5, opacity: 0 }, svg);
    var pT = el('text', { 'font-size': 12, 'font-weight': 700, fill: '#e5484d', opacity: 0 }, svg);
    pT.textContent = 'p';
    var vArr = el('line', { stroke: '#2f9e63', 'stroke-width': 3, 'stroke-linecap': 'round', 'marker-end': 'url(#v14-arr)', opacity: 0 }, svg);
    var vT = el('text', { 'font-size': 12.5, 'font-weight': 700, fill: '#2f9e63', opacity: 0 }, svg);
    vT.textContent = 'v（推离方向）';

    // 控制点 Q
    var qDot = el('circle', { r: 8, fill: '#ff8c42', stroke: '#fff', 'stroke-width': 2 }, svg);
    var qT = el('text', { 'font-size': 12, 'font-weight': 700, fill: '#c2410c' }, svg);
    qT.textContent = 'Q';
    var dT = el('text', { 'font-size': 13.5, 'font-weight': 700 }, svg);

    // 顶部徽标
    var badgeBg = el('rect', { x: 218, y: 14, width: 324, height: 34, rx: 17, fill: '#2563eb', opacity: 0.92 }, svg);
    var badge = el('text', { x: 380, y: 36, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 14.5, 'font-weight': 700 }, svg);

    var statusEl = document.getElementById('status-ego');

    // 迭代序列：q_y 与对应 d 值（null = 尚未获得 PV 对）
    var STEPS = [
      { qy: 170, d: null, txt: '<b class="bad">初值轨迹</b>：不考虑碰撞生成的平滑 B-spline，中间控制点 Q 落在障碍物内' },
      { qy: 185, d: null, txt: '<b class="bad">检查碰撞</b>：逐点检查发现 Q 在障碍物内 → A* 搜索最近表面点 p，得 PV 对与分界面' },
      { qy: 200, d: 0.0,  txt: '<b class="pp">迭代优化</b>：惩罚 (d − d_thr)²，Q 沿推离方向 v 外移，障碍物距离 d 逐次增大' },
      { qy: 211, d: 0.2,  txt: '<b class="pp">迭代优化</b>：d = 0.2，梯度 ∂d/∂Q = v——沿 v 方向匀增的"简单距离场"' },
      { qy: 222, d: 0.4,  txt: '<b class="pp">迭代优化</b>：d = 0.4，轨迹中部被逐渐推出障碍物' },
      { qy: 233, d: 0.6,  txt: '<b class="ok">达到阈值</b>：d = 0.6 ≥ 安全距离 d_thr，碰撞 cost 归零' },
      { qy: 244, d: 0.8,  txt: '<b class="ok">收敛</b>：轨迹脱离障碍物，继续 smooth / feasibility 优化；d 停止增长' }
    ];
    var HOLD = 1400, STEP_MS = 900, CYC = STEPS.length * STEP_MS + HOLD;
    var PY = 200, SCALE = 55; // 表面 y 与 d→px 比例

    var frame = 0, lastTs = null, cur = -1;
    var replayBtn = document.querySelector('[data-replay="ego"]');
    if (replayBtn) { replayBtn.addEventListener('click', function () { frame = 0; cur = -1; }); }

    function draw(k) {
      var st = STEPS[k];
      var qx = 400, qy = st.qy;
      // 轨迹（起终点固定、Q 抬升/下移）
      traj.setAttribute('d', smoothPath([[60, 320], [230, 320], [qx, qy], [570, 320], [720, 320]]));
      qDot.setAttribute('cx', qx); qDot.setAttribute('cy', qy);
      qT.setAttribute('x', qx + 14); qT.setAttribute('y', qy - 6);

      if (st.d === null) {
        sep.setAttribute('opacity', '0'); sepT.setAttribute('opacity', '0');
        pDot.setAttribute('opacity', '0'); pT.setAttribute('opacity', '0');
        vArr.setAttribute('opacity', '0'); vT.setAttribute('opacity', '0');
        dT.setAttribute('opacity', '0');
        badge.textContent = k === 0 ? '初值：无碰撞感知的平滑轨迹' : '检测到碰撞 → 生成 PV 对';
        badgeBg.setAttribute('fill', k === 0 ? '#6b7280' : '#e5484d');
      } else {
        sep.setAttribute('x1', '300'); sep.setAttribute('y1', PY); sep.setAttribute('x2', '500'); sep.setAttribute('y2', PY);
        sep.setAttribute('opacity', '0.9'); sepT.setAttribute('opacity', '0.9');
        pDot.setAttribute('cx', 400); pDot.setAttribute('cy', PY); pDot.setAttribute('opacity', '1');
        pT.setAttribute('x', 388); pT.setAttribute('y', PY - 10); pT.setAttribute('opacity', '1');
        vArr.setAttribute('x1', qx); vArr.setAttribute('y1', qy);
        vArr.setAttribute('x2', qx); vArr.setAttribute('y2', Math.min(qy + 30, PY + 6));
        vArr.setAttribute('opacity', k >= 2 ? '1' : '0.45');
        vT.setAttribute('x', qx + 12); vT.setAttribute('y', qy + 34); vT.setAttribute('opacity', '1');
        var dTxt = 'd = ' + st.d.toFixed(1) + (st.d >= 0.6 ? '  ✓ ≥ 0.6' : '');
        dT.textContent = dTxt;
        dT.setAttribute('x', qx + 44); dT.setAttribute('y', qy + 4);
        dT.setAttribute('fill', st.d >= 0.6 ? '#2f9e63' : '#c2410c');
        dT.setAttribute('opacity', '1');
        badge.textContent = '迭代 ' + (k - 1) + ' / 5：Q 沿 v 外移，d 增大';
        badgeBg.setAttribute('fill', st.d >= 0.6 ? '#2f9e63' : '#2563eb');
      }
      if (statusEl) { statusEl.innerHTML = st.txt; }
    }

    function ts_frame(ts) {
      if (lastTs === null) { lastTs = ts; }
      var dt = Math.min(50, ts - lastTs);
      lastTs = ts;
      frame += dt;
      var k = Math.min(STEPS.length - 1, Math.floor(frame / STEP_MS));
      if (k !== cur) { cur = k; draw(k); }
      if (frame >= CYC) { frame = 0; cur = -1; }
      requestAnimationFrame(ts_frame);
    }
    requestAnimationFrame(ts_frame);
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
