// Course 06 · 第 7 章动图：Value Iteration vs RTDP —— 更新范围的对比
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // 图结构（对应课件例：s_S → s₂ → {s₁(环), s₄} → s_G，s₃ 支线）
  const NODES = [
    { id: 'sS', x: 60, y: 210 }, { id: 's2', x: 210, y: 210 },
    { id: 's1', x: 360, y: 120 }, { id: 's4', x: 360, y: 210 },
    { id: 's3', x: 210, y: 330 }, { id: 'sG', x: 510, y: 120 },
  ];
  const EDGES = [['sS','s2'], ['s2','s1'], ['s2','s4'], ['s1','sG'], ['s4','sG'], ['sS','s3'], ['s3','s4']];
  const VI_ROUNDS = [ // VI：每轮全部节点更新（颜色加深）
    ['sS','s2','s1','s4','s3'],
    ['sS','s2','s1','s4','s3'],
    ['sS','s2','s1','s4','s3'],
  ];
  const RT_TRIALS = [ // RTDP：每轮只更新 trial 路径上的节点
    ['sS','s2','s1','sG'],
    ['sS','s2','s4','sG'],
    ['sS','s2','s1','s4','sG'],
  ];
  let timer = null;

  function build(svg, isRT) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 580 400');
    el('rect', { x: 0, y: 0, width: 580, height: 400, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const [a, b] of EDGES) {
      const na = NODES.find(n => n.id === a), nb = NODES.find(n => n.id === b);
      el('line', { x1: na.x, y1: na.y, x2: nb.x, y2: nb.y, stroke: 'rgba(255,255,255,0.25)', 'stroke-width': 2 }, svg);
    }
    const gNodes = el('g', {}, svg);
    for (const n of NODES) {
      el('circle', { cx: n.x, cy: n.y, r: 20, fill: 'rgba(255,255,255,0.08)', stroke: 'rgba(255,255,255,0.4)', 'stroke-width': 1.5, 'data-node': n.id, id: 'n-' + n.id }, gNodes);
      el('text', { x: n.x, y: n.y + 5, 'text-anchor': 'middle', 'font-size': 14, fill: '#ddd', 'font-weight': 700 }, gNodes).textContent = n.id;
    }
    const start = NODES[0], goal = NODES[5];
    el('circle', { cx: start.x, cy: start.y, r: 24, fill: 'none', stroke: '#59c26f', 'stroke-width': 2.5 }, svg);
    el('circle', { cx: goal.x, cy: goal.y, r: 24, fill: 'none', stroke: '#f5b940', 'stroke-width': 2.5 }, svg);
    return svg;
  }

  function flash(svg, ids, color) {
    for (const n of NODES) {
      const c = svg.querySelector('#n-' + n.id);
      if (c) c.setAttribute('fill', ids.includes(n.id) ? color : 'rgba(255,255,255,0.08)');
    }
  }

  function animate(svg, status, isRT) {
    if (timer) clearTimeout(timer);
    build(svg, isRT);
    let r = 0;
    const color = isRT ? 'rgba(245,185,64,0.85)' : 'rgba(124,58,237,0.75)';
    const step = () => {
      const ids = isRT ? RT_TRIALS[r % RT_TRIALS.length] : VI_ROUNDS[r % VI_ROUNDS.length];
      flash(svg, ids, color);
      status.textContent = isRT
        ? `RTDP 第 ${r + 1} 次 trial：greedy 走到终点（金 = trial 路径），只对路径上的状态做 Bellman backup——其余状态保持原值`
        : `Value Iteration 第 ${r + 1} 轮：紫 = 本轮全图更新——每个状态都要算一次 Bellman update（大部分是冗余）`;
      r++;
      timer = setTimeout(step, 1900);
    };
    step();
  }

  function runAll() {
    const vi = document.querySelector('#svg-vi');
    const rt = document.querySelector('#svg-rtdp');
    const stVi = document.querySelector('#status-vi');
    const stRt = document.querySelector('#status-rtdp');
    if (vi && stVi) animate(vi, stVi, false);
    if (rt && stRt) animate(rt, stRt, true);
  }

  document.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-replay="rtdp-cmp"]')) runAll();
  });
  document.addEventListener('pointerdown', function (ev) {
    if (ev.target.closest('[data-replay="rtdp-cmp"]')) runAll();
  });
  document.addEventListener('DOMContentLoaded', runAll);
})();
