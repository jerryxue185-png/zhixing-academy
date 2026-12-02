// assets/vl02-2.js — 第二章补充动图：R2R / CVDN / REVERIE 三类任务同图对比
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-tasks');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-tasks');
    var timers = [];
    var rows = [
      { y: 70,  name: 'R2R',      color: '#2563eb', desc: '逐步指令走到目标' },
      { y: 180, name: 'CVDN',     color: '#7c3aed', desc: '中途对话纠偏' },
      { y: 290, name: 'REVERIE',  color: '#059669', desc: '只给目标物体，远程定位' }
    ];
    rows.forEach(function (r) {
      txt(svg, 24, r.y - 4, r.name, { 'font-size': '13px', 'font-weight': 'bold', fill: r.color });
      txt(svg, 78, r.y - 4, r.desc, { 'font-size': '11.5px', fill: '#5b6b82' });
    });
    // 行1 R2R：节点走廊 + agent 走到 G
    var g1 = el('g', { opacity: 0 }, svg);
    var n1 = [[100, 84], [230, 84], [360, 84], [490, 84], [620, 84]];
    n1.forEach(function (n, i) { el('circle', { cx: n[0], cy: n[1], r: 8, fill: i === 0 ? '#2563eb' : (i === 4 ? '#059669' : '#cbd5e1'), stroke: '#94a3b8' }, g1); });
    txt(g1, 620, 110, 'G 🏁', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#059669' });
    txt(g1, 100, 110, 'S', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#2563eb' });
    var d1 = el('circle', { cx: 100, cy: 84, r: 6, fill: '#2563eb', stroke: '#fff' }, g1);
    // 行2 CVDN：agent 走到中部停下，气泡指令纠偏
    var g2 = el('g', { opacity: 0 }, svg);
    var n2 = [[100, 194], [230, 194], [360, 194], [490, 194], [620, 194]];
    n2.forEach(function (n, i) { el('circle', { cx: n[0], cy: n[1], r: 8, fill: '#cbd5e1', stroke: '#94a3b8' }, g2); });
    el('rect', { x: 520, y: 176, width: 34, height: 36, rx: 4, fill: '#e2e8f0', stroke: '#94a3b8' }, g2); // 右门
    el('rect', { x: 430, y: 176, width: 34, height: 36, rx: 4, fill: '#f1f5f9', stroke: '#cbd5e1' }, g2); // 第一扇门
    var d2 = el('circle', { cx: 230, cy: 194, r: 6, fill: '#7c3aed', stroke: '#fff' }, g2);
    var bub = el('g', { opacity: 0 }, g2);
    el('rect', { x: 265, y: 142, width: 240, height: 30, rx: 15, fill: '#ede9fe', stroke: '#7c3aed' }, bub);
    txt(bub, 385, 161, '🗣 进右边第二扇门！', { 'text-anchor': 'middle', 'font-size': '12.5px', fill: '#4c1d95' });
    // 行3 REVERIE：房间框 + 目标物体 TV 高亮 + agent 直奔
    var g3 = el('g', { opacity: 0 }, svg);
    el('rect', { x: 480, y: 270, width: 190, height: 44, rx: 6, fill: '#ecfdf5', stroke: '#059669', 'stroke-width': 1.5 }, g3);
    txt(g3, 575, 298, '目标房间（TV 📺）', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#047857' });
    var d3 = el('circle', { cx: 100, cy: 292, r: 6, fill: '#059669', stroke: '#fff' }, g3);
    var p3 = el('line', { x1: 100, y1: 292, x2: 480, y2: 292, stroke: '#059669', 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, g3);
    txt(g3, 290, 276, '只说"把电视带到我房间"——不描述沿途', { 'font-size': '11.5px', fill: '#047857' });
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      [g1, g2, g3].forEach(function (g) { g.setAttribute('opacity', 0); });
      p3.setAttribute('opacity', 0);
      d1.setAttribute('cx', 100); d2.setAttribute('cx', 230); d3.setAttribute('cx', 100);
      if (status) status.textContent = '同一座房子，三种任务形态：逐句导航 / 中途对话 / 目标导向。';
      step(function () { g1.setAttribute('opacity', 1); if (status) status.textContent = 'R2R：指令逐步给（"走出客厅 → 穿过门厅…"），智能体一步步执行。'; }, 400);
      [[230, 84], [360, 84], [490, 84], [620, 84]].forEach(function (n, i) {
        step(function () { d1.setAttribute('cx', n[0]); }, 1000 + 550 * i);
      });
      step(function () { g2.setAttribute('opacity', 1); if (status) status.textContent = 'CVDN：走着走着迷路了——协作者用一句话纠偏，智能体改向右门。'; }, 3600);
      step(function () { bub.setAttribute('opacity', 1); d2.setAttribute('cx', 470); d2.setAttribute('fill', '#a78bfa'); }, 4400);
      step(function () { d2.setAttribute('cx', 537); d2.setAttribute('fill', '#7c3aed'); if (status) status.textContent = '对话即导航：CVDN 的指令是"中途插入"的，不是事前给全。'; }, 5200);
      step(function () { g3.setAttribute('opacity', 1); if (status) status.textContent = 'REVERIE：只给目标物体（"电视"），智能体自己规划远距离路线。'; }, 6600);
      step(function () { p3.setAttribute('opacity', 0.85); d3.setAttribute('cx', 480); if (status) status.textContent = '三类任务对应三代模型：逐句 → 对话交互 → 目标导向（第 3-6 章逐个拆解）。'; }, 7400);
    }
    play();
    document.querySelector('[data-replay="tasks"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="tasks"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
