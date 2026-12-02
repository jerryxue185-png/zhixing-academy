// Course 06 · 第 9 章动图：① 滚动规划三色策略 ② A* 轨迹的射线简化
(function () {
  'use strict';
  function el(name, attrs, parent) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  let timers = [];

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  /* ---------- 动图 1：滚动规划（灰 pass → 蓝优化轨迹 → 红执行段） ---------- */
  const OBST1 = [[250, 60, 120, 70], [130, 200, 90, 60], [400, 210, 110, 80]];
  const PASS1 = [[50, 330], [120, 300], [190, 260], [260, 230], [330, 190], [400, 150], [470, 110], [550, 60]];
  const OPT1 = [[50, 330], [115, 305], [180, 270], [245, 240], [310, 200], [375, 160], [440, 120], [500, 85], [550, 60]];
  const CUT1 = 5; // 执行到第 5 个优化点（红）
  const FOV1 = [50, 330]; // 传感器扇形顶点

  function build1(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 600 400');
    el('rect', { x: 0, y: 0, width: 600, height: 400, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST1) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], rx: 6, fill: '#2b2b33', stroke: 'rgba(255,255,255,0.2)' }, svg);
    // 传感器扇形（灰色半透明）
    el('path', { d: `M ${FOV1[0]} ${FOV1[1]} L ${FOV1[0] + 330} ${FOV1[1] - 180} A 380 380 0 0 1 ${FOV1[0] + 300} ${FOV1[1] + 90} Z`,
      fill: 'rgba(255,255,255,0.06)', stroke: 'rgba(255,255,255,0.15)', 'stroke-dasharray': '5 4' }, svg);
    el('text', { x: 260, y: 90, 'font-size': 12, fill: 'rgba(255,255,255,0.5)' }, svg).textContent = '机载相机 FOV（扇形，越近越准）';
    el('circle', { cx: PASS1[0][0], cy: PASS1[0][1], r: 8, fill: '#59c26f' }, svg);
    el('circle', { cx: PASS1[PASS1.length - 1][0], cy: PASS1[PASS1.length - 1][1], r: 8, fill: '#f5b940' }, svg);
    el('text', { x: PASS1[0][0], y: PASS1[0][1] + 24, 'text-anchor': 'middle', 'font-size': 12, fill: '#59c26f', 'font-weight': 700 }, svg).textContent = 'Start';
    el('text', { x: 550, y: 44, 'text-anchor': 'middle', 'font-size': 12, fill: '#f5b940', 'font-weight': 700 }, svg).textContent = 'Goal';
  }

  function animate1(svg, status) {
    clearTimers();
    build1(svg);
    const drawPath = (pts, color, dash, width) => {
      el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: color,
        'stroke-width': width || 3, 'stroke-dasharray': dash || '' }, svg);
    };
    status.textContent = 'Step 1：前端图搜索（A* / RRT*）得到灰色粗糙 pass——提供方向性与中间 waypoint';
    timers.push(setTimeout(() => { drawPath(PASS1, 'rgba(255,255,255,0.45)', '7 5'); }, 500));
    timers.push(setTimeout(() => {
      drawPath(OPT1, '#4fa3e3', '', 3.6);
      status.textContent = 'Step 2：只对传感器范围内的点做后端优化 → 蓝色连续光滑轨迹（从起点到感知边界）';
    }, 1600));
    timers.push(setTimeout(() => {
      drawPath(OPT1.slice(0, CUT1 + 1), '#e56a6a', '', 5);
      el('circle', { cx: OPT1[CUT1][0], cy: OPT1[CUT1][1], r: 7, fill: '#e56a6a' }, svg);
      status.textContent = 'Step 3：实际只执行红色段（留冗余：只执行视野内、离相机足够近的轨迹）→ 接近红点就准备下一段 replan';
    }, 2800));
    timers.push(setTimeout(() => {
      status.textContent = '循环：抵达红点 → 切换到已优化好的下一段 → 不断 replan 直到 Goal（提前规划 trick：取 0.1s 后轨迹上的点作下一次规划起点）';
    }, 4000));
  }

  /* ---------- 动图 2：A* 轨迹的射线简化 ---------- */
  const ASTAR2 = [[40, 340], [90, 310], [140, 300], [190, 310], [240, 320], [290, 310], [340, 280], [390, 240], [440, 200], [490, 160], [550, 110]];
  const OBST2 = [[180, 120, 110, 70], [330, 250, 100, 60]];
  const KEEP2 = [[40, 340], [290, 310], [550, 110]]; // 简化后保留的 3 个点

  function build2(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 600 400');
    el('rect', { x: 0, y: 0, width: 600, height: 400, fill: 'rgba(255,255,255,0.03)' }, svg);
    for (const o of OBST2) el('rect', { x: o[0], y: o[1], width: o[2], height: o[3], rx: 6, fill: '#2b2b33', stroke: 'rgba(255,255,255,0.2)' }, svg);
    el('polyline', { points: ASTAR2.map(p => p.join(',')).join(' '), fill: 'none', stroke: 'rgba(229,106,106,0.9)', 'stroke-width': 3 }, svg);
    for (const p of ASTAR2) el('circle', { cx: p[0], cy: p[1], r: 5, fill: '#e56a6a' }, svg);
    el('circle', { cx: 40, cy: 340, r: 8, fill: '#59c26f' }, svg);
    el('circle', { cx: 550, cy: 110, r: 8, fill: '#f5b940' }, svg);
    el('text', { x: 30, y: 140, 'font-size': 12, fill: '#e56a6a' }, svg).textContent = '红色 = A* 原始 pass 点';
    const g = el('g', { id: 'rays2' }, svg);
    return g;
  }

  function animate2(svg, status) {
    clearTimers();
    const g = build2(svg);
    let anchor = 0, probe = 1;
    const shoot = () => {
      if (probe >= ASTAR2.length) { finish(); return; }
      g.innerHTML = '';
      const a = ASTAR2[anchor], b = ASTAR2[probe];
      const blocked = hitsObstacle(a, b);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1],
        stroke: blocked ? '#e56a6a' : '#59c26f', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g);
      status.textContent = `以第 ${anchor + 1} 点为起点向第 ${probe + 1} 点发射射线：${blocked ? '碰到障碍物 ✗ → 退回，上一个可视点记为 waypoint' : '视线畅通 ✓ → 继续延伸'}`;
      probe += blocked ? 0 : 1;
      if (blocked) {
        // blocked：把 probe-1 记为 waypoint，从那里重新开始
        anchor = Math.max(probe - 1, anchor + 1);
        probe = anchor + 1;
      }
      timers.push(setTimeout(shoot, 1100));
    };
    const finish = () => {
      g.innerHTML = '';
      el('polyline', { points: KEEP2.map(p => p.join(',')).join(' '), fill: 'none', stroke: '#59c26f', 'stroke-width': 4.5 }, svg);
      for (const p of KEEP2) el('circle', { cx: p[0], cy: p[1], r: 8, fill: '#fff', stroke: '#7c3aed', 'stroke-width': 2.5 }, svg);
      status.textContent = '简化完成：3 个紫色 waypoint 保留 A* 的拓扑 → 后端 minimum snap 效率大大提升';
    };
    timers.push(setTimeout(shoot, 600));
  }

  function hitsObstacle(a, b) {
    for (const [x0, y0, w, h] of OBST2) {
      // 线段与矩形相交的粗略检测（采样）
      for (let t = 0; t <= 1; t += 0.02) {
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
        if (x >= x0 && x <= x0 + w && y >= y0 && y <= y0 + h) return true;
      }
    }
    return false;
  }

  function run() {
    const s1 = document.querySelector('#svg-rollplan');
    const st1 = document.querySelector('#status-rollplan');
    const s2 = document.querySelector('#svg-rays');
    const st2 = document.querySelector('#status-rays');
    if (s1 && st1) animate1(s1, st1);
    if (s2 && st2) animate2(s2, st2);
  }

  document.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-replay="proj"]')) run();
  });
  document.addEventListener('pointerdown', function (ev) {
    if (ev.target.closest('[data-replay="proj"]')) run();
  });
  document.addEventListener('DOMContentLoaded', run);
})();
