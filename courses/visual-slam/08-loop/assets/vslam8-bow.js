// 第 8 讲动图：词袋模型——两图提特征 → 查字典 → 视觉单词直方图 → 相似度
(function () {
  var svg = document.getElementById('vslam8-bow');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function txt(x, y, s, attrs) {
    var a = { x: x, y: y, 'font-size': 11.5, fill: '#475569' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a);
    t.textContent = s;
    return t;
  }
  el('rect', { x: 20, y: 24, width: 820, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(430, 46, '词袋（BoW）：把图像变成"视觉单词的直方图"', { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: '#1d4ed8' });

  // 两张图像（A 与 B，同一场景微动）
  function imgPanel(x0, label) {
    var g = el('g', {});
    el('rect', { x: x0, y: 66, width: 150, height: 110, rx: 6, fill: '#0f172a', stroke: '#334155' }, g);
    txt(x0 + 75, 58, label, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: 'var(--fg)' }, g);
    return g;
  }
  var gA = imgPanel(50, '图像 A');
  var gB = imgPanel(210, '图像 B');
  // 特征点（相同的角点分布，B 稍有扰动）
  var featA = [[70, 92, 0], [105, 86, 1], [140, 96, 2], [88, 130, 3], [165, 140, 4], [120, 158, 0]];
  var featB = [[230, 94, 0], [265, 88, 1], [300, 98, 2], [248, 132, 3], [325, 138, 4], [280, 156, 0]];
  var dotsA = [], dotsB = [];
  featA.forEach(function (f, i) { dotsA.push(el('circle', { cx: f[0], cy: f[1], r: 5, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1, opacity: 0 }, gA)); });
  featB.forEach(function (f, i) { dotsB.push(el('circle', { cx: f[0], cy: f[1], r: 5, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1, opacity: 0 }, gB)); });

  // 字典（中间）：word 1-6
  var dictX = 420;
  txt(dictX + 55, 58, '字典（k-means 聚类）', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#6d28d9' });
  var words = [];
  for (var w = 0; w < 6; w++) {
    var wy = 74 + w * 34;
    el('rect', { x: dictX, y: wy, width: 110, height: 24, rx: 5, fill: 'rgba(124,58,237,0.12)', stroke: 'rgba(124,58,237,0.4)' });
    txt(dictX + 55, wy + 16, 'word ' + (w + 1), { 'text-anchor': 'middle', 'font-size': 11, fill: '#6d28d9' });
    words.push(wy + 12);
  }
  // 查询连线（特征 → word）
  var qLinks = [];
  var mapA = [0, 2, 1, 3, 4, 0];  // 特征 i 对应的 word 索引
  featA.forEach(function (f, i) {
    var wi = mapA[i];
    qLinks.push(el('line', { x1: f[0] + 6, y1: f[1], x2: dictX - 4, y2: words[wi], stroke: 'rgba(37,99,235,0.45)', 'stroke-width': 1.1, opacity: 0 }));
  });
  featB.forEach(function (f, i) {
    var wi = mapA[i];
    qLinks.push(el('line', { x1: f[0] - 6, y1: f[1], x2: dictX + 114, y2: words[wi], stroke: 'rgba(5,150,105,0.45)', 'stroke-width': 1.1, opacity: 0 }));
  });

  // 直方图（右侧）：A 与 B 的 word 计数
  var hX = 610;
  txt(hX + 100, 58, '视觉单词直方图（+ TF-IDF 加权）', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#047857' });
  var histA = [2, 1, 1, 1, 1, 0], histB = [2, 1, 1, 1, 1, 0];
  var barsA = [], barsB = [];
  for (var b = 0; b < 6; b++) {
    var by = 74 + b * 34;
    txt(hX + 16, by + 16, 'w' + (b + 1), { 'font-size': 10.5, fill: '#64748b' });
    barsA.push(el('rect', { x: hX + 30, y: by + 4, width: 0, height: 8, rx: 2, fill: 'rgba(37,99,235,0.7)' }));
    barsB.push(el('rect', { x: hX + 30, y: by + 15, width: 0, height: 8, rx: 2, fill: 'rgba(5,150,105,0.7)' }));
  }
  txt(hX + 30, 290, '蓝 = A ｜ 绿 = B（计数 × TF-IDF 权重）', { 'font-size': 10.5, fill: '#64748b' });
  var simTxt = txt(715, 96, '', { 'text-anchor': 'middle', 'font-size': 20, fill: '#b45309', 'font-weight': 700, opacity: 0 });
  txt(715, 116, 's(A, B)', { 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b', opacity: 0 });

  var status = document.getElementById('vslam8-status');
  var PH = [2.2, 2.4, 2.4, 2.6], TOTAL = 9.6;
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    var u = ph === 0 ? (t / PH[0]) : 1;
    dotsA.forEach(function (d, i) { d.setAttribute('opacity', i / 6 < u ? 1 : 0); });
    dotsB.forEach(function (d, i) { d.setAttribute('opacity', i / 6 < u ? 1 : 0); });
    var linkU = ph === 0 ? 0 : (ph === 1 ? Math.min(1, (t - PH[0]) / PH[1]) : 1);
    qLinks.forEach(function (l, i) { l.setAttribute('opacity', (i / qLinks.length) < linkU ? 0.9 : 0); });
    var histU = ph < 2 ? 0 : (ph === 2 ? Math.min(1, (t - PH[0] - PH[1]) / PH[2]) : 1);
    barsA.forEach(function (bar, i) { bar.setAttribute('width', (histA[i] * 55 * histU).toFixed(1)); });
    barsB.forEach(function (bar, i) { bar.setAttribute('width', (histB[i] * 55 * histU).toFixed(1)); });
    simTxt.setAttribute('opacity', ph === 3 ? 1 : 0);
    svg.querySelectorAll('[data-sim]').forEach(function (n) { n.setAttribute('opacity', ph === 3 ? 1 : 0); });
    simTxt.textContent = ph === 3 ? 's = 0.92' : '';
    if (status) {
      status.textContent = ['两图各自提取 ORB 特征（角点）', '每个特征到字典里查询：它长得像哪个 word？',
        '统计各 word 出现次数 → 直方图（TF-IDF 加权：罕见词权重大）',
        '两个直方图一比 → 相似度 0.92 → 很可能是回环！'][ph];
    }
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
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam8-bow"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
