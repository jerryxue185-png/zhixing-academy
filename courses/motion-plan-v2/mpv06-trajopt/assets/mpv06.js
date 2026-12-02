// Course 06 · 第 6 章动图：软约束迭代——ESDF 梯度把轨迹推离障碍物
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const OBST = [[240, 90, 150, 130]]; // 障碍块
  const S = [50, 320], G = [570, 55];
  // 初始 pass 路标点（贴近障碍右缘）→ 每轮沿 ESDF 梯度（近似指向障碍中心反方向）外推
  const ROUNDS = [
    [[150, 300], [268, 218], [380, 160], [470, 105]],           // 初始：几乎贴着障碍
    [[150, 305], [275, 245], [385, 178], [470, 112]],           // 第 1 轮外推
    [[150, 310], [282, 268], [390, 193], [472, 118]],           // 第 2 轮
    [[150, 315], [288, 285], [394, 205], [474, 122]],           // 收敛：安全裕度足够
  ];
  const SMOOTH = [
    'M50,320 C90,310 120,305 150,300 C200,262 230,240 268,218 C310,195 345,180 380,160 C412,140 440,122 470,105 C500,88 540,68 570,55',
    'M50,320 C90,312 120,308 150,305 C200,283 238,262 275,245 C315,225 350,200 385,178 C415,158 445,132 470,112 C500,92 540,70 570,55',
    'M50,320 C90,314 120,312 150,310 C200,296 240,282 282,268 C320,254 355,222 390,193 C418,168 448,140 472,118 C502,94 540,70 570,55',
    'M50,320 C90,316 120,316 150,315 C200,306 244,296 288,285 C326,275 360,240 394,205 C420,178 450,148 474,122 C504,96 540,72 570,55',
  ];
  let timer = null, idx = 0;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 620 380');
    el('rect', { x: 0, y: 0, width: 620, height: 380, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], fill: 'url(#hatch6)', stroke: 'rgba(255,255,255,0.25)' }, svg);
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'hatch6', width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('rect', { width: 10, height: 10, fill: '#23232b' }, pat);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: 'rgba(255,255,255,0.35)', 'stroke-width': 2 }, pat);
    // 安全裕度圈（d_thr 等距线示意）
    el('rect', { x: OBST[0][0] - 34, y: OBST[0][1] - 34, width: OBST[0][2] + 68, height: OBST[0][3] + 68, rx: 10,
      fill: 'none', stroke: 'rgba(245,185,64,0.5)', 'stroke-dasharray': '6 5' }, svg);
    el('text', { x: OBST[0][0] - 30, y: OBST[0][1] - 42, 'font-size': 12, fill: '#f5b940' }, svg).textContent = '安全裕度 d_thr';
    // ESDF 梯度箭头（从障碍中心向外）
    const arrows = [[150, 155, -1, 0], [380, 155, 1, 0], [313, 90, 0, -1], [313, 220, 0, 1]];
    for (const [x, y, dx, dy] of arrows) {
      el('line', { x1: x, y1: y, x2: x + dx * 40, y2: y + dy * 40, stroke: 'rgba(79,163,227,0.45)', 'stroke-width': 2.5 }, svg);
      el('polygon', { points: `${x + dx * 46},${y + dy * 46} ${x + dx * 36 - dy * 6},${y + dy * 36 - dx * 6} ${x + dx * 36 + dy * 6},${y + dy * 36 + dx * 6}`, fill: 'rgba(79,163,227,0.45)' }, svg);
    }
    el('text', { x: 240, y: 62, 'font-size': 12, fill: '#4fa3e3' }, svg).textContent = 'ESDF 梯度场';
    el('circle', { cx: S[0], cy: S[1], r: 9, fill: '#59c26f' }, svg);
    el('circle', { cx: G[0], cy: G[1], r: 9, fill: '#f5b940' }, svg);
    el('text', { x: S[0], y: S[1] + 26, 'text-anchor': 'middle', 'font-size': 13, fill: '#59c26f', 'font-weight': 700 }, svg).textContent = 'Start';
    el('text', { x: G[0], y: G[1] - 16, 'text-anchor': 'middle', 'font-size': 13, fill: '#f5b940', 'font-weight': 700 }, svg).textContent = 'Goal';
    const pts = el('g', { id: 'pts6' }, svg);
    const traj = el('path', { id: 'traj6', fill: 'none', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, svg);
    return { pts, traj };
  }

  function animate(svg, status) {
    if (timer) clearTimeout(timer);
    const { pts, traj } = build(svg);
    idx = 0;
    const labels = [
      '初始轨迹（红）：minimum snap 沿前端 pass 生成——中段贴近障碍，安全裕度不足',
      '第 1 轮：碰撞代价的 ESDF 梯度把采样点沿“远离障碍”方向外推（梯度下降 + 回溯线搜索）',
      '第 2 轮：继续外推——轨迹逐步进入低代价区域',
      '收敛：轨迹获得足够安全裕度且保持光滑（green = 优化完成）',
    ];
    const show = () => {
      const r = idx % ROUNDS.length;
      traj.setAttribute('d', SMOOTH[r]);
      traj.setAttribute('stroke', r === ROUNDS.length - 1 ? '#59c26f' : (r === 0 ? '#e56a6a' : '#f0906b'));
      pts.innerHTML = '';
      for (const p of ROUNDS[r]) el('circle', { cx: p[0], cy: p[1], r: 5.5, fill: '#fff', stroke: '#7c3aed', 'stroke-width': 2 }, pts);
      status.textContent = labels[r];
      idx++;
      timer = setTimeout(show, 2300);
    };
    show();
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('[data-replay="esdf"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-esdf');
    const status = frame && frame.querySelector('#status-esdf');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target.closest('[data-replay="esdf"]')) return;
    const frame = ev.target.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-esdf');
    const status = frame && frame.querySelector('#status-esdf');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-esdf');
    const status = document.querySelector('#status-esdf');
    if (svg && status) animate(svg, status);
  });
})();
