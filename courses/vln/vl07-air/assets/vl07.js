// assets/vl07.js — 第七章动图：地面离散拓扑图 vs 空中连续控制
(function () {
  if (window.__vl07demo) return;
  window.__vl07demo = true;
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706'),
    bg2: v('--bg2', '#ffffff')
  };
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, str, attrs) {
    var t = el('text', Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str; return t;
  }

  var svg = document.getElementById('svg-air');
  if (!svg) return;
  var status = document.getElementById('status-air');

  // ===== 左：地面离散拓扑图 =====
  txt(svg, 40, 42, '地面室内 VLN：拓扑图上的"跳棋"', { 'class': 't-label', fill: C.accent, 'font-size': '13px' });
  el('rect', { x: 40, y: 54, width: 380, height: 220, rx: 12, fill: 'rgba(37,99,235,0.04)', stroke: C.rule, 'stroke-dasharray': '4 4' }, svg);
  var gn = [
    { x: 90, y: 200 }, { x: 160, y: 150 }, { x: 230, y: 110 }, { x: 310, y: 140 }, { x: 380, y: 90 }
  ];
  var gEdges = [[0, 1], [1, 2], [2, 3], [3, 4]];
  gEdges.forEach(function (e) {
    el('line', { x1: gn[e[0]].x, y1: gn[e[0]].y, x2: gn[e[1]].x, y2: gn[e[1]].y, stroke: C.accent, 'stroke-width': 2, opacity: 0.4 }, svg);
  });
  gn.forEach(function (p, i) {
    el('circle', { cx: p.x, cy: p.y, r: 8, fill: C.bg2, stroke: C.accent, 'stroke-width': 2, opacity: 0.85 }, svg);
    txt(svg, p.x, p.y - 12, String(i), { 'class': 't-mono', 'text-anchor': 'middle', fill: C.muted, 'font-size': '10px' });
  });
  txt(svg, 90, 240, '动作 = 从 k 个相邻节点中选一个', { 'class': 't-mut', 'font-size': '11px' });
  txt(svg, 90, 258, '3-DoF · 选错可回头 · 无碰撞 worries', { 'class': 't-mut', 'font-size': '11px' });

  // ===== 右：空中连续控制 =====
  txt(svg, 480, 42, '空中 VLN：3D 连续控制', { 'class': 't-label', fill: C.accent2, 'font-size': '13px' });
  el('rect', { x: 480, y: 54, width: 380, height: 220, rx: 12, fill: 'rgba(5,150,105,0.04)', stroke: C.rule, 'stroke-dasharray': '4 4' }, svg);
  // 建筑障碍
  el('rect', { x: 560, y: 170, width: 60, height: 80, fill: 'rgba(23,35,59,0.15)', stroke: C.muted }, svg);
  txt(svg, 590, 226, '建筑', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10px' });
  el('rect', { x: 700, y: 130, width: 46, height: 120, fill: 'rgba(23,35,59,0.12)', stroke: C.muted }, svg);
  txt(svg, 723, 226, '高楼', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10px' });
  // 连续轨迹（平滑曲线，绕过障碍）
  var path = el('path', { d: 'M 510 240 C 560 220, 590 160, 640 140 S 700 110, 760 96 S 820 70, 840 66', fill: 'none', stroke: C.accent2, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, svg);
  txt(svg, 845, 60, '目标', { 'class': 't-mut', fill: C.accent2, 'font-size': '11px' });
  // 无人机
  var uav = el('g', {}, svg);
  el('rect', { x: -10, y: -4, width: 20, height: 8, rx: 3, fill: C.ink }, uav);
  el('circle', { cx: -12, cy: -6, r: 4, fill: C.accent2, opacity: 0.7 }, uav);
  el('circle', { cx: 12, cy: -6, r: 4, fill: C.accent2, opacity: 0.7 }, uav);
  el('circle', { cx: -12, cy: 4, r: 4, fill: C.accent2, opacity: 0.7 }, uav);
  el('circle', { cx: 12, cy: 4, r: 4, fill: C.accent2, opacity: 0.7 }, uav);
  // 姿态指示（pitch 变化）
  var uavGrp = el('g', {}, svg);
  uavGrp.appendChild(uav);

  // 6-DoF 标注
  var dof = el('g', { opacity: 0 }, svg);
  txt(dof, 500, 80, '6-DoF:  x·y·z + 翻滚·俯仰·偏航', { 'class': 't-mono', fill: C.accent2, 'font-size': '11px' });
  txt(dof, 500, 98, '输出: 连续速度/角速度指令', { 'class': 't-mut', 'font-size': '11px' });
  txt(dof, 500, 116, '误差累积 · 碰撞 · 平滑性约束', { 'class': 't-mut', 'font-size': '11px' });

  var P = [2400, 2400, 2600, 2400], T = 9800, HOLD = 2400, start = null;
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % (T + HOLD);
    var ph = t < P[0] ? 0 : (t < P[0] + P[1] ? 1 : (t < P[0] + P[1] + P[2] ? 2 : 3));
    // 无人机沿曲线飞行 ph2
    var u = ph === 2 ? Math.min(1, (t - P[0] - P[1]) / P[2]) : (ph >= 3 ? 1 : 0);
    var px = 510 + (840 - 510) * u, py = 240 + (66 - 240) * u;
    // 近似曲线 y（用正弦近似平滑轨迹）
    py = 240 - 174 * u + 30 * Math.sin(u * Math.PI * 2.2) * (1 - u);
    uavGrp.setAttribute('transform', 'translate(' + px.toFixed(1) + ',' + py.toFixed(1) + ') rotate(' + (-35 * u).toFixed(0) + ')');
    dof.setAttribute('opacity', ph >= 1 ? 1 : 0);
    var msgs = [
      '<b style="color:' + C.accent + '">地面（前六章）</b>：环境被抽象成导航图 —— 每一步是离散选择题，"瞬移"到相邻节点，选错可以回头',
      '<b class="ok">带到空中</b>：问题结构升级 —— 3-DoF 变 6-DoF（x·y·z + 翻滚·俯仰·偏航），动作空间指数级膨胀，必须输出连续速度指令',
      '<b class="pp">连续飞行</b>：轨迹必须平滑且动态可行 —— 绕开建筑与高楼（3D 避障），误差累积、碰撞风险、气动效应一个都不能少',
      '<b class="ok">范式转变</b>：无人机无法瞬间停止 → 从"反应式决策"转向长时程规划与前瞻推理 —— 挑战相互关联：6-DoF → 长轨迹 → 稀疏语义 → Sim2Real 扩大'
    ];
    status.innerHTML = msgs[ph];
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  var resetAir = function () { start = null; };
  var btnAir = document.querySelector('[data-replay="air"]');
  if (btnAir) btnAir.addEventListener('click', resetAir);
  document.addEventListener('pointerdown', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-replay="air"]');
    if (b) resetAir();
  });
})();
