// assets/vl01-2.js — 第一章补充动图：SR / SPL / NE 三指标一图看懂
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-metrics');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-metrics');
    var timers = [];
    // 节点图
    var nodes = [[90,160,'S'],[230,160,'v1'],[370,160,'v2'],[510,160,'v3'],[650,160,'G']];
    nodes.forEach(function (n, i) {
      el('circle', { cx: n[0], cy: n[1], r: 9, fill: i === 0 ? '#2563eb' : (i === 4 ? '#059669' : '#cbd5e1'), stroke: '#94a3b8' }, svg);
      txt(svg, n[0], n[1] + 26, n[2], { 'text-anchor': 'middle', 'font-size': '12px', fill: '#5b6b82' });
    });
    el('line', { x1: 90, y1: 160, x2: 650, y2: 160, stroke: '#059669', 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: 0.75 }, svg);
    txt(svg, 370, 132, '最短路径（规划器基于图算出）', { 'text-anchor': 'middle', 'font-size': '11.5px', fill: '#059669' });
    // 预测路径 1（红）：v2 后误入上方侧区，停在 (510,60) —— 没到 G
    var red = el('path', { d: 'M 90 160 L 230 160 L 370 160 Q 440 60 510 60', fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5, opacity: 0 }, svg);
    // 预测路径 2（橙）：v2 后绕上方侧区再回到 v3、G —— 到了但多绕
    var orange = el('path', { d: 'M 90 160 L 230 160 L 370 160 Q 440 60 510 60 Q 580 60 580 160 L 650 160', fill: 'none', stroke: '#d97706', 'stroke-width': 2.5, opacity: 0 }, svg);
    var dot = el('circle', { cx: 90, cy: 160, r: 7, fill: '#2563eb', stroke: '#fff' }, svg);
    // 指标牌
    var panel = el('g', { opacity: 0 }, svg);
    el('rect', { x: 560, y: 210, width: 230, height: 92, rx: 10, fill: '#f8fafc', stroke: '#dce4ef' }, panel);
    var tNE = txt(panel, 575, 236, 'NE  —', { 'font-size': '13px', fill: '#17233b', 'font-weight': 'bold' });
    var tSR = txt(panel, 575, 262, 'SR  —', { 'font-size': '13px', fill: '#17233b', 'font-weight': 'bold' });
    var tSPL = txt(panel, 575, 288, 'SPL —', { 'font-size': '13px', fill: '#17233b', 'font-weight': 'bold' });
    function setNE(v) { tNE.textContent = 'NE  ' + v + ' m'; }
    function setSR(v) { tSR.textContent = 'SR  ' + v; }
    function setSPL(v) { tSPL.textContent = 'SPL ' + v; }
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      red.setAttribute('opacity', 0); orange.setAttribute('opacity', 0); panel.setAttribute('opacity', 0);
      dot.setAttribute('cx', 90); dot.setAttribute('cy', 160); dot.setAttribute('fill', '#2563eb');
      setNE('—'); setSR('—'); setSPL('—');
      if (status) status.textContent = '指标三兄弟：终点误差 NE、成功率 SR、按路径长度加权成功率 SPL——同一条指令，三种算法表现。';
      step(function () {
        red.setAttribute('opacity', 1);
        if (status) status.textContent = '算法甲（红）：走到 v2 后误入侧区，停在离 G 还有 3.5 m 的地方——失败。NE = 3.5 m，SR = 0。';
        setNE('3.5'); setSR('0 ✗');
        dot.setAttribute('cx', 510); dot.setAttribute('cy', 60); dot.setAttribute('fill', '#dc2626');
      }, 1400);
      step(function () {
        orange.setAttribute('opacity', 1);
        if (status) status.textContent = '算法乙（橙）：绕了一段远路但精确停在 G——SR = 1 ✓。但走了 1.6 倍最短路长，SPL = 1/1.6 ≈ 0.63。';
        setNE('0.2'); setSR('50% ✓'); setSPL('0.63');
        dot.setAttribute('cx', 650); dot.setAttribute('cy', 160); dot.setAttribute('fill', '#d97706');
      }, 4200);
      step(function () {
        if (status) status.textContent = '结论：SR 只看"到没到"，SPL 才惩罚"绕路到达"——评估一个智能体必须三件套一起看。';
        panel.setAttribute('opacity', 1);
      }, 6600);
    }
    play();
    document.querySelector('[data-replay="metrics"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="metrics"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
