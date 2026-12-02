/* mpv12 · Tube MPC 抗扰动循环动图
   外环 MPC 滚动规划名义轨迹（蓝）+ tube 安全域；扰动来袭（红）；
   内环反馈控制器把真实状态（橙）拉回 tube 内；滚动继续。 */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) { for (var k in attrs) { n.setAttribute(k, attrs[k]); } }
    if (parent) { parent.appendChild(n); }
    return n;
  }

  var REF_D = 'M 36 316 C 150 322 200 118 372 118 C 512 118 540 258 656 258 C 690 258 706 246 726 226';

  function buildDemo(svg) {
    if (svg.dataset.live) { return null; }
    svg.dataset.live = '1';

    var W = 760, H = 400;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    var defs = el('defs', null, svg);
    function marker(id, color) {
      var m = el('marker', { id: id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }, m);
    }
    marker('t2-arr-red', '#e5484d');
    marker('t2-arr-green', '#2f9e63');

    el('rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#fafcff' }, svg);

    // 参考轨迹（灰虚线）
    el('path', { id: 't2-ref', d: REF_D, fill: 'none', stroke: '#b9c4d4', 'stroke-width': 2, 'stroke-dasharray': '7 6' }, svg);
    // tube（粗半透明描边带）
    var tube = el('path', { d: REF_D, fill: 'none', stroke: 'rgba(58,123,213,0.13)', 'stroke-width': 56, 'stroke-linecap': 'round' }, svg);
    // 名义轨迹（蓝实线）
    el('path', { d: REF_D, fill: 'none', stroke: '#3a7bd5', 'stroke-width': 3 }, svg);

    // 图例（右上）
    var legend = el('g', { 'font-size': 12.5 }, svg);
    el('rect', { x: 520, y: 16, width: 224, height: 74, rx: 8, fill: '#ffffff', stroke: '#dde5ef' }, svg);
    el('line', { x1: 532, y1: 33, x2: 566, y2: 33, stroke: '#3a7bd5', 'stroke-width': 3 }, legend);
    el('text', { x: 574, y: 37, fill: '#43506b' }, legend).textContent = '名义轨迹（MPC 规划）';
    el('rect', { x: 534, y: 44, width: 30, height: 12, rx: 6, fill: 'rgba(58,123,213,0.16)' }, legend);
    el('text', { x: 574, y: 55, fill: '#43506b' }, legend).textContent = 'tube 不变安全域';
    el('circle', { cx: 549, cy: 73, r: 6, fill: '#ff8c42', stroke: '#fff', 'stroke-width': 1.5 }, legend);
    el('text', { x: 574, y: 77, fill: '#43506b' }, legend).textContent = '真实状态（受扰后拉回）';

    // 名义状态点（蓝）
    var nominal = el('circle', { r: 5.5, fill: '#3a7bd5', stroke: '#ffffff', 'stroke-width': 1.5 }, svg);
    // 真实尾迹
    var trail = el('polyline', { fill: 'none', stroke: 'rgba(255,140,66,0.55)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    // 真实状态点（橙）
    var real = el('circle', { r: 8, fill: '#ff8c42', stroke: '#ffffff', 'stroke-width': 2 }, svg);

    // 扰动箭头（红）
    var kickG = el('g', { opacity: 0 }, svg);
    var kickLine = el('line', { stroke: '#e5484d', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'marker-end': 'url(#t2-arr-red)' }, kickG);
    var kickText = el('text', { fill: '#e5484d', 'font-size': 14, 'font-weight': 700 }, kickG);
    kickText.textContent = '扰动来袭';

    // 回拉箭头（绿）
    var pullG = el('g', { opacity: 0 }, svg);
    var pullLine = el('line', { stroke: '#2f9e63', 'stroke-width': 3, 'stroke-linecap': 'round', 'marker-end': 'url(#t2-arr-green)' }, pullG);
    var pullText = el('text', { fill: '#2f9e63', 'font-size': 13, 'font-weight': 700 }, pullG);
    pullText.textContent = '内环反馈';

    // 状态徽标（顶部居中）
    var badgeBg = el('rect', { x: 258, y: 16, width: 244, height: 34, rx: 17, fill: '#3a7bd5', opacity: 0.92 }, svg);
    var badge = el('text', { x: 380, y: 38, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 15, 'font-weight': 700 }, svg);
    badge.textContent = '外环 MPC 滚动规划';

    return {
      tube: tube, nominal: nominal, trail: trail, real: real,
      kickG: kickG, kickLine: kickLine, kickText: kickText,
      pullG: pullG, pullLine: pullLine, pullText: pullText,
      badgeBg: badgeBg, badge: badge
    };
  }

  // 相位序列：step 对应底部说明面板高亮索引
  var PHASES = [
    { name: 'follow', dur: 2200, step: 0, s0: 0.06, s1: 0.42 },
    { name: 'kick',   dur: 600,  step: 1, dir: 1 },
    { name: 'pull',   dur: 1600, step: 2 },
    { name: 'calm',   dur: 800,  step: 3, s0: 0.42, s1: 0.52 },
    { name: 'follow', dur: 1700, step: 0, s0: 0.52, s1: 0.74 },
    { name: 'kick',   dur: 600,  step: 1, dir: -1 },
    { name: 'pull',   dur: 1600, step: 2 },
    { name: 'calm',   dur: 800,  step: 3, s0: 0.74, s1: 0.84 },
    { name: 'follow', dur: 1500, step: 0, s0: 0.84, s1: 0.96 }
  ];
  var BADGE_TXT = ['外环 MPC 滚动规划', '扰动来袭', '内环反馈 · 拉回 tube', '滚动时域继续推进'];

  function easeOut(t) { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) * (1 - t); }

  function initDemo() {
    var svg = document.getElementById('svg-tube');
    if (!svg) { return; }
    var ui = buildDemo(svg);
    if (!ui) { return; }

    var refPath = svg.querySelector('#t2-ref'); // 参考轨迹（勿按文档序取第一个 path——defs/marker 里也有 path）
    if (!refPath) { return; }
    var L = refPath.getTotalLength();
    var statusEl = document.getElementById('status-tube');

    var STEP_TXT = [
      '<b class="ok">① 外环 MPC</b>：滚动规划名义轨迹（蓝）与 tube 安全域——它是"规划器"，不直接驱动真机',
      '<b class="bad">② 扰动来袭</b>：风 / 碰撞把真实状态（橙）推离名义轨迹，逼近 tube 边缘',
      '<b class="ok">③ 内环反馈</b>：辅助控制器把真实状态拉回名义轨迹附近——始终约束在 tube 内',
      '<b class="pp">④ 滚动继续</b>：真实状态重新贴住名义轨迹，MPC 滚动时域继续推进'
    ];
    var trailPts = [];
    var phaseIdx = 0, phaseT = 0, lastTs = null, offset = 0, kickFrom = 0, lastStep = -1;
    var badgeColor = { 0: '#3a7bd5', 1: '#e5484d', 2: '#2f9e63', 3: '#7a5fd0' };

    function setStep(k) {
      if (k === lastStep) { return; }
      lastStep = k;
      if (statusEl) { statusEl.innerHTML = STEP_TXT[k]; }
      ui.badge.textContent = BADGE_TXT[k];
      ui.badgeBg.setAttribute('fill', badgeColor[k]);
    }

    function reset() {
      phaseIdx = 0; phaseT = 0; trailPts = []; offset = 0; lastStep = -1;
      ui.trail.setAttribute('points', '');
      ui.kickG.setAttribute('opacity', '0');
      ui.pullG.setAttribute('opacity', '0');
    }
    var replayBtn = document.querySelector('[data-replay="tube"]');
    if (replayBtn) { replayBtn.addEventListener('click', reset); }

    function frame(ts) {
      if (lastTs === null) { lastTs = ts; }
      var dt = Math.min(50, ts - lastTs);
      lastTs = ts;
      phaseT += dt;

      var ph = PHASES[phaseIdx];
      var t = Math.min(1, phaseT / ph.dur);
      setStep(ph.step);

      var s = 0.06, off = 0;
      if (ph.name === 'follow' || ph.name === 'calm') {
        s = ph.s0 + (ph.s1 - ph.s0) * t;
        off = 2.5 * Math.sin(s * 52);
        offset = off;
      } else if (ph.name === 'kick') {
        s = PHASES[phaseIdx - 1] && PHASES[phaseIdx - 1].s1 ? PHASES[phaseIdx - 1].s1 : s;
        kickFrom = offset;
        off = kickFrom + (26 * ph.dir - kickFrom) * easeOut(t);
        offset = off;
        ui.kickG.setAttribute('opacity', t < 0.85 ? '1' : String(Math.max(0, 1 - (t - 0.85) / 0.15)));
      } else if (ph.name === 'pull') {
        var prev = PHASES[phaseIdx - 1];
        s = prev.s1 !== undefined ? prev.s1 : s;
        off = 26 * (prev ? prev.dir : 1) * Math.exp(-3.2 * t);
        if (t > 0.96) { off = 0; }
        offset = off;
        ui.kickG.setAttribute('opacity', '0');
        ui.pullG.setAttribute('opacity', off > 5 ? '1' : '0');
      }

      // 名义点位置
      var p = refPath.getPointAtLength(s * L);
      var p2 = refPath.getPointAtLength(Math.min(L, s * L + 2));
      var p0 = refPath.getPointAtLength(Math.max(0, s * L - 2));
      var tx = p2.x - p0.x, ty = p2.y - p0.y;
      var len = Math.sqrt(tx * tx + ty * ty) || 1;
      var nx = -ty / len, ny = tx / len; // 法向
      var rx = p.x + nx * off, ry = p.y + ny * off;

      ui.nominal.setAttribute('cx', p.x); ui.nominal.setAttribute('cy', p.y);
      ui.real.setAttribute('cx', rx); ui.real.setAttribute('cy', ry);

      // 尾迹
      trailPts.push(rx, ry);
      if (trailPts.length > 180) { trailPts.splice(0, 2); }
      ui.trail.setAttribute('points', trailPts.join(' '));

      // 扰动箭头（沿法向外侧指向真实点）
      if (ph.name === 'kick') {
        var d = ph.dir || 1;
        var sx = rx + nx * 88 * d - tx / len * 26, sy = ry + ny * 88 * d - ty / len * 26;
        ui.kickLine.setAttribute('x1', sx); ui.kickLine.setAttribute('y1', sy);
        ui.kickLine.setAttribute('x2', rx + nx * 14 * d); ui.kickLine.setAttribute('y2', ry + ny * 14 * d);
        ui.kickText.setAttribute('x', sx - 24); ui.kickText.setAttribute('y', sy - 10);
        ui.tube.setAttribute('stroke', 'rgba(229,72,77,0.13)');
      } else if (ph.name === 'pull') {
        ui.pullLine.setAttribute('x1', rx); ui.pullLine.setAttribute('y1', ry);
        ui.pullLine.setAttribute('x2', p.x); ui.pullLine.setAttribute('y2', p.y);
        ui.pullText.setAttribute('x', rx + 14); ui.pullText.setAttribute('y', ry - 12);
        ui.tube.setAttribute('stroke', 'rgba(58,123,213,0.16)');
      } else {
        ui.kickG.setAttribute('opacity', '0');
        ui.pullG.setAttribute('opacity', '0');
        ui.tube.setAttribute('stroke', 'rgba(58,123,213,0.13)');
      }

      // 相位推进
      if (phaseT >= ph.dur) {
        phaseT = 0;
        phaseIdx++;
        if (phaseIdx >= PHASES.length) {
          reset();
        }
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
