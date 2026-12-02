// Course 06 · 第 5 章动图：时间分配对轨迹形状的影响与迭代优化
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // 3 个 waypoint + 起终点，同一条 minimum-snap 轨迹在不同时间分配下的形状（示意）
  const S = [60, 200], G = [560, 200];
  const WP = [[205, 200], [310, 200], [415, 200]];
  const SHAPES = [
    { name: 't 比例失衡（中段过长）', curve: 'M60,200 C140,190 170,60 205,200 C240,340 280,30 310,200 C340,370 380,60 415,200 C450,330 500,215 560,200', color: '#e56a6a' },
    { name: 't 比例失衡（两端过短）', curve: 'M60,200 C110,130 160,260 205,200 C255,140 265,260 310,200 C355,145 370,255 415,200 C460,150 510,245 560,200', color: '#f0906b' },
    { name: '优化后的合理分配', curve: 'M60,200 C120,185 165,215 205,200 C245,188 272,212 310,200 C348,190 375,212 415,200 C452,190 505,212 560,200', color: '#59c26f' },
  ];
  let timer = null, idx = 0;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 620 400');
    el('rect', { x: 0, y: 0, width: 620, height: 400, fill: 'rgba(255,255,255,0.03)' }, svg);
    // 路标点连线（pass 参考）
    el('polyline', { points: [S, ...WP, G].map(p => p.join(',')).join(' '), fill: 'none',
      stroke: 'rgba(255,255,255,0.25)', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, svg);
    const path = el('path', { id: 'traj5', d: '', fill: 'none', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, svg);
    for (const p of [S, ...WP, G]) {
      el('circle', { cx: p[0], cy: p[1], r: 8, fill: '#f5b940' }, svg);
    }
    el('circle', { cx: S[0], cy: S[1], r: 9, fill: '#59c26f' }, svg);
    el('circle', { cx: G[0], cy: G[1], r: 9, fill: '#f5b940' }, svg);
    const tS = el('text', { x: S[0], y: S[1] + 28, 'text-anchor': 'middle', 'font-size': 13, fill: '#59c26f', 'font-weight': 700 }, svg);
    tS.textContent = 'Start';
    const tG = el('text', { x: G[0], y: G[1] - 18, 'text-anchor': 'middle', 'font-size': 13, fill: '#f5b940', 'font-weight': 700 }, svg);
    tG.textContent = 'Goal';
    return path;
  }

  function animate(svg, status) {
    if (timer) clearTimeout(timer);
    const path = build(svg);
    idx = 0;
    const show = () => {
      const s = SHAPES[idx % SHAPES.length];
      path.setAttribute('d', s.curve);
      path.setAttribute('stroke', s.color);
      status.textContent = s.name + '——路标点（黄）与初始 pass（虚线）固定，仅改变各段时间分配：轨迹形状天差地别';
      idx++;
      timer = setTimeout(show, 2200);
    };
    status.textContent = '课件 Problem Definition：时间分配显著影响最终轨迹形状 → 迭代优化（Iteration 1 → 7）';
    timer = setTimeout(show, 1500);
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="timealloc"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-timealloc');
    const status = frame && frame.querySelector('#status-timealloc');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="timealloc"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-timealloc');
    const status = frame && frame.querySelector('#status-timealloc');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-timealloc');
    const status = document.querySelector('#status-timealloc');
    if (svg && status) animate(svg, status);
  });
})();
