// assets/vl05.js — 第五章动图：MLM / MIM / ITM 三个代理任务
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

  var svg = document.getElementById('svg-proxy');
  if (!svg) return;

  var status = document.getElementById('status-proxy');

  /* 三个面板 */
  // 面板 1: MLM
  var p1 = el('g', {}, svg);
  txt(p1, 40, 50, '① MLM 掩码语言建模', { 'class': 't-label', fill: C.accent, 'font-size': '13px' });
  var words = ['Walk', 'past', 'the', '[MASK]', 'and', 'turn', 'left'];
  var wordEls = [];
  words.forEach(function (w, i) {
    var x = 40 + i * 92;
    var g = el('g', {}, p1);
    var r = el('rect', { x: x, y: 66, width: 84, height: 34, rx: 7, fill: w === '[MASK]' ? 'rgba(37,99,235,0.12)' : C.bg2, stroke: w === '[MASK]' ? C.accent : C.rule, 'stroke-width': 1.5 }, g);
    var t = txt(g, x + 42, 88, w, { 'class': w === '[MASK]' ? 't-mono' : 't-label', 'text-anchor': 'middle', 'font-size': '12px', fill: w === '[MASK]' ? C.accent : C.ink });
    wordEls.push({ g: g, r: r, t: t });
  });
  txt(p1, 40, 132, '句子自己出填空题 → 模型根据上下文猜被遮的词', { 'class': 't-mut', 'font-size': '11px' });
  var ans1 = txt(p1, 40, 156, '', { 'class': 't-mono', 'font-size': '12.5px', fill: C.accent2 });

  // 面板 2: MIM
  var p2 = el('g', {}, svg);
  txt(p2, 40, 200, '② MIM 掩码图像建模', { 'class': 't-label', fill: C.accent2, 'font-size': '13px' });
  var cell = 26, gx = 40, gy = 214, cols = 12, rows = 3;
  var masks = [4, 5, 10, 16, 17, 23];
  var cellEls = [];
  for (var i = 0; i < cols * rows; i++) {
    var cx = gx + (i % cols) * cell, cy = gy + Math.floor(i / cols) * cell;
    var isMask = masks.indexOf(i) >= 0;
    var hue = 90 + ((i * 37) % 160);
    var r = el('rect', { x: cx, y: cy, width: cell - 2, height: cell - 2, rx: 3, fill: isMask ? C.bg2 : 'hsl(' + hue + ',45%,' + (55 + (i * 13) % 20) + '%)' , stroke: isMask ? C.accent2 : 'none', 'stroke-width': 1.2 }, p2);
    cellEls.push({ r: r, masked: isMask, hue: hue, light: 55 + (i * 13) % 20 });
  }
  txt(p2, 420, 240, '遮住图像块 → 模型补全', { 'class': 't-mut', 'font-size': '11px' });
  txt(p2, 420, 262, '学到的：纹理 / 物体结构 / 空间连续性', { 'class': 't-mut', 'font-size': '11px' });

  // 面板 3: ITM
  var p3 = el('g', {}, svg);
  txt(p3, 620, 50, '③ ITM 图像-文本匹配', { 'class': 't-label', fill: C.purple, 'font-size': '13px' });
  // 左图
  var img = el('g', {}, p3);
  el('rect', { x: 620, y: 62, width: 120, height: 80, rx: 8, fill: 'rgba(124,58,237,0.06)', stroke: C.rule, 'stroke-width': 1.5 }, img);
  el('rect', { x: 640, y: 100, width: 34, height: 26, rx: 4, fill: 'rgba(220,38,38,0.75)' }, img);   // 红沙发
  el('rect', { x: 690, y: 78, width: 14, height: 44, rx: 3, fill: 'rgba(37,99,235,0.65)' }, img);    // 蓝门
  txt(img, 680, 136, 'RGB 全景帧', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10px' });
  // 文本
  txt(p3, 756, 90, '"a red sofa in', { 'class': 't-label', 'font-size': '12px' });
  txt(p3, 756, 110, 'the living room"', { 'class': 't-label', 'font-size': '12px' });
  var itmRes = el('g', { opacity: 0 }, p3);
  el('rect', { x: 756, y: 124, width: 118, height: 30, rx: 8, fill: 'rgba(5,150,105,0.15)', stroke: C.accent2, 'stroke-width': 1.5 }, itmRes);
  txt(itmRes, 815, 144, '✓ 匹配 (label 1)', { 'class': 't-label', 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px' });
  txt(p3, 620, 172, '配对题：词"red" ↔ 画面红色区域', { 'class': 't-mut', 'font-size': '11px' });
  txt(p3, 620, 190, '正是"指令 ↔ 观测"对齐能力的预演', { 'class': 't-mut', 'font-size': '11px' });

  var P = [2400, 2400, 2400, 2400, 2400], T = 12000, HOLD = 2400, start = null;
  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) % (T + HOLD);
    var ph = Math.min(4, Math.floor(t / P[0]));
    // MLM: ph>=1 填入答案
    var answers = ['piano', '', '', '', ''];
    ans1.textContent = ph >= 1 && ph < 2 ? '→ 预测:  piano  ✓（靠语法 + 常识）' : '';
    wordEls.forEach(function (we, j) {
      if (words[j] === '[MASK]') {
        we.t.textContent = ph >= 1 && ph < 2 ? 'piano' : '[MASK]';
        we.r.setAttribute('fill', ph >= 1 && ph < 2 ? 'rgba(5,150,105,0.15)' : 'rgba(37,99,235,0.12)');
        we.r.setAttribute('stroke', ph >= 1 && ph < 2 ? C.accent2 : C.accent);
        we.t.setAttribute('fill', ph >= 1 && ph < 2 ? C.accent2 : C.accent);
      }
    });
    // MIM: ph>=2 补图
    cellEls.forEach(function (ce) {
      if (ce.masked) {
        if (ph >= 2) ce.r.setAttribute('fill', 'hsl(' + ce.hue + ',45%,' + ce.light + '%)'), ce.r.setAttribute('stroke', 'none');
        else ce.r.setAttribute('fill', C.bg2), ce.r.setAttribute('stroke', C.accent2);
      }
    });
    // ITM: ph>=3 判定
    itmRes.setAttribute('opacity', ph >= 3 ? 1 : 0);
    // 高亮当前面板
    p1.setAttribute('opacity', ph === 0 || ph === 1 ? 1 : 0.5);
    p2.setAttribute('opacity', ph === 2 ? 1 : 0.5);
    p3.setAttribute('opacity', ph === 3 ? 1 : 0.5);
    var msgs = [
      '<b style="color:' + C.accent + '">① MLM</b>：遮住指令里的一个词 —— "Walk past the [MASK] and turn left"，模型必须用语法 + 常识猜出 "piano"',
      '<b class="ok">① 答案揭晓</b>：语言侧的填空题学会词义、搭配与常识 —— 这些能力直接迁移到"读懂导航指令"',
      '<b class="ok">② MIM</b>：遮住图像块让模型补全 —— 被迫学会纹理、物体结构与空间连续性（视觉侧的填空题）',
      '<b class="pp">③ ITM</b>：判断图文是否配对 —— 词 "red" 与画面中的红色沙发区域对齐，这就是跨模态对齐的填空题',
      '<b>小结</b>：三种"自己出题自己答"的自监督任务，练出 What 层能力；下一层 SAP / TOM 再教 How（见下文金字塔）'
    ];
    status.innerHTML = msgs[ph];
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.querySelector('[data-replay="proxy"]').addEventListener('click', function () { start = null; });
})();
