// assets/vl03.js — 第三章动图：RNN 信息瓶颈 vs 自注意力全局视角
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

  var svg = document.getElementById('svg-attn');
  if (!svg) return;

  var N = 8;                 // 时间步
  var TOP = 110, STEP = 78, X0 = 90, X1 = 560;
  var stepX = function (i) { return X0 + (X1 - X0) * i / (N - 1); };
  var labels = ['红色沙发', '走廊', '右转', '门口', '楼梯', '左转', '房间', '决策 t=8'];

  // ===== 左：RNN 链 =====
  txt(svg, X0, 40, 'RNN / LSTM：顺序压缩，逐步遗忘', { 'class': 't-label', 'font-size': '13px', fill: C.accent });
  var chain = el('g', {}, svg);
  var cells = [];
  for (var i = 0; i < N; i++) {
    var x = stepX(i);
    var r = el('rect', { x: x - 16, y: TOP - 16, width: 32, height: 32, rx: 7, fill: C.bg2, stroke: C.accent, 'stroke-width': 1.6 }, chain);
    txt(chain, x, TOP + 5, i === N - 1 ? 'h₈' : 'h' + (i + 1), { 'class': 't-mono', 'text-anchor': 'middle', 'font-size': '11px' });
    cells.push(r);
    if (i < N - 1) el('path', { d: 'M ' + (x + 17) + ' ' + TOP + ' L ' + (stepX(i + 1) - 19) + ' ' + TOP, stroke: C.muted, 'stroke-width': 2, fill: 'none' }, chain);
    // 输入 token
    txt(chain, x, TOP - 26, labels[i], { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '9.5px' });
    txt(chain, x, TOP - 40, i === 0 ? '🔍' : '🖼', { 'text-anchor': 'middle', 'font-size': '12px' });
  }
  // 早期信息衰减: h1 颜色逐渐变淡（用覆盖的白透明层表示）
  var fade = el('rect', { x: stepX(0) - 16, y: TOP - 16, width: 32, height: 32, rx: 7, fill: C.bg2, opacity: 0 }, chain);
  txt(svg, X0, TOP + 46, '第 1 步"红色沙发"的信息 → 随传递逐渐衰减', { 'class': 't-mut', 'font-size': '10.5px', fill: C.warn });

  // ===== 右：自注意力 =====
  var AX0 = 640, AX1 = 870;
  var astepX = function (i) { return AX0 + (AX1 - AX0) * i / (N - 1); };
  txt(svg, AX0, 40, 'Self-Attention：任意两步直连', { 'class': 't-label', 'font-size': '13px', fill: C.purple });
  var attn = el('g', {}, svg);
  var acells = [];
  for (var j = 0; j < N; j++) {
    var ax = astepX(j);
    var ar = el('rect', { x: ax - 14, y: TOP - 14, width: 28, height: 28, rx: 6, fill: C.bg2, stroke: C.purple, 'stroke-width': 1.6 }, attn);
    acells.push(ar);
    txt(attn, ax, TOP + 5, j === N - 1 ? 'Q' : 'x' + (j + 1), { 'class': 't-mono', 'text-anchor': 'middle', 'font-size': '11px' });
    txt(attn, ax, TOP - 26, labels[j], { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '9.5px' });
    txt(attn, ax, TOP - 40, j === 0 ? '🔍' : '🖼', { 'text-anchor': 'middle', 'font-size': '12px' });
  }
  // 注意力连线（决策步到所有历史），红色沙发线最粗
  var lines = [];
  for (var k2 = 0; k2 < N - 1; k2++) {
    var ln = el('path', { d: 'M ' + astepX(N - 1) + ' ' + (TOP - 15) + ' Q ' + ((astepX(N - 1) + astepX(k2)) / 2) + ' ' + (TOP - 78) + ' ' + astepX(k2) + ' ' + (TOP - 15), fill: 'none', stroke: C.purple, 'stroke-width': 1, opacity: 0 }, attn);
    lines.push(ln);
  }
  txt(svg, AX0, TOP + 46, '第 8 步（Q）一步直达第 1 步（红色沙发）', { 'class': 't-mut', 'font-size': '10.5px', fill: C.purple });

  // 决策输出
  var decision = el('g', { opacity: 0 }, svg);
  el('rect', { x: 380, y: 252, width: 150, height: 40, rx: 9, fill: C.accent2, opacity: 0.15 }, decision);
  txt(decision, 455, 277, '→ 左转进入客厅', { 'class': 't-label', 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12.5px' });

  var status = document.getElementById('status-attn');
  // 阶段: 0-2 RNN 逐步推进; 3 衰减揭示; 4-6 注意力连线; 7 决策
  var PH = [2200, 2200, 2200, 2100, 1600, 1600, 1600, 2400], T = 0;
  PH.forEach(function (p) { T += p; });
  var HOLD = 2400, start = null;
  function phaseOf(t) {
    var acc = 0;
    for (var i2 = 0; i2 < PH.length; i2++) { acc += PH[i2]; if (t < acc) return i2; }
    return PH.length - 1;
  }
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % (T + HOLD);
    var ph = phaseOf(t);
    // RNN 推进
    for (var i3 = 0; i3 < N; i3++) {
      cells[i3].setAttribute('fill', ph >= 1 && i3 <= ph && ph < 4 ? (i3 === ph ? 'rgba(37,99,235,0.18)' : C.bg2) : (ph >= 4 ? 'rgba(37,99,235,0.10)' : C.bg2));
    }
    // 衰减揭示: ph>=3 后 h1 变淡
    fade.setAttribute('opacity', ph >= 3 ? Math.min(0.82, 0.5 + 0.06 * (ph - 3) + 0.03 * Math.max(0, ph - 4) * 2) : 0);
    // 注意力连线
    for (var k3 = 0; k3 < lines.length; k3++) {
      var strong = (k3 === 0);
      lines[k3].setAttribute('opacity', ph >= 4 ? (strong ? 0.95 : 0.28) : 0);
      lines[k3].setAttribute('stroke-width', strong ? 2.6 : 1);
    }
    acells.forEach(function (ar, j2) { ar.setAttribute('fill', ph >= 4 && j2 === 0 ? 'rgba(124,58,237,0.25)' : (ph >= 4 && j2 === N - 1 ? 'rgba(124,58,237,0.18)' : C.bg2)); });
    decision.setAttribute('opacity', ph >= 7 ? 1 : 0);
    cells[0].setAttribute('stroke', ph >= 3 ? C.warn : C.accent);

    var msgs = [
      '<b style="color:' + C.accent + '">第 1 步</b>：智能体经过红色沙发 —— 关键视觉线索写入 h₁',
      '<b style="color:' + C.accent + '">第 2–3 步</b>：信息只能从 h₁ → h₂ → h₃ 顺序传递……',
      '<b style="color:' + C.accent + '">第 4–7 步</b>：每一步都在"覆盖"上一步的记忆，隐藏状态固定大小',
      '<b class="bad">瓶颈显现</b>：到 t=8，"红色沙发"在 h₁ 里的痕迹已经快被冲淡——RNN 忘了',
      '<b class="pp">自注意力</b>：t=8 的查询（Q）直接看向全部历史 token',
      '<b class="pp">对齐</b>："回到之前的红色沙发" → 与第 1 步 token 关联度最高（粗线）',
      '<b class="pp">检索</b>：其他历史步按相关度弱连接（细线）——无衰减',
      '<b class="ok">✓ 决策</b>：基于完整未压缩的历史输出动作 —— 长程依赖解决'
    ];
    status.innerHTML = msgs[ph];
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.querySelector('[data-replay="attn"]').addEventListener('click', function () { start = null; });
})();
