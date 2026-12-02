// assets/vl07-2.js — 第七章补充动图：同一面墙，地面绕行 vs 无人机飞越
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-fly');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-fly');
    var timers = [];
    // 地面 + 楼
    el('rect', { x: 40, y: 270, width: 700, height: 16, fill: '#e2e8f0' }, svg);
    txt(svg, 60, 306, '地面', { 'font-size': '11.5px', fill: '#94a3b8' });
    el('rect', { x: 380, y: 130, width: 46, height: 140, fill: '#475569' }, svg);
    txt(svg, 403, 122, '楼', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#475569' });
    txt(svg, 403, 200, '25 m', { 'text-anchor': 'middle', 'font-size': '11px', fill: '#f1f5f9' });
    // 高度标尺
    el('line', { x1: 730, y1: 130, x2: 730, y2: 270, stroke: '#cbd5e1' }, svg);
    [[130, '40 m'], [200, '25 m'], [270, '0 m']].forEach(function (t) { txt(svg, 738, t[0] + 4, t[1], { 'font-size': '10.5px', fill: '#94a3b8' }); });
    // 地面机器人：被楼挡住 → 沿地面绕行（远路弧线）
    var ground = el('path', { d: 'M 90 262 L 370 262 Q 300 200 200 200 Q 340 200 370 262 L 380 262', fill: 'none', stroke: '#94a3b8', 'stroke-width': 0, opacity: 0 }, svg);
    var gpath = el('path', { d: 'M 90 262 L 368 262 Q 340 180 300 168 Q 420 200 380 262', fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, svg);
    var gdot = el('rect', { x: 82, y: 254, width: 16, height: 10, rx: 2, fill: '#2563eb' }, svg);
    txt(svg, 90, 246, '地面机器人', { 'font-size': '11.5px', fill: '#2563eb' });
    // 无人机：起飞 → 直线飞越 → 降落
    var upath = el('path', { d: 'M 90 262 Q 160 130 260 96 L 380 96 Q 500 110 620 262', fill: 'none', stroke: '#059669', 'stroke-width': 2.5, opacity: 0 }, svg);
    var ud = el('g', {}, svg);
    el('rect', { x: -9, y: -3, width: 18, height: 6, rx: 3, fill: '#059669' }, ud);
    el('line', { x1: -7, y1: -5, x2: -3, y2: -9, stroke: '#059669', 'stroke-width': 1.5 }, ud);
    el('line', { x1: 7, y1: -5, x2: 3, y2: -9, stroke: '#059669', 'stroke-width': 1.5 }, ud);
    ud.setAttribute('transform', 'translate(90 258)');
    txt(svg, 90, 60, '无人机', { 'font-size': '11.5px', fill: '#059669' });
    var gtxt = txt(svg, 300, 330, '地面：被楼挡住 → 绕行 3 倍路径', { 'font-size': '12px', fill: '#dc2626', opacity: 0 });
    var utxt = txt(svg, 620, 330, 'UAV：升高 15 m 直接飞越', { 'font-size': '12px', fill: '#059669', opacity: 0, 'text-anchor': 'end' });
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      gpath.setAttribute('opacity', 0); upath.setAttribute('opacity', 0); gtxt.setAttribute('opacity', 0); utxt.setAttribute('opacity', 0);
      gdot.setAttribute('x', 82); gdot.setAttribute('y', 254);
      ud.setAttribute('transform', 'translate(90 258)');
      if (status) status.textContent = '空中导航独有的自由度：第三维"高度"不只是参数，而是新的规划空间。';
      step(function () { gpath.setAttribute('opacity', 0.85); if (status) status.textContent = '地面机器人：楼挡路——绕行远路（红虚线），路径 ×3。'; }, 600);
      step(function () { gdot.setAttribute('x', 330); gdot.setAttribute('y', 200); }, 1400);
      step(function () { gdot.setAttribute('x', 82); gdot.setAttribute('y', 254); }, 2100);
      step(function () { upath.setAttribute('opacity', 0.9); utxt.setAttribute('opacity', 1); if (status) status.textContent = '无人机：爬升到楼顶上方，直线飞越——距离与遮挡同时解决。'; }, 2600);
      [[160, 170], [260, 92], [380, 92], [500, 105], [620, 254]].forEach(function (n, i) {
        step(function () { ud.setAttribute('transform', 'translate(' + n[0] + ' ' + (n[1] - 4) + ')'); }, 3100 + 650 * i);
      });
      step(function () { gtxt.setAttribute('opacity', 1); if (status) status.textContent = '但高度也带来代价：气象、能耗、法规、3D 感知——第 7 章的两面性。'; }, 6600);
    }
    play();
    document.querySelector('[data-replay="fly"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="fly"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
