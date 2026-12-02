// Course 06 · 第 11 章动图：时空形变（GCOPTER）——空间压回走廊 + 时间拉伸
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const BOX = [[70, 120, 150, 170], [240, 80, 150, 210], [430, 110, 150, 180]]; // 三个凸多面体（长方体）
  const S = [40, 320], G = [570, 70];
  // 航点序列（q）与各段时间（T）随轮次形变
  const ROUNDS = [
    { q: [[120, 260], [300, 130], [480, 200]], T: ['0.5s', '0.5s', '0.5s'], bad: true,
      msg: '初始：waypoint 穿出走廊外（第 2、3 航点违规），且段时间给得过短（速度超限）' },
    { q: [[120, 275], [300, 175], [480, 195]], T: ['0.8s', '0.8s', '0.6s'], bad: true,
      msg: '空间形变：约束违背的梯度把航点往凸多面体内部"压"（红色箭头）' },
    { q: [[120, 280], [300, 185], [480, 190]], T: ['1.2s', '1.4s', '0.9s'], bad: false,
      msg: '时间形变：违反速度约束的段在时间上被拉伸（0.5s→1.4s），段内平均速度回到限内' },
    { q: [[120, 280], [300, 185], [480, 190]], T: ['1.2s', '1.4s', '0.9s'], bad: false,
      msg: '收敛：所有航点在各自凸多面体内、各段速度满足约束——航点+航时作为直接自由变量，时空双形变' },
  ];
  let timer = null, idx = 0;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 620 400');
    el('rect', { x: 0, y: 0, width: 620, height: 400, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const b of BOX) el('rect', { x: b[0], y: b[1], width: b[2], height: b[3], rx: 8,
      fill: 'rgba(79,163,227,0.12)', stroke: '#4fa3e3', 'stroke-width': 2, 'stroke-dasharray': '7 4' }, svg);
    el('text', { x: 88, y: 112, 'font-size': 12, fill: '#4fa3e3' }, svg).textContent = '凸多面体走廊（Safe Flight Corridor）';
    el('circle', { cx: S[0], cy: S[1], r: 9, fill: '#59c26f' }, svg);
    el('circle', { cx: G[0], cy: G[1], r: 9, fill: '#f5b940' }, svg);
    el('text', { x: S[0], y: S[1] + 26, 'text-anchor': 'middle', 'font-size': 12, fill: '#59c26f', 'font-weight': 700 }, svg).textContent = 'Start';
    el('text', { x: G[0], y: G[1] - 16, 'text-anchor': 'middle', 'font-size': 12, fill: '#f5b940', 'font-weight': 700 }, svg).textContent = 'Goal';
    const gTraj = el('g', { id: 'traj11' }, svg);
    const gT = el('g', { id: 'tlabel11' }, svg);
    const gArrow = el('g', { id: 'arrow11' }, svg);
    return { gTraj, gT, gArrow };
  }

  function inBox(p) {
    return BOX.some(b => p[0] >= b[0] && p[0] <= b[0] + b[2] && p[1] >= b[1] && p[1] <= b[1] + b[3]);
  }

  function animate(svg, status) {
    if (timer) clearTimeout(timer);
    const { gTraj, gT, gArrow } = build(svg);
    idx = 0;
    const step = () => {
      const r = ROUNDS[idx % ROUNDS.length];
      gTraj.innerHTML = ''; gT.innerHTML = ''; gArrow.innerHTML = '';
      const pts = [S, ...r.q, G];
      el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none',
        stroke: r.bad ? '#e56a6a' : '#59c26f', 'stroke-width': 4, 'stroke-linejoin': 'round' }, gTraj);
      r.q.forEach((p, i) => {
        el('circle', { cx: p[0], cy: p[1], r: 7, fill: r.bad && !inBox(p) ? '#e56a6a' : '#fff',
          stroke: '#7c3aed', 'stroke-width': 2.5 }, gTraj);
        el('text', { x: p[0] + 12, y: p[1] + 5, 'font-size': 12, fill: '#a78bfa', 'font-weight': 700 }, gT).textContent = r.T[i];
        if (r.bad && !inBox(p)) {
          const box = BOX.find(b => Math.abs(p[0] - (b[0] + b[2] / 2)) < b[2] && Math.abs(p[1] - (b[1] + b[3] / 2)) < b[3] + 30);
          if (box) {
            const cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2;
            const dx = cx - p[0], dy = cy - p[1], len = Math.hypot(dx, dy) || 1;
            el('line', { x1: p[0], y1: p[1], x2: p[0] + dx / len * 34, y2: p[1] + dy / len * 34,
              stroke: '#e56a6a', 'stroke-width': 3 }, gArrow);
            el('polygon', { points: `${p[0] + dx / len * 42},${p[1] + dy / len * 42} ${p[0] + dx / len * 30 - dy / len * 6},${p[1] + dy / len * 30 - dx / len * 6} ${p[0] + dx / len * 30 + dy / len * 6},${p[1] + dy / len * 30 + dx / len * 6}`, fill: '#e56a6a' }, gArrow);
          }
        }
      });
      status.textContent = r.msg;
      idx++;
      timer = setTimeout(step, 2300);
    };
    step();
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="deform"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-deform');
    const status = frame && frame.querySelector('#status-deform');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="deform"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-deform');
    const status = frame && frame.querySelector('#status-deform');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-deform');
    const status = document.querySelector('#status-deform');
    if (svg && status) animate(svg, status);
  });
})();
