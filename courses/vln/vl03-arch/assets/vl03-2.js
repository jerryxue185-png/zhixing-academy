// assets/vl03-2.js — 第三章补充动图：RNN 链式衰减 vs Transformer 长程直连
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-attn2');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-attn2');
    var timers = [];
    var toks = ['走出', '客厅', '经过', '红色', '沙发', '到达', '门厅'];
    var bx = 90, bw = 74, gap = 24, y1 = 80;
    var rects1 = [], rects2 = [];
    toks.forEach(function (t, i) {
      rects1.push(el('rect', { x: bx + i * (bw + gap), y: y1 - 22, width: bw, height: 34, rx: 6, fill: '#e8f0fe', stroke: '#2563eb' }, svg));
      txt(svg, bx + i * (bw + gap) + bw / 2, y1, t, { 'text-anchor': 'middle', 'font-size': '13px', fill: '#17233b' });
    });
    // 上半：RNN 链式传递，每步衰减
    var chain = el('g', { opacity: 0 }, svg);
    txt(chain, 90, 30, 'RNN / LSTM：信息链式传递，越走越淡', { 'font-size': '13.5px', 'font-weight': 'bold', fill: '#17233b' });
    for (var i = 0; i < toks.length - 1; i++) {
      var o = 0.9 * Math.pow(0.72, i + 1);
      var arr = el('line', { x1: bx + i * (bw + gap) + bw, y1: y1 - 8, x2: bx + (i + 1) * (bw + gap), y2: y1 - 8, stroke: '#2563eb', 'stroke-width': 2.5, opacity: 0 }, chain);
      timers.push(setTimeout((function (a, op, idx) { return function () { a.setAttribute('opacity', op); a.dataset.idx = idx; }; })(arr, o, i), 500 + 500 * i));
    }
    txt(chain, 435, 128, '"红色沙发"传到第 7 步只剩 10% 痕迹', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#dc2626', opacity: 0, id: 'rnn-note' });
    // 下半：Transformer 直连弧
    var attn = el('g', { opacity: 0 }, svg);
    var y2 = 232;
    toks.forEach(function (t, i) {
      rects2.push(el('rect', { x: bx + i * (bw + gap), y: y2 - 22, width: bw, height: 34, rx: 6, fill: '#e8f0fe', stroke: '#2563eb' }, attn));
      txt(attn, bx + i * (bw + gap) + bw / 2, y2, t, { 'text-anchor': 'middle', 'font-size': '13px', fill: '#17233b' });
    });
    txt(attn, 90, 182, 'Transformer 自注意力：任意两 token 一步直连', { 'font-size': '13.5px', 'font-weight': 'bold', fill: '#17233b' });
    var arc1 = el('path', { d: 'M 357 206 Q 250 140 329 206', fill: 'none', stroke: '#059669', 'stroke-width': 2.5, opacity: 0 }, attn);   // 到达→沙发
    var arc2 = el('path', { d: 'M 357 206 Q 230 125 283 206', fill: 'none', stroke: '#059669', 'stroke-width': 2.5, opacity: 0 }, attn);  // 到达→红色
    var q = el('circle', { cx: 394, cy: 210, r: 8, fill: '#d97706', stroke: '#fff', opacity: 0 }, attn);
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      chain.setAttribute('opacity', 1); attn.setAttribute('opacity', 1);
      chain.querySelectorAll('line').forEach(function (l) { l.setAttribute('opacity', 0); });
      arc1.setAttribute('opacity', 0); arc2.setAttribute('opacity', 0); q.setAttribute('opacity', 0);
      var note = svg.querySelector('#rnn-note'); if (note) note.setAttribute('opacity', 0);
      if (status) status.textContent = '同一个"经过红色沙发再到门厅"：两种架构怎么把远处信息送到当前决策？';
      for (var i = 0; i < toks.length - 1; i++) {
        step((function (idx) { return function () {
          var l = chain.querySelectorAll('line')[idx];
          l.setAttribute('opacity', (0.9 * Math.pow(0.72, idx + 1)).toFixed(2));
          if (status) status.textContent = 'RNN：第 ' + (idx + 1) + ' 跳——每跳衰减 28%，"红色沙发"越来越淡…';
        }; })(i), 700 + 600 * i);
      }
      step(function () { if (note) note.setAttribute('opacity', 1); }, 700 + 600 * 6);
      step(function () { q.setAttribute('opacity', 1); if (status) status.textContent = 'Transformer：决策步"到达"直接向任意 token 发查询——距离无关。'; }, 5300);
      step(function () { arc1.setAttribute('opacity', 0.9); }, 5700);
      step(function () { arc2.setAttribute('opacity', 0.9); if (status) status.textContent = '"红色沙发"两根注意力弧一步到位——HAMT / VLN-BERT 因此能记住长指令细节。'; }, 6100);
    }
    play();
    document.querySelector('[data-replay="attn2"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="attn2"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
