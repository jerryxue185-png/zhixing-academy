// assets/vl08.js — 第八章动图：Sim2Real 鸿沟与弥合手段
(function () {
  if (window.__vl08demo) return;
  window.__vl08demo = true;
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

  var svg = document.getElementById('svg-s2r');
  if (!svg) return;
  var status = document.getElementById('status-s2r');

  // 左：仿真环境（干净）
  txt(svg, 40, 42, '仿真环境 Sim（训练）', { 'class': 't-label', fill: C.accent, 'font-size': '13px' });
  el('rect', { x: 40, y: 54, width: 260, height: 180, rx: 12, fill: 'rgba(37,99,235,0.05)', stroke: C.rule }, svg);
  el('rect', { x: 70, y: 90, width: 80, height: 100, fill: 'rgba(37,99,235,0.18)', stroke: C.accent }, svg);
  el('rect', { x: 180, y: 70, width: 60, height: 120, fill: 'rgba(37,99,235,0.14)', stroke: C.accent }, svg);
  txt(svg, 110, 145, '理想光照', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });
  txt(svg, 210, 135, '完美执行', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });
  txt(svg, 170, 216, 'SR: 80%', { 'class': 't-mono', 'text-anchor': 'middle', fill: C.accent, 'font-size': '15px' });

  // 鸿沟
  var gap = el('g', {}, svg);
  el('path', { d: 'M 304 144 L 396 144', stroke: C.warn, 'stroke-width': 3, 'stroke-dasharray': '8 5', fill: 'none' }, gap);
  txt(gap, 350, 132, 'Sim2Real', { 'class': 't-mono', 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px' });
  txt(gap, 350, 160, 'S·A·T·R 四组件偏移', { 'class': 't-mut', 'text-anchor': 'middle', fill: C.warn, 'font-size': '10.5px' });

  // 右：真实世界（嘈杂）
  txt(svg, 600, 42, '物理世界 Real（部署）', { 'class': 't-label', fill: C.accent2, 'font-size': '13px' });
  el('rect', { x: 600, y: 54, width: 260, height: 180, rx: 12, fill: 'rgba(5,150,105,0.04)', stroke: C.rule }, svg);
  el('rect', { x: 630, y: 90, width: 80, height: 100, fill: 'rgba(23,35,59,0.16)', stroke: C.muted, transform: 'rotate(3 670 140)' }, svg);
  el('rect', { x: 740, y: 70, width: 60, height: 120, fill: 'rgba(23,35,59,0.12)', stroke: C.muted, transform: 'rotate(-4 770 130)' }, svg);
  txt(svg, 670, 145, '噪声·眩光·模糊', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });
  txt(svg, 770, 135, '延迟·打滑·卡滞', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });
  var srTxt = txt(svg, 730, 216, 'SR: 50%', { 'class': 't-mono', 'text-anchor': 'middle', fill: C.warn, 'font-size': '15px' });

  // 弥合手段三卡
  var fixes = [
    { x: 40, t: '领域随机化', d: '训练时制造多样性：纹理/光照/质量/摩擦随机变', c: C.accent },
    { x: 330, t: '系统辨识 SysID', d: '数据采集 → 参数估计 → 模型验证，仿真对齐真机', c: C.accent2 },
    { x: 620, t: '领域自适应 DA', d: 'GAN 像素级翻译 + 特征级对齐，学到域不变表征', c: C.purple }
  ];
  var fixEls = [];
  fixes.forEach(function (f) {
    var g = el('g', { opacity: 0 }, svg);
    el('rect', { x: f.x, y: 250, width: 240, height: 52, rx: 9, fill: C.bg2, stroke: f.c, 'stroke-width': 1.5 }, g);
    txt(g, f.x + 12, 272, f.t, { 'class': 't-label', fill: f.c, 'font-size': '12.5px' });
    txt(g, f.x + 12, 291, f.d, { 'class': 't-mut', 'font-size': '10px' });
    fixEls.push(g);
  });

  var P = [2600, 2400, 2400, 2600], T = 10000, HOLD = 2400, start = null;
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % (T + HOLD);
    var ph = t < P[0] ? 0 : (t < P[0] + P[1] ? 1 : (t < P[0] + P[1] + P[2] ? 2 : 3));
    fixEls.forEach(function (g, j) { g.setAttribute('opacity', ph >= 2 ? 1 : 0); });
    srTxt.textContent = ph >= 3 ? 'SR: 50% → ↑' : 'SR: 50%';
    srTxt.setAttribute('fill', ph >= 3 ? C.accent2 : C.warn);
    var msgs = [
      '<b style="color:' + C.accent + '">仿真 80%</b>：理想光照、完美执行 —— 策略把仿真器的"便利"全学走了',
      '<b class="bad">部署掉 30%</b>：S（传感器噪声）· A（电机延迟/摩擦）· T（接触力建模不准）· R（目标判定偏差）四组件同时偏移 —— 撞上真实世界的嘈杂',
      '<b class="ok">三管齐下</b>：领域随机化（求鲁棒不求逼真）· 系统辨识（仿真对齐真机动力学）· 领域自适应（GAN 像素翻译 + 特征对齐）',
      '<b class="ok">重新过磅</b>：SR 回升 —— 模型在仿真里学的每一分能力，都要在物理世界重新验证；GVNav/SmartWay/NaVid/Uni-NaVid 就是这场考试的不同答卷'
    ];
    status.innerHTML = msgs[ph];
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  var resetS2R = function () { start = null; };
  var btnS2R = document.querySelector('[data-replay="s2r"]');
  if (btnS2R) btnS2R.addEventListener('click', resetS2R);
  document.addEventListener('pointerdown', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-replay="s2r"]');
    if (b) resetS2R();
  });
})();
