// Course 06 · 第 10 章动图：RRT* 的 choose parent 与 rewire（逐步对比 RRT 的"盲目连最近"）
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const OBST = [[70, 60, 100, 55], [250, 40, 70, 60], [380, 120, 85, 60], [120, 230, 100, 55], [300, 250, 80, 50]];
  const S = [40, 340], G = [555, 50];
  // 已有树（根 S → 若干节点）
  const TREE = [
    ['S', 'a', [40, 340], [150, 290]],
    ['a', 'b', [150, 290], [260, 320]],
    ['a', 'x1', [150, 290], [230, 200]],
    ['x1', 'x2', [230, 200], [330, 230]],
    ['x1', 'c', [230, 200], [180, 130]],
    ['c', 'd', [180, 130], [260, 90]],
  ];
  const XNEW = [330, 170];
  const NEIGH = [['x1', [230, 200], 'x₁'], ['x2', [330, 230], 'x₂'], ['c', [180, 130], 'x_near']];
  let timer = null;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 600 380');
    el('rect', { x: 0, y: 0, width: 600, height: 380, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], rx: 6, fill: '#2b2b33', stroke: 'rgba(255,255,255,0.15)' }, svg);
    const defs = el('defs', {}, svg);
    // 已有树
    for (const [, , a, b] of TREE) el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(124,58,237,0.8)', 'stroke-width': 2.4 }, svg);
    for (const [id, , x, y] of TREE) {
      el('circle', { cx: x, cy: y, r: 6, fill: '#7c3aed' }, svg);
      if (id !== 'S') el('text', { x: x + 9, y: y - 6, 'font-size': 12, fill: '#a78bfa', 'font-weight': 700 }, svg).textContent = id;
    }
    el('circle', { cx: S[0], cy: S[1], r: 9, fill: '#59c26f' }, svg);
    el('text', { x: S[0], y: S[1] + 26, 'text-anchor': 'middle', 'font-size': 12, fill: '#59c26f', 'font-weight': 700 }, svg).textContent = 'Start';
    el('circle', { cx: G[0], cy: G[1], r: 9, fill: '#f5b940' }, svg);
    el('text', { x: G[0], y: G[1] - 16, 'text-anchor': 'middle', 'font-size': 12, fill: '#f5b940', 'font-weight': 700 }, svg).textContent = 'Goal';
    const gRange = el('g', { id: 'g-range' }, svg);
    const gNew = el('g', { id: 'g-new' }, svg);
    return { gRange, gNew };
  }

  function animate(svg, status) {
    if (timer) clearTimeout(timer);
    const { gRange, gNew } = build(svg);
    const seg = (pts, color, width, dash) => el('line', { x1: pts[0][0], y1: pts[0][1], x2: pts[1][0], y2: pts[1][1],
      stroke: color, 'stroke-width': width || 3, 'stroke-dasharray': dash || '' }, gNew);
    // Step 1：sample x_rand + nearest + steer
    status.textContent = 'Step 1：sample → 最近邻 → steer 拓展得 x_new（这几步与 RRT 完全一样）';
    el('circle', { cx: XNEW[0], cy: XNEW[1], r: 7, fill: '#f0906b' }, gNew);
    // Step 2：range query
    timer = setTimeout(() => {
      gRange.innerHTML = '';
      el('circle', { cx: XNEW[0], cy: XNEW[1], r: 95, fill: 'rgba(124,58,237,0.08)', stroke: '#a78bfa', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, gRange);
      for (const [, p, lb] of NEIGH) {
        el('circle', { cx: p[0], cy: p[1], r: 5, fill: '#a78bfa' }, gRange);
        el('text', { x: p[0] - 26, y: p[1] - 8, 'font-size': 12, fill: '#a78bfa', 'font-weight': 700 }, gRange).textContent = lb;
      }
      status.textContent = 'Step 2（choose parent）：range query 找邻域点集——RRT 直接连最近的 x₂（红虚线），RRT* 用最优性准则 f = g + D 三候选取 min';
      seg([NEIGH[1][1], XNEW], '#e56a6a', 2.5, '6 4'); // RRT 盲连 x2
    }, 1700);
    // Step 3：RRT* 选父
    timer = setTimeout(() => {
      status.textContent = 'Step 3：经 x_near 回根的代价最小 → x_new 连到 x_near（紫实线），完成 choose parent——"不是眼前最近的利益，是局部最优"';
      gNew.innerHTML = '';
      el('circle', { cx: XNEW[0], cy: XNEW[1], r: 7, fill: '#f0906b' }, gNew);
      seg([NEIGH[0][1], XNEW], '#7c3aed', 3.4);
    }, 3600);
    // Step 4：rewire
    timer = setTimeout(() => {
      gRange.innerHTML = '';
      status.textContent = 'Step 4（rewire）：新节点带来解空间新信息 → 检查邻域各点"经 x_new 回根是否更短"→ x₂ 的父节点由 x₁ 改为 x_new（旧边淡出）';
      // 旧边淡化
      const oldEdge = svg.querySelectorAll('line');
      oldEdge.forEach(l => {
        const x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1');
        if (x1 === 230 && y1 === 200) { l.setAttribute('opacity', 0.25); }
      });
      const e1 = el('line', { x1: NEIGH[0][1][0], y1: NEIGH[0][1][1], x2: XNEW[0], y2: XNEW[1], stroke: 'rgba(124,58,237,0.9)', 'stroke-width': 2.4 }, svg);
      const e2 = el('line', { x1: XNEW[0], y1: XNEW[1], x2: NEIGH[1][1][0], y2: NEIGH[1][1][1], stroke: '#f5b940', 'stroke-width': 3.4 }, svg);
    }, 5500);
    timer = setTimeout(() => {
      status.textContent = '循环：每加一个新节点就 choose parent + rewire 一轮 → 树被持续优化、解不断逼近最优（对比 RRT：加完就不动了）';
    }, 7200);
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="rrtstar"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-rrtstar');
    const status = frame && frame.querySelector('#status-rrtstar');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="rrtstar"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-rrtstar');
    const status = frame && frame.querySelector('#status-rrtstar');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-rrtstar');
    const status = document.querySelector('#status-rrtstar');
    if (svg && status) animate(svg, status);
  });
})();
