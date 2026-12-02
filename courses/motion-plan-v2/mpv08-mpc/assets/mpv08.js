// Course 06 · 第 8 章动图：MPC 滚动时域闭环——预测多候选、选最优、执行一小段
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const OBST = [[260, 140, 110, 90]];
  const S = [60, 300], G = [555, 70];
  // 每个滚动步：当前位置 + 三条候选 rollout + 选中的那条 + 执行的小段
  const STEPS = [
    { pos: [60, 300], roll: [[60, 300], [130, 285], [200, 262], [268, 235], [330, 205], [400, 175], [470, 130], [555, 70]], pick: 1, done: [[60, 300], [110, 290]] },
    { pos: [110, 290], roll: [[110, 290], [180, 270], [250, 240], [320, 200], [395, 155], [470, 115], [555, 70]], pick: 2, done: [[110, 290], [158, 278]] },
    { pos: [158, 278], roll: [[158, 278], [225, 250], [290, 215], [355, 175], [420, 135], [490, 95], [555, 70]], pick: 0, done: [[158, 278], [205, 258]] },
    { pos: [205, 258], roll: [[205, 258], [270, 225], [335, 180], [400, 135], [465, 100], [520, 78], [555, 70]], pick: 1, done: [[205, 258], [252, 235]] },
    { pos: [252, 235], roll: [[252, 235], [315, 200], [378, 158], [440, 120], [500, 88], [540, 74], [555, 70]], pick: 0, done: [[252, 235], [298, 208]] },
    { pos: [298, 208], roll: [[298, 208], [360, 172], [422, 133], [480, 100], [530, 80], [552, 71], [555, 70]], pick: 0, done: [[298, 208], [345, 180]] },
    { pos: [345, 180], roll: [[345, 180], [405, 145], [462, 110], [510, 88], [542, 74], [553, 70], [555, 70]], pick: 0, done: [[345, 180], [392, 152]] },
    { pos: [392, 152], roll: [[392, 152], [448, 118], [498, 90], [535, 74], [550, 70], [555, 70], [555, 70]], pick: 0, done: [[392, 152], [438, 127]] },
    { pos: [438, 127], roll: [[438, 127], [488, 97], [528, 76], [548, 70], [555, 70], [555, 70], [555, 70]], pick: 0, done: [[438, 127], [480, 103]] },
    { pos: [480, 103], roll: [[480, 103], [520, 80], [545, 71], [553, 70], [555, 70], [555, 70], [555, 70]], pick: 0, done: [[480, 103], [515, 82]] },
    { pos: [515, 82], roll: [[515, 82], [542, 71], [553, 70], [555, 70], [555, 70], [555, 70], [555, 70]], pick: 0, done: [[515, 82], [542, 71]] },
  ];
  let timer = null, idx = 0;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 620 380');
    el('rect', { x: 0, y: 0, width: 620, height: 380, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], rx: 6, fill: '#2b2b33', stroke: 'rgba(255,255,255,0.2)' }, svg);
    const defs = el('defs', {}, svg);
    el('marker', { id: 'arr8', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto' }, el('g', {}, defs));
    const m = svg.querySelector('#arr8') || defs.querySelector('marker');
    const arr = defs.querySelector('marker');
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#e56a6a' }, arr);
    el('circle', { cx: S[0], cy: S[1], r: 8, fill: '#59c26f' }, svg);
    el('circle', { cx: G[0], cy: G[1], r: 8, fill: '#f5b940' }, svg);
    el('text', { x: S[0], y: S[1] + 24, 'text-anchor': 'middle', 'font-size': 12, fill: '#59c26f', 'font-weight': 700 }, svg).textContent = 'Start';
    el('text', { x: G[0], y: G[1] - 14, 'text-anchor': 'middle', 'font-size': 12, fill: '#f5b940', 'font-weight': 700 }, svg).textContent = 'Goal';
    const gRolls = el('g', { id: 'rolls8' }, svg);
    const gDone = el('g', { id: 'done8' }, svg);
    const dot = el('circle', { id: 'pos8', cx: 0, cy: 0, r: 7, fill: '#7c3aed', stroke: '#fff', 'stroke-width': 1.5 }, svg);
    return { gRolls, gDone, dot };
  }

  function animate(svg, status) {
    if (timer) clearTimeout(timer);
    const { gRolls, gDone, dot } = build(svg);
    idx = 0;
    const rollColors = ['rgba(229,106,106,0.75)', 'rgba(245,185,64,0.9)', 'rgba(79,163,227,0.7)'];
    const step = () => {
      if (idx >= STEPS.length) {
        status.textContent = '一轮闭环结束：每一步都"预测 → 评估 → 只执行第一小段"——模型失配与扰动被 Measurement 吸收，这就是 MPC 滚动时域的核心';
        return;
      }
      const s = STEPS[idx];
      gRolls.innerHTML = '';
      s.roll.forEach((pts, i) => {
        el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none',
          stroke: rollColors[i % 3], 'stroke-width': i === s.pick ? 3.4 : 1.6,
          'stroke-dasharray': i === s.pick ? '' : '5 4', opacity: i === s.pick ? 1 : 0.55 }, gRolls);
      });
      el('polyline', { points: s.done.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#59c26f', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, gDone);
      dot.setAttribute('cx', s.pos[0]); dot.setAttribute('cy', s.pos[1]);
      status.textContent = `第 ${idx + 1} 步闭环：在当前 state 上 rollout 三条候选轨迹 → 按代价（贴障/终点距离）选出最优（金）→ 只执行红色小段 → 带着新 Measurement 重新规划`;
      idx++;
      timer = setTimeout(step, 1700);
    };
    step();
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="mpc-loop"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-mpc');
    const status = frame && frame.querySelector('#status-mpc');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="mpc-loop"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-mpc');
    const status = frame && frame.querySelector('#status-mpc');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-mpc');
    const status = document.querySelector('#status-mpc');
    if (svg && status) animate(svg, status);
  });
})();
