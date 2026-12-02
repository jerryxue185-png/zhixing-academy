// Course 06 · 第 3 章动图：Informed RRT* 的椭圆收缩采样
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const OBST = [ // 障碍矩形 [x,y,w,h]（SVG 坐标）
    [70, 60, 90, 55], [250, 40, 70, 60], [380, 120, 85, 60],
    [120, 230, 100, 55], [300, 250, 80, 50],
  ];
  const S = [55, 320], G = [520, 45];
  const PATHS = [ // 三轮路径（各由 5 点组成，不含起终点）
    [[170, 220], [260, 260], [330, 180], [430, 170], [470, 110]],
    [[160, 200], [250, 200], [330, 140], [420, 120], [470, 80]],
    [[150, 170], [240, 150], [330, 110], [420, 90], [470, 65]],
  ];
  const ELL = [ // 三轮椭圆 (cx, cy, rx, ry, rotate)
    [288, 182, 265, 165, -33],
    [288, 182, 250, 120, -33],
    [288, 182, 240, 82, -33],
  ];
  let timer = null;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 600 380');
    el('rect', { x: 0, y: 0, width: 600, height: 380, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], rx: 6, fill: '#2b2b33', stroke: 'rgba(255,255,255,0.12)' }, svg);
    const ell = el('ellipse', { id: 'ell', cx: ELL[0][0], cy: ELL[0][1], rx: ELL[0][2], ry: ELL[0][3],
      transform: `rotate(${ELL[0][4]} ${ELL[0][0]} ${ELL[0][1]})`,
      fill: 'rgba(124,58,237,0.10)', stroke: '#7c3aed', 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: 0 }, svg);
    const path = el('polyline', { id: 'path', fill: 'none', stroke: '#f5b940', 'stroke-width': 3.2,
      'stroke-linejoin': 'round', points: '', opacity: 0 }, svg);
    const gDots = el('g', { id: 'dots' }, svg);
    el('circle', { cx: S[0], cy: S[1], r: 9, fill: '#59c26f' }, svg);
    el('circle', { cx: G[0], cy: G[1], r: 9, fill: '#f5b940' }, svg);
    const tS = el('text', { x: S[0], y: S[1] + 26, 'text-anchor': 'middle', 'font-size': 13, fill: '#59c26f', 'font-weight': 700 }, svg);
    tS.textContent = 'Start';
    const tG = el('text', { x: G[0], y: G[1] - 16, 'text-anchor': 'middle', 'font-size': 13, fill: '#f5b940', 'font-weight': 700 }, svg);
    tG.textContent = 'Goal';
    return { ell, path, gDots };
  }

  function animate(svg, status) {
    if (timer) clearInterval(timer);
    const { ell, path, gDots } = build(svg);
    let round = 0;
    status.textContent = 'Round 1：RRT* 找到一条初始路径，以起终点为焦点、路径长为常数构建椭圆';
    const showRound = () => {
      gDots.innerHTML = '';
      const pts = PATHS[round];
      ell.setAttribute('cx', ELL[round][0]); ell.setAttribute('cy', ELL[round][1]);
      ell.setAttribute('rx', ELL[round][2]); ell.setAttribute('ry', ELL[round][3]);
      ell.setAttribute('transform', `rotate(${ELL[round][4]} ${ELL[round][0]} ${ELL[round][1]})`);
      ell.setAttribute('opacity', 1);
      path.setAttribute('points', `${S} ${pts.join(' ')} ${G}`.replace(/,/g, ' '));
      path.setAttribute('opacity', 0);
      let t = 0;
      // 路径逐段画出
      const draw = setInterval(() => {
        t += 1;
        path.setAttribute('points', [S, ...pts.slice(0, t), t >= pts.length ? G : pts[t - 1]].map(p => p.join(' ')).join(' '));
        path.setAttribute('opacity', 1);
        if (t >= pts.length) { clearInterval(draw); }
      }, 260);
      // 采样点逐渐出现
      let d = 0;
      const dotT = setInterval(() => {
        if (d >= 8) { clearInterval(dotT); return; }
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
        const cx = ELL[round][0], cy = ELL[round][1];
        const rad = ELL[round][4] * Math.PI / 180;
        const px = cx + Math.cos(a) * ELL[round][2] * r * Math.cos(rad) - Math.sin(a) * ELL[round][3] * r * Math.sin(rad);
        const py = cy + Math.cos(a) * ELL[round][2] * r * Math.sin(rad) + Math.sin(a) * ELL[round][3] * r * Math.cos(rad);
        el('circle', { cx: px, cy: py, r: 2.6, fill: '#a78bfa', opacity: 0.85 }, gDots);
        d++;
      }, 120);
      round++;
      if (round < PATHS.length) {
        timer = setTimeout(() => {
          status.textContent = `Round ${round + 1}：路径缩短 → 椭圆常数（路径长）变小 → 椭圆收缩，采样范围集中到"更有希望的区域"`;
          showRound();
        }, 2100);
      } else {
        timer = setTimeout(() => {
          status.textContent = 'Informed RRT*：同样 cost=0.76 的最优路径，RRT* 需 8.26s，Informed 版只需 1s（课件定量对比）';
        }, 2100);
      }
    };
    showRound();
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="informed"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-informed');
    const status = frame && frame.querySelector('#status-informed');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="informed"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-informed');
    const status = frame && frame.querySelector('#status-informed');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-informed');
    const status = document.querySelector('#status-informed');
    if (svg && status) animate(svg, status);
  });
})();
