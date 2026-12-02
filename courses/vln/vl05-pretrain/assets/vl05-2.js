// assets/vl05-2.js — 第五章补充动图：BEVBert 的 top-down 地图记忆累积
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-bev');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-bev');
    var timers = [];
    var cs = 52, ox = 90, oy = 40, cols = 9, rows = 5;
    var obstacles = { '4,0': 1, '4,1': 1, '4,2': 1, '6,3': 1, '7,3': 1, '2,4': 1 };
    var goal = '8,1';
    for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
      var key = c + ',' + r;
      el('rect', { x: ox + c * cs, y: oy + r * cs, width: cs - 3, height: cs - 3, rx: 5,
        fill: obstacles[key] ? '#374151' : '#f8fafc', stroke: '#dce4ef' }, svg);
    }
    txt(svg, ox + (cols - 1) * cs + cs / 2 - 22, oy + rows * cs + 20, 'G', { 'font-size': '13px', fill: '#059669', 'font-weight': 'bold' });
    var memory = el('g', {}, svg);
    var path = [[0,2],[1,2],[2,2],[3,2],[3,1],[3,0],[2,0],[2,1],[5,1],[6,1],[7,1],[8,1]];
    var agent = el('circle', { cx: ox + 26, cy: oy + 2 * cs + 24, r: 11, fill: '#2563eb', stroke: '#fff', 'stroke-width': 2 }, svg);
    var seen = txt(svg, 570, 26, 'BEV 记忆 0 格', { 'font-size': '13px', fill: '#17233b', 'font-weight': 'bold' });
    var note = txt(svg, 570, 50, '走过/看过才进记忆', { 'font-size': '11.5px', fill: '#5b6b82' });
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    var count = 0;
    function play() {
      timers.forEach(clearTimeout); timers = [];
      memory.innerHTML = ''; count = 0;
      seen.textContent = 'BEV 记忆 0 格';
      agent.setAttribute('cx', ox + 26); agent.setAttribute('cy', oy + 2 * cs + 24); agent.setAttribute('fill', '#2563eb');
      if (status) status.textContent = 'BEVBert：把走过的世界累积成一张 top-down 俯视记忆图。';
      path.forEach(function (n, i) {
        step(function () {
          var x = ox + n[0] * cs + 24, y = oy + n[1] * cs + 24;
          agent.setAttribute('cx', x); agent.setAttribute('cy', y);
          el('rect', { x: ox + n[0] * cs, y: oy + n[1] * cs, width: cs - 3, height: cs - 3, rx: 5, fill: '#dbeafe', opacity: 0.75 }, memory);
          count++; seen.textContent = 'BEV 记忆 ' + count + ' 格';
          if (i >= path.length - 1) { agent.setAttribute('fill', '#059669'); }
        }, 600 + 620 * i);
      });
      var mid = Math.floor(path.length / 2);
      step(function () { if (status) status.textContent = '注意第 ' + (mid + 1) + ' 步：绕过墙（深灰）——不重访也知道哪能走、哪已看空。'; }, 600 + 620 * mid);
      step(function () {
        if (status) status.textContent = '终点：记忆图上"未走但已看"的区域也能直接规划——BEVBert 用它取代昂贵的重访，大幅提速。';
      }, 600 + 620 * path.length + 200);
    }
    play();
    document.querySelector('[data-replay="bev"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="bev"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
