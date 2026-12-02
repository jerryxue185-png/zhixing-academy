// assets/vl06.js — 第六章动图：LLM 智能体的一个决策步（NavCoT 思维链）
(function () {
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

  var svg = document.getElementById('svg-cog');
  if (!svg) return;
  var status = document.getElementById('status-cog');

  // 左：视觉→文本感知
  txt(svg, 40, 42, '感知：把世界翻译给 LLM 听', { 'class': 't-label', fill: C.accent, 'font-size': '13px' });
  var sense = el('g', {}, svg);
  el('rect', { x: 40, y: 56, width: 170, height: 104, rx: 10, fill: 'rgba(37,99,235,0.05)', stroke: C.rule }, sense);
  el('rect', { x: 56, y: 72, width: 56, height: 40, rx: 5, fill: 'rgba(220,38,38,0.7)' }, sense);
  el('rect', { x: 124, y: 66, width: 18, height: 46, rx: 3, fill: 'rgba(37,99,235,0.6)' }, sense);
  el('rect', { x: 150, y: 92, width: 40, height: 20, rx: 3, fill: 'rgba(5,150,105,0.55)' }, sense);
  txt(svg, 220, 84, '→ BLIP2 图像描述', { 'class': 't-mut', 'font-size': '11px' });
  txt(svg, 220, 102, '→ 物体检测 (YOLO)', { 'class': 't-mut', 'font-size': '11px' });
  txt(svg, 220, 120, '→ 深度估计', { 'class': 't-mut', 'font-size': '11px' });
  txt(svg, 40, 182, '文本化摘要：「前方红色沙发 2.3m,', { 'class': 't-mono', 'font-size': '10.5px' });
  txt(svg, 40, 198, '门在右侧 1.1m，走廊亮度中等」', { 'class': 't-mono', 'font-size': '10.5px' });

  // 中：Prompt Manager
  var pm = el('g', {}, svg);
  el('rect', { x: 340, y: 40, width: 190, height: 150, rx: 12, fill: C.bg2, stroke: C.purple, 'stroke-width': 1.6 }, pm);
  txt(pm, 435, 64, 'Prompt Manager', { 'class': 't-label', 'text-anchor': 'middle', fill: C.purple, 'font-size': '13px' });
  var parts = ['① 系统原则', '② 任务指令', '③ 历史摘要', '④ 当前感知', '⑤ 动作格式(JSON)'];
  var partEls = [];
  parts.forEach(function (p, i) {
    var r = el('rect', { x: 354, y: 74 + i * 22, width: 162, height: 18, rx: 5, fill: 'rgba(124,58,237,0.08)', stroke: 'none' }, pm);
    txt(pm, 364, 87 + i * 22, p, { 'class': 't-mut', 'font-size': '10.5px' });
    partEls.push(r);
  });

  // 右：LLM NavCoT 三步
  var cog = el('g', {}, svg);
  el('rect', { x: 580, y: 40, width: 290, height: 150, rx: 12, fill: C.bg2, stroke: C.accent2, 'stroke-width': 1.6 }, cog);
  txt(cog, 725, 64, 'LLM（NavCoT 思维链）', { 'class': 't-label', 'text-anchor': 'middle', fill: C.accent2, 'font-size': '13px' });
  var steps = [
    { y: 80, t: '1. 想象 Imagine：预测下一步会看到什么' },
    { y: 104, t: '2. 选择 Select：想象景象 × 候选方向对比' },
    { y: 128, t: '3. 决策 Decide：匹配最优 → 输出动作' }
  ];
  var stepEls = [];
  steps.forEach(function (s) {
    var r = el('rect', { x: 594, y: s.y, width: 262, height: 18, rx: 5, fill: 'rgba(5,150,105,0.06)', stroke: 'none' }, cog);
    txt(cog, 604, s.y + 13, s.t, { 'class': 't-mut', 'font-size': '10.5px' });
    stepEls.push(r);
  });
  var act = el('g', { opacity: 0 }, cog);
  el('rect', { x: 640, y: 152, width: 170, height: 28, rx: 8, fill: 'rgba(217,119,6,0.14)', stroke: C.amber, 'stroke-width': 1.5 }, act);
  txt(act, 725, 171, 'action: 走向红色沙发方向', { 'class': 't-mono', 'text-anchor': 'middle', fill: C.amber, 'font-size': '11px' });

  // 底部：执行与历史摘要回流
  var loopG = el('g', {}, svg);
  el('path', { d: 'M 725 190 C 725 250, 435 262, 435 194', fill: 'none', stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, loopG);
  txt(loopG, 580, 268, '执行动作 → 新观测 → History Summarizer 周期性压缩轨迹日志', { 'class': 't-mut', 'font-size': '11px' });
  var warn = el('g', { opacity: 0 }, svg);
  el('rect', { x: 40, y: 220, width: 260, height: 52, rx: 9, fill: 'rgba(220,38,38,0.06)', stroke: C.warn, 'stroke-width': 1.4 }, warn);
  txt(warn, 56, 240, '⚠ 级联误差隐患：图像描述模型若漏掉', { 'class': 't-mut', 'font-size': '11px', fill: C.warn });
  txt(warn, 56, 258, '关键地标 —— LLM 推理再强也视而不见', { 'class': 't-mut', 'font-size': '11px', fill: C.warn });

  var P = [2200, 2200, 2200, 2200, 2200, 2400], T = 13400, HOLD = 2400, start = null;
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % (T + HOLD);
    var acc = 0, ph = 0;
    for (var i = 0; i < P.length; i++) { acc += P[i]; if (t < acc) { ph = i; break; } }
    sense.setAttribute('opacity', ph === 0 ? 1 : 0.55);
    partEls.forEach(function (r, j) { r.setAttribute('fill', ph === 1 ? 'rgba(124,58,237,0.22)' : 'rgba(124,58,237,0.08)'); });
    pm.setAttribute('opacity', ph === 1 ? 1 : 0.55);
    stepEls.forEach(function (r, j) { r.setAttribute('fill', ph === 2 + j ? 'rgba(5,150,105,0.2)' : 'rgba(5,150,105,0.06)'); });
    cog.setAttribute('opacity', ph >= 2 && ph <= 4 ? 1 : 0.55);
    act.setAttribute('opacity', ph >= 4 ? 1 : 0);
    warn.setAttribute('opacity', ph >= 5 ? 1 : 0);
    var msgs = [
      '<b style="color:' + C.accent + '">感知文本化</b>：视觉基础模型把 RGB 变成文字摘要 —— 当年 LLM 只能读文本，"看见"全靠翻译',
      '<b class="pp">Prompt Manager</b>：五件套组装 —— 系统原则 / 指令 / 历史摘要 / 当前感知 / 动作格式（JSON 输出 thoughts + action）',
      '<b class="ok">① 想象</b>：NavCoT 第一步 —— 根据指令和历史，先预测"下一步应该看到什么景象"',
      '<b class="ok">② 选择</b>：把想象的景象与当前所有候选方向的视觉观测逐一对比，找最匹配的',
      '<b class="ok">③ 决策 + 执行</b>：输出动作 → 机器人执行 → 新观测回流，History Summarizer 周期性压缩日志防 token 爆炸',
      '<b class="bad">别忽略隐患</b>：模块化 = 可解释 + 级联误差 —— 感知漏了地标，后面全白搭；NaVid 的答案是端到端'
    ];
    status.innerHTML = msgs[ph];
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.querySelector('[data-replay="cog"]').addEventListener('click', function () { start = null; });
})();
