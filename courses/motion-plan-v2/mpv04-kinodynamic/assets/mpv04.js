// Course 06 · 第 4 章动图：拓扑锁定——初始 pass 的形状决定优化出的轨迹
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const OBST = [[300, 110, 200, 170]]; // 中央大障碍
  const S = [60, 330], G = [545, 60];
  // 两条初始 pass：上方（考虑动力学，顺应初速度）与下方（质点最短）
  const PASS_TOP = [S, [170, 300], [290, 255], [420, 170], [500, 105], G];
  const PASS_BOT = [S, [200, 340], [340, 340], [460, 330], [560, 200], G];
  let timer = null;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 620 400');
    el('rect', { x: 0, y: 0, width: 620, height: 400, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], fill: 'url(#hatch4)', stroke: 'rgba(255,255,255,0.2)' }, svg);
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'hatch4', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('rect', { width: 10, height: 10, fill: '#23232b' }, pat);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: 'rgba(255,255,255,0.35)', 'stroke-width': 2 }, pat);
    const arrow = el('marker', { id: 'arr4', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#4fa3e3' }, arrow);
    // 初速度箭头
    el('line', { x1: S[0], y1: S[1], x2: S[0] + 70, y2: S[1] - 18, stroke: '#4fa3e3', 'stroke-width': 3, 'marker-end': 'url(#arr4)', id: 'vel-arrow', opacity: 0 }, svg);
    el('text', { x: S[0] + 42, y: S[1] - 32, 'font-size': 13, fill: '#4fa3e3', 'font-weight': 700, opacity: 0, id: 'vel-label' }, svg).textContent = '初速度';
    el('circle', { cx: S[0], cy: S[1], r: 9, fill: '#59c26f' }, svg);
    el('circle', { cx: G[0], cy: G[1], r: 9, fill: '#f5b940' }, svg);
    el('text', { x: S[0], y: S[1] + 26, 'text-anchor': 'middle', 'font-size': 13, fill: '#59c26f', 'font-weight': 700 }, svg).textContent = 'Start';
    el('text', { x: G[0], y: G[1] - 16, 'text-anchor': 'middle', 'font-size': 13, fill: '#f5b940', 'font-weight': 700 }, svg).textContent = 'Goal';
    const pTop = el('polyline', { id: 'pass-top', fill: 'none', stroke: '#59c26f', 'stroke-width': 3, 'stroke-dasharray': '7 5', points: '', opacity: 0 }, svg);
    const pBot = el('polyline', { id: 'pass-bot', fill: 'none', stroke: '#e56a6a', 'stroke-width': 3, 'stroke-dasharray': '7 5', points: '', opacity: 0 }, svg);
    const tTop = el('polyline', { id: 'traj-top', fill: 'none', stroke: '#59c26f', 'stroke-width': 4.2, points: '', opacity: 0 }, svg);
    const tBot = el('polyline', { id: 'traj-bot', fill: 'none', stroke: '#e56a6a', 'stroke-width': 4.2, points: '', opacity: 0 }, svg);
    return { pTop, pBot, tTop, tBot };
  }

  function animate(svg, status) {
    if (timer) clearTimeout(timer);
    const { pTop, pBot, tTop, tBot } = build(svg);
    const draw = (poly, pts, color) => {
      poly.setAttribute('points', pts.map(p => p.join(' ')).join(' '));
      poly.setAttribute('opacity', 0.9);
      // 平滑轨迹： Catmull-Rom 近似平滑折线（用二次贝塞尔链）
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2;
        d += ` Q ${pts[i][0]} ${pts[i][1]} ${xc} ${yc}`;
      }
      d += ` L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
      poly.setAttribute('d', d);
      poly.removeAttribute('points');
    };
    const steps = [
      [0, '场景：无人机有朝右的初速度（蓝色箭头），目标在右上——两条候选初始 pass'],
      [900, () => { draw(pTop, PASS_TOP); status.textContent = '初始 pass A（绿色虚线）：前端考虑了动力学——顺应初速度绕障碍上方，天然可行'; }],
      [1800, () => { draw(pBot, PASS_BOT); status.textContent = '初始 pass B（红色虚线）：质点模型的最短路径——从障碍下方绕（未考虑初速度）'; }],
      [2700, () => { draw(tTop, PASS_TOP); status.textContent = '后端优化 pass A：轨迹贴着初始 pass 平滑化（障碍上方，顺滑收敛）'; }],
      [3600, () => { draw(tBot, PASS_BOT); status.textContent = '后端优化 pass B：轨迹被初始 pass "锁"在障碍下方——很难穿越障碍换到另一侧（拓扑锁定）'; }],
      [4500, () => { status.textContent = '结论：不同指标选出的初始 pass 处在不同的"拓扑结构"上——优化无法跨越拓扑，前端考虑动力学 = 给后端一个"正确的家谱"'; }],
    ];
    for (const [t, act] of steps) {
      timer = setTimeout(() => { if (typeof act === 'function') act(); else status.textContent = act; }, t);
    }
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="topo"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-topo');
    const status = frame && frame.querySelector('#status-topo');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="topo"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-topo');
    const status = frame && frame.querySelector('#status-topo');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-topo');
    const status = document.querySelector('#status-topo');
    if (svg && status) animate(svg, status);
  });
})();
