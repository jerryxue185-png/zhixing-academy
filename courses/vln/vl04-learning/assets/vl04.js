// assets/vl04.js — 第四章动图：模仿学习 vs 强化学习两种学习循环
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
  var MONO = "'JetBrains Mono', monospace";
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

  var svg = document.getElementById('svg-ilrl');
  if (!svg) return;

  // ===== 两个并列循环框 =====
  function loop(x0, title, color, nodes, shape) {
    var g = el('g', {}, svg);
    el('rect', { x: x0, y: 22, width: 400, height: 262, rx: 14, fill: 'rgba(0,0,0,0)', stroke: color, 'stroke-width': 1.5, opacity: 0.35 }, g);
    txt(g, x0 + 200, 48, title, { 'class': 't-label', 'text-anchor': 'middle', fill: color, 'font-size': '14px' });
    var els = [];
    // 顶部盒子：专家/环境
    el('rect', { x: x0 + 140, y: 62, width: 120, height: 40, rx: 9, fill: C.bg2, stroke: color, 'stroke-width': 1.6 }, g);
    txt(g, x0 + 200, 86, nodes[0], { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '12.5px' });
    // 中间盒子：智能体
    el('rect', { x: x0 + 140, y: 196, width: 120, height: 40, rx: 9, fill: C.bg2, stroke: color, 'stroke-width': 1.6 }, g);
    txt(g, x0 + 200, 220, nodes[1], { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '12.5px' });
    // 右侧盒：对答案 / 奖励
    el('rect', { x: x0 + 290, y: 128, width: 92, height: 44, rx: 9, fill: C.bg2, stroke: color, 'stroke-width': 1.6 }, g);
    txt(g, x0 + 336, 146, nodes[2], { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '12px' });
    txt(g, x0 + 336, 162, nodes[3], { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10px' });
    // 环形箭头
    var ar1 = el('path', { d: 'M ' + (x0 + 200) + ' 104 L ' + (x0 + 200) + ' 194', fill: 'none', stroke: color, 'stroke-width': 2, 'marker-end': '' }, g);
    el('path', { d: 'M ' + (x0 + 200) + ' 194 l -5 -9 M ' + (x0 + 200) + ' 194 l 7 -7', fill: 'none', stroke: color, 'stroke-width': 2 }, g);
    txt(g, x0 + 210, 150, nodes[4], { 'class': 't-mut', 'font-size': '10px' });
    // 智能体 → 反馈 → 专家/环境
    el('path', { d: 'M ' + (x0 + 262) + ' 216 C ' + (x0 + 330) + ' 216, ' + (x0 + 336) + ' 190, ' + (x0 + 336) + ' 174', fill: 'none', stroke: color, 'stroke-width': 2 }, g);
    el('path', { d: 'M ' + (x0 + 336) + ' 174 l -8 5 M ' + (x0 + 336) + ' 174 l 4 9', fill: 'none', stroke: color, 'stroke-width': 2 }, g);
    el('path', { d: 'M ' + (x0 + 290) + ' 150 C ' + (x0 + 230) + ' 150, ' + (x0 + 210) + ' 116, ' + (x0 + 202) + ' 104', fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, g);
    el('path', { d: 'M ' + (x0 + 202) + ' 104 l 9 2 M ' + (x0 + 202) + ' 104 l 2 9', fill: 'none', stroke: color, 'stroke-width': 2 }, g);
    return g;
  }

  var gIL = loop(24, '模仿学习 IL（行为克隆）', C.accent,
    ['专家示范轨迹', '策略 π（Agent）', '逐动作对答案', '交叉熵损失', '模仿专家动作 a*'],
    'teacher forcing');
  var gRL = loop(476, '强化学习 RL', C.accent2,
    ['环境 Environment', '策略 π（Agent）', '奖励 / 惩罚', '外在 + 内在', '试错探索 a'],
    'on-policy');

  // 小舞台：走廊轨迹对比
  var stage = el('g', {}, svg);
  el('rect', { x: 150, y: 110, width: 210, height: 66, rx: 8, fill: 'rgba(37,99,235,0.04)', stroke: C.rule, 'stroke-dasharray': '3 3' }, stage);
  el('rect', { x: 540, y: 110, width: 210, height: 66, rx: 8, fill: 'rgba(5,150,105,0.04)', stroke: C.rule, 'stroke-dasharray': '3 3' }, stage);
  var exp = el('path', { d: 'M 160 165 L 220 150 L 280 152 L 350 132', fill: 'none', stroke: C.accent, 'stroke-width': 2.5, 'stroke-dasharray': '4 4' }, stage);
  txt(stage, 356, 128, '专家', { 'class': 't-mut', fill: C.accent, 'font-size': '10.5px' });
  var own = el('path', { d: 'M 160 165 L 224 158 L 262 170 L 330 156', fill: 'none', stroke: C.warn, 'stroke-width': 2, opacity: 0 }, stage);
  txt(stage, 336, 172, '自己', { 'class': 't-mut', fill: C.warn, 'font-size': '10.5px', opacity: 0 });
  var rew = el('g', { opacity: 0 }, stage);
  txt(rew, 570, 142, '+1 前进', { 'class': 't-mono', fill: C.accent2, 'font-size': '11px' });
  txt(rew, 570, 162, '−1 走反', { 'class': 't-mono', fill: C.warn, 'font-size': '11px' });
  txt(rew, 700, 142, '试试 → 通行', { 'class': 't-mut', 'font-size': '10.5px' });

  var status = document.getElementById('status-ilrl');
  var P = [2600, 2600, 2600, 2400], T = 10400, HOLD = 2400, start = null;
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % (T + HOLD);
    var ph = t < P[0] ? 0 : (t < P[0] + P[1] ? 1 : (t < P[0] + P[1] + P[2] ? 2 : 3));
    gIL.setAttribute('opacity', ph < 2 ? 1 : (ph === 2 ? 0.55 : 0.45));
    gRL.setAttribute('opacity', ph >= 2 ? (ph === 2 ? 1 : 0.45) : 0.45);
    own.setAttribute('opacity', ph === 1 ? 0.9 : 0);
    rew.setAttribute('opacity', ph === 2 ? 1 : 0);
    var msgs = [
      '<b style="color:' + C.accent + '">模仿学习</b>：专家提供完整轨迹（虚线）——Agent 每一步都拿专家动作对答案，交叉熵损失告诉它"这步该走哪"',
      '<b class="bad">BC 的死穴</b>：teacher forcing 下训练永远踩在专家脚印上；测试时只能按自己的预测走（红线）——一步偏进 OOD 区域，级联误差随轨迹长度平方级放大',
      '<b class="ok">强化学习</b>：没有专家，Agent 在环境里自己试——走对了 +1、走反了 −1，奖励（外在 + 内在）塑造策略；学会探索与从错误中恢复',
      '<b class="ok">SFT + RFT</b>：先用 IL 快速拿到好初始策略（左边循环），再用 RL 微调鲁棒性（右边循环）——现代综合范式，两全其美'
    ];
    status.innerHTML = msgs[ph];
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.querySelector('[data-replay="ilrl"]').addEventListener('click', function () { start = null; });
})();
