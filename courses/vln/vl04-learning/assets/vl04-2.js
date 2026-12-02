// assets/vl04-2.js — 第四章补充动图：行为克隆的状态分布偏移"滚雪球"与数据增强"疫苗"
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-snow');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-snow');
    var timers = [];
    // 专家轨迹（蓝）
    var expert = 'M 90 250 L 220 250 L 220 150 L 380 150 L 380 80 L 560 80 L 650 80';
    el('path', { d: expert, fill: 'none', stroke: '#2563eb', 'stroke-width': 3, 'stroke-dasharray': '8 5', opacity: 0.8 }, svg);
    txt(svg, 640, 62, '专家轨迹 → G', { 'text-anchor': 'end', 'font-size': '12px', fill: '#2563eb' });
    // 偏离路径（红，滚雪球）
    var drift = el('path', { d: 'M 220 150 L 290 118 L 360 96 L 420 140 L 470 210 L 430 260', fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5, opacity: 0 }, svg);
    // 恢复路径（绿，增强后）
    var recover = el('path', { d: 'M 220 150 L 290 118 L 330 138 L 380 150 L 380 80 L 560 80', fill: 'none', stroke: '#059669', 'stroke-width': 2.5, opacity: 0 }, svg);
    var dot = el('circle', { cx: 90, cy: 250, r: 8, fill: '#2563eb', stroke: '#fff' }, svg);
    var bump = el('g', { opacity: 0 }, svg);
    el('rect', { x: 208, y: 138, width: 24, height: 24, rx: 4, fill: '#fee2e2', stroke: '#dc2626' }, bump);
    txt(bump, 220, 172, '扰动：擦墙而过', { 'text-anchor': 'middle', 'font-size': '11.5px', fill: '#dc2626' });
    var fail = txt(svg, 452, 250, '❌ 一直没回来', { 'font-size': '13px', fill: '#dc2626', 'font-weight': 'bold', opacity: 0 });
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      drift.setAttribute('opacity', 0); recover.setAttribute('opacity', 0); bump.setAttribute('opacity', 0); fail.setAttribute('opacity', 0);
      dot.setAttribute('cx', 90); dot.setAttribute('cy', 250); dot.setAttribute('fill', '#2563eb');
      if (status) status.textContent = '行为克隆只见过专家走过的状态——一旦偏离一步，会发生什么？';
      var wp1 = [[220, 250], [220, 150]];
      wp1.forEach(function (n, i) { step(function () { dot.setAttribute('cx', n[0]); dot.setAttribute('cy', n[1]); }, 700 + 700 * i); });
      step(function () { bump.setAttribute('opacity', 1); if (status) status.textContent = '在第 2 个拐点被扰动推偏——训练数据里"没有"这种状态，BC 不知道该怎么回。'; }, 2300);
      step(function () { dot.setAttribute('cx', 290); dot.setAttribute('cy', 118); dot.setAttribute('fill', '#dc2626'); }, 2800);
      step(function () { drift.setAttribute('opacity', 1); if (status) status.textContent = '滚雪球：错一步 → 看到的又是新状态 → 再错一步……偏得越来越远。'; }, 3300);
      [[360, 96], [420, 140], [470, 210], [430, 260]].forEach(function (n, i) { step(function () { dot.setAttribute('cx', n[0]); dot.setAttribute('cy', n[1]); }, 3800 + 500 * i); });
      step(function () { fail.setAttribute('opacity', 1); if (status) status.textContent = '协变量偏移（covariate shift）：BC 的死穴——误差随步数累积而非收敛。'; }, 6100);
      step(function () {
        recover.setAttribute('opacity', 1); bump.setAttribute('opacity', 1);
        dot.setAttribute('cx', 290); dot.setAttribute('cy', 118); dot.setAttribute('fill', '#059669');
        if (status) status.textContent = 'Speaker-Follower 数据增强：把扰动状态也造出来喂给模型——"疫苗"接种。';
      }, 7000);
      step(function () { dot.setAttribute('cx', 330); dot.setAttribute('cy', 138); }, 7500);
      step(function () { dot.setAttribute('cx', 380); dot.setAttribute('cy', 150); if (status) status.textContent = '偏离后自己找回主路（绿）……'; }, 7900);
      step(function () { dot.setAttribute('cx', 380); dot.setAttribute('cy', 80); }, 8300);
      step(function () { dot.setAttribute('cx', 650); dot.setAttribute('cy', 80); if (status) status.textContent = '恢复到达 G ✓——这就是 IL 方法需要数据增强 / DAgger 类手段的根本原因。'; }, 8800);
    }
    play();
    document.querySelector('[data-replay="snow"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="snow"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
