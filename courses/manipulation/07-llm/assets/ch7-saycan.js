// 第七章动图：SayCan 的打分方式——语言建议概率 × 可行性（affordance）概率
// 五个候选 skill 动态排序，最终"找能量棒 → 拿起 → 递给你"胜出
(function () {
  var svg = document.getElementById('ch7-saycan');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function txt(x, y, s, attrs) {
    var a = { x: x, y: y, 'font-size': 12, fill: '#475569' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a);
    t.textContent = s;
    return t;
  }

  // 指令："我刚锻炼完，能给我拿个零食吗？"
  var skills = [
    { n: '找能量棒', lang: 0.95, feas: 0.92 },
    { n: '拿起能量棒', lang: 0.88, feas: 0.90 },
    { n: '递给你', lang: 0.72, feas: 0.95 },
    { n: '放下物体', lang: 0.25, feas: 0.97 },
    { n: '找苹果', lang: 0.55, feas: 0.85 }
  ];
  skills.forEach(function (s) { s.prod = s.lang * s.feas; });
  var sorted = skills.slice().sort(function (a, b) { return b.prod - a.prod; });
  var winner = sorted[0].n;

  // 布局
  el('rect', { x: 20, y: 24, width: 820, height: 300, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(430, 50, '指令："我刚锻炼完，能给我拿个零食吗？"  →  候选 skill 打分', { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: '#1d4ed8' });
  txt(250, 76, '语言模型：任务相关性', { 'text-anchor': 'middle', 'font-size': 11.5, fill: '#2563eb', 'font-weight': 700 });
  txt(430, 76, 'Value Function：可行性（affordance）', { 'text-anchor': 'middle', 'font-size': 11.5, fill: '#d97706', 'font-weight': 700 });
  txt(610, 76, '相乘后的综合分（SayCan 排序）', { 'text-anchor': 'middle', 'font-size': 11.5, fill: '#047857', 'font-weight': 700 });

  var rowY = [], x0 = 60;
  var bars = [];
  skills.forEach(function (s, i) {
    var y = 96 + i * 44;
    rowY.push(y);
    txt(x0, y + 16, s.n, { 'font-size': 13, 'font-weight': 700, fill: 'var(--fg)' });
    var bl = el('rect', { x: 250, y: y + 4, width: 0, height: 20, rx: 4, fill: 'rgba(37,99,235,0.65)' });
    var bf = el('rect', { x: 345, y: y + 4, width: 0, height: 20, rx: 4, fill: 'rgba(217,119,6,0.65)' });
    var bp = el('rect', { x: 525, y: y + 4, width: 0, height: 20, rx: 4, fill: 'rgba(5,150,105,0.55)' });
    var pl = txt(352, y + 18, '', { 'font-size': 10.5, fill: '#2563eb' });
    var pf = txt(447, y + 18, '', { 'font-size': 10.5, fill: '#b45309' });
    var pp = txt(715, y + 18, '', { 'font-size': 10.5, fill: '#047857', 'font-weight': 700 });
    bars.push({ bl: bl, bf: bf, bp: bp, pl: pl, pf: pf, pp: pp, s: s });
  });
  el('line', { x1: 505, y1: 84, x2: 505, y2: 312, stroke: '#94a3b8', 'stroke-dasharray': '4 4' });
  el('line', { x1: 690, y1: 84, x2: 690, y2: 312, stroke: '#94a3b8', 'stroke-dasharray': '4 4' });

  var status = document.getElementById('saycan-status');
  var PH = [2.2, 2.2, 2.6, 2.6], TOTAL = PH[0] + PH[1] + PH[2] + PH[3];
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    var u = ph === 0 ? 0.35 : (ph === 1 ? 0.75 : 1);
    bars.forEach(function (b) {
      var s = b.s;
      var langU = ph === 0 ? u : 1, feasU = ph < 1 ? 0 : u, prodU = ph < 2 ? 0 : u;
      b.bl.setAttribute('width', (s.lang * 88 * langU).toFixed(1));
      b.bf.setAttribute('width', (s.feas * 88 * feasU).toFixed(1));
      b.bp.setAttribute('width', (s.prod * 155 * prodU).toFixed(1));
      b.pl.textContent = ph >= 0 ? (s.lang * 100).toFixed(0) + '%' : '';
      b.pf.textContent = ph >= 1 ? (s.feas * 100).toFixed(0) + '%' : '';
      b.pp.textContent = ph >= 2 ? (s.prod).toFixed(2) : '';
    });
    var phTxt = ['① 语言模型给每个候选 skill 打"任务相关性"分',
      '② low level policy 的 value function 打"可行性"分',
      '③ 两个概率相乘 → SayCan 综合排序（找能量棒 × 拿起 × 递给你）',
      '④ 排序最高的一步交给 low level policy 执行，然后 update state 循环'][ph];
    if (status) status.textContent = phTxt;
    // 最终执行行高亮
    var wi = skills.indexOf(skills.filter(function (s) { return s.n === winner; })[0]);
    svg.ownerDocument.querySelectorAll('[data-win]').forEach(function (e2) { e2.setAttribute('opacity', 0); });
    if (ph === 3) {
      var hl = svg.ownerDocument.querySelectorAll('[data-win]')[wi];
      if (hl) hl.setAttribute('opacity', 1);
    }
  }
  // 高亮底
  skills.forEach(function (s, i) {
    el('rect', { x: 44, y: rowY[i] - 4, width: 772, height: 30, rx: 6, fill: 'rgba(217,119,6,0.12)', 'data-win': i, opacity: 0 });
  });
  // 高亮底要先渲染（在条形图下层）→ SVG 顺序问题：直接把高亮 rect 移到最前
  var hlRects = svg.querySelectorAll('[data-win]');
  for (var i = hlRects.length - 1; i >= 0; i--) {
    svg.insertBefore(hlRects[i], svg.firstChild.nextSibling);
  }
  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    if (t >= TOTAL) t = 0;
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  var btn = svg.ownerDocument.querySelector('[data-replay="ch7-saycan"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
