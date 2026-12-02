// assets/vl06-2.js — 第六章补充动图：MiC（March in Chat）对话纠偏改向
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-mic');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-mic');
    var timers = [];
    // 走廊
    el('rect', { x: 60, y: 190, width: 660, height: 70, rx: 8, fill: '#f1f5f9', stroke: '#dce4ef' }, svg);
    txt(svg, 390, 215, '走廊', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#94a3b8' });
    var doorL = el('rect', { x: 200, y: 178, width: 44, height: 54, rx: 4, fill: '#e2e8f0', stroke: '#94a3b8', 'stroke-width': 1.5 }, svg);
    txt(svg, 222, 170, '左门', { 'text-anchor': 'middle', 'font-size': '11.5px', fill: '#5b6b82' });
    var doorR = el('rect', { x: 560, y: 178, width: 44, height: 54, rx: 4, fill: '#e2e8f0', stroke: '#94a3b8', 'stroke-width': 1.5 }, svg);
    txt(svg, 582, 170, '右门', { 'text-anchor': 'middle', 'font-size': '11.5px', fill: '#5b6b82' });
    var agent = el('circle', { cx: 90, cy: 225, r: 10, fill: '#2563eb', stroke: '#fff', 'stroke-width': 2 }, svg);
    var wrong = el('path', { d: 'M 90 225 L 200 225', fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5, opacity: 0 }, svg);
    var back = el('path', { d: 'M 200 225 L 260 225', fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-dasharray': '5 4', opacity: 0 }, svg);
    var right = el('path', { d: 'M 260 225 L 560 225', fill: 'none', stroke: '#059669', 'stroke-width': 2.5, opacity: 0 }, svg);
    var bub1 = el('g', { opacity: 0 }, svg);
    el('rect', { x: 130, y: 60, width: 300, height: 46, rx: 12, fill: '#ede9fe', stroke: '#7c3aed' }, bub1);
    txt(bub1, 280, 80, '🧑 用户：停！不是左门——是右边那扇。', { 'text-anchor': 'middle', 'font-size': '13px', fill: '#4c1d95' });
    el('line', { x1: 222, y1: 106, x2: 222, y2: 172, stroke: '#7c3aed', 'stroke-dasharray': '3 3' }, bub1);
    var bub2 = el('g', { opacity: 0 }, svg);
    el('rect', { x: 380, y: 60, width: 280, height: 46, rx: 12, fill: '#ecfdf5', stroke: '#059669' }, bub2);
    txt(bub2, 520, 80, '🤖 智能体：收到，转向右侧门。', { 'text-anchor': 'middle', 'font-size': '13px', fill: '#065f46' });
    el('line', { x1: 582, y1: 106, x2: 582, y2: 172, stroke: '#059669', 'stroke-dasharray': '3 3' }, bub2);
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      [wrong, back, right, bub1, bub2].forEach(function (e) { e.setAttribute('opacity', 0); });
      agent.setAttribute('cx', 90); agent.setAttribute('cy', 225); agent.setAttribute('fill', '#2563eb');
      if (status) status.textContent = 'MiC：导航不只是"接收指令"，还能在对话中被纠正。';
      step(function () { wrong.setAttribute('opacity', 0.85); if (status) status.textContent = '智能体按初始理解走向左门……'; }, 500);
      step(function () { agent.setAttribute('cx', 200); }, 1400);
      step(function () { bub1.setAttribute('opacity', 1); if (status) status.textContent = '用户中途打断——一句自然语言纠偏（不是预先写好的指令）。'; }, 2200);
      step(function () { back.setAttribute('opacity', 1); if (status) status.textContent = '智能体理解了：先退回来。'; }, 3300);
      step(function () { agent.setAttribute('cx', 260); }, 3800);
      step(function () { bub2.setAttribute('opacity', 1); if (status) status.textContent = '回复确认 + 重新规划：对话式导航的"协商"闭环。'; }, 4300);
      step(function () { right.setAttribute('opacity', 0.85); }, 4800);
      step(function () { agent.setAttribute('cx', 430); }, 5300);
      step(function () { agent.setAttribute('cx', 560); agent.setAttribute('fill', '#059669'); if (status) status.textContent = '到达右门 ✓——LLM 作为认知核心，让"改主意"变成一次普通对话。'; }, 6100);
    }
    play();
    document.querySelector('[data-replay="mic"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="mic"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
