// 第二章动图：RRT 与 RRT* 并排生长（相同采样序列），对比路径与代价
// RRT*：choose parent（半径内选代价最小的父节点）+ rewire（重连更优的邻居）
(function () {
  var svg = document.getElementById('ch2-rrt');
  if (!svg) return;

  /* ---------- 伪随机（固定种子，保证两棵树采样一致） ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- 几何 ---------- */
  var OBST = [[170, 80, 62, 100], [300, 168, 92, 52]];  // 相对每块面板
  function segHitsRect(x1, y1, x2, y2, r) {
    var rx = r[0], ry = r[1], rw = r[2], rh = r[3];
    function inside(x, y) { return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh; }
    if (inside(x1, y1) || inside(x2, y2)) return true;
    function segSeg(ax, ay, bx, by, cx, cy, dx, dy) {
      var d1x = bx - ax, d1y = by - ay, d2x = dx - cx, d2y = dy - cy;
      var den = d1x * d2y - d1y * d2x;
      if (Math.abs(den) < 1e-9) return false;
      var t = ((cx - ax) * d2y - (cy - ay) * d2x) / den;
      var u = ((cx - ax) * d1y - (cy - ay) * d1x) / den;
      return t >= 0 && t <= 1 && u >= 0 && u <= 1;
    }
    var c = [[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh]];
    for (var i = 0; i < 4; i++) {
      var a = c[i], b = c[(i + 1) % 4];
      if (segSeg(x1, y1, x2, y2, a[0], a[1], b[0], b[1])) return true;
    }
    return false;
  }
  function collisionFree(x1, y1, x2, y2, ox) {
    for (var i = 0; i < OBST.length; i++)
      if (segHitsRect(x1, y1, x2, y2, [OBST[i][0] + ox, OBST[i][1], OBST[i][2], OBST[i][3]])) return false;
    return true;
  }

  /* ---------- RRT / RRT* ---------- */
  function makeTree(ox, isStar) {
    return { ox: ox, star: isStar, nodes: [{ x: 60, y: 255, p: -1, c: 0 }], found: -1, done: false };
  }
  function steer(n, tx, ty) {
    var dx = tx - n.x, dy = ty - n.y, d = Math.sqrt(dx * dx + dy * dy);
    var step = 26;
    if (d <= step) return [tx, ty];
    return [n.x + dx / d * step, n.y + dy / d * step];
  }
  var rand = mulberry32(20261130);
  function sample() { return rand() < 0.05 ? [395, 65] : [40 + rand() * 370, 40 + rand() * 240]; }

  function nearest(t, x, y) {
    var best = -1, bd = 1e18;
    for (var i = 0; i < t.nodes.length; i++) {
      var n = t.nodes[i], d = (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function stepTree(t) {
    if (t.done) return;
    var s = sample();
    var ni = nearest(t, s[0], s[1]);
    var np = t.nodes[ni];
    var q = steer(np, s[0], s[1]);
    if (!collisionFree(np.x, np.y, q[0], q[1], t.ox)) return;
    var pi = ni, pc;
    var R = 72;
    if (t.star) {  // choose parent：半径内找（到根代价 + 连接距离）最小者
      pc = 1e18;
      for (var i = 0; i < t.nodes.length; i++) {
        var m = t.nodes[i];
        if ((m.x - q[0]) * (m.x - q[0]) + (m.y - q[1]) * (m.y - q[1]) > R * R) continue;
        if (!collisionFree(m.x, m.y, q[0], q[1], t.ox)) continue;
        var cc = m.c + Math.sqrt((m.x - q[0]) * (m.x - q[0]) + (m.y - q[1]) * (m.y - q[1]));
        if (cc < pc) { pc = cc; pi = i; }
      }
    } else {
      pc = np.c + Math.sqrt(np.x === q[0] && np.y === q[1] ? 0 : Math.pow(np.x - q[0], 2) + Math.pow(np.y - q[1], 2));
    }
    t.nodes.push({ x: q[0], y: q[1], p: pi, c: pc });
    var idx = t.nodes.length - 1;
    if (t.star) {  // rewire
      var nw = t.nodes[idx];
      for (var j = 0; j < idx; j++) {
        var v = t.nodes[j];
        if ((v.x - nw.x) * (v.x - nw.x) + (v.y - nw.y) * (v.y - nw.y) > R * R) continue;
        if (!collisionFree(nw.x, nw.y, v.x, v.y, t.ox)) continue;
        var nc = nw.c + Math.sqrt((v.x - nw.x) * (v.x - nw.x) + (v.y - nw.y) * (v.y - nw.y));
        if (nc < v.c - 1e-6) {
          v.p = idx; v.c = nc;
          // 更新子树代价
          var stack = [j];
          while (stack.length) {
            var u = stack.pop();
            for (var k = 0; k < t.nodes.length; k++) {
              if (t.nodes[k].p === u && k !== u) {
                var par = t.nodes[u];
                t.nodes[k].c = par.c + Math.sqrt((par.x - t.nodes[k].x) * (par.x - t.nodes[k].x) + (par.y - t.nodes[k].y) * (par.y - t.nodes[k].y));
                stack.push(k);
              }
            }
          }
        }
      }
    }
    if (Math.sqrt((q[0] - 395) * (q[0] - 395) + (q[1] - 65) * (q[1] - 65)) < 30) {
      if (t.found < 0 || t.star) {
        // RRT 首次到达即定格；RRT* 随 rewire 持续取更优的 goal 区域节点
        if (t.found < 0 || t.nodes[idx].c < t.nodes[t.found].c) t.found = idx;
      }
    }
  }
  function pathPts(t) {
    if (t.found < 0) return '';
    var pts = [], i = t.found;
    while (i >= 0) { pts.unshift(t.nodes[i].x.toFixed(1) + ',' + t.nodes[i].y.toFixed(1)); i = t.nodes[i].p; }
    return pts.join(' ');
  }

  /* ---------- SVG 场景 ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function panel(x0, title, color) {
    var g = el('g', {});
    el('rect', { x: x0 + 20, y: 24, width: 400, height: 266, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' }, g);
    var t = el('text', { x: x0 + 36, y: 46, 'font-size': 13.5, 'font-weight': 700, fill: color }, g);
    t.textContent = title;
    for (var i = 0; i < OBST.length; i++)
      el('rect', { x: OBST[i][0] + x0, y: OBST[i][1], width: OBST[i][2], height: OBST[i][3], rx: 3, fill: 'rgba(100,116,139,0.35)', stroke: '#64748b' }, g);
    el('circle', { cx: 60 + x0, cy: 255, r: 6, fill: '#059669', stroke: '#fff', 'stroke-width': 1.5 }, g);
    el('circle', { cx: 395 + x0, cy: 65, r: 12, fill: 'none', stroke: '#d97706', 'stroke-dasharray': '4 3', 'stroke-width': 2 }, g);
    el('circle', { cx: 395 + x0, cy: 65, r: 4, fill: '#d97706' }, g);
    var lab = el('text', { x: 60 + x0, y: 274, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#059669' }, g); lab.textContent = '起点';
    var lab2 = el('text', { x: 395 + x0, y: 88, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#b45309' }, lab.parentNode); lab2.textContent = '目标区域';
    return g;
  }
  var gL = panel(0, 'RRT（single query）', '#2563eb');
  var gR = panel(420, 'RRT*（choose parent + rewire）', '#059669');
  var edgesL = el('polyline', { points: '', fill: 'none' }, gL);
  var pathL = el('polyline', { points: '', fill: 'none', stroke: '#2563eb', 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0 }, gL);
  var edgesR = el('polyline', { points: '', fill: 'none' }, gR);
  var pathR = el('polyline', { points: '', fill: 'none', stroke: '#059669', 'stroke-width': 3.2, 'stroke-linecap': 'round', opacity: 0 }, gR);
  var status = document.getElementById('rrt-status');

  var tL = makeTree(0, false), tR = makeTree(420, true);
  var MAXIT = 170, iter = 0;

  function render() {
    var ptsL = [], ptsR = [];
    for (var i = 1; i < tL.nodes.length; i++) {
      var n = tL.nodes[i], p = tL.nodes[n.p];
      ptsL.push(p.x.toFixed(1) + ',' + p.y.toFixed(1), n.x.toFixed(1) + ',' + n.y.toFixed(1));
    }
    for (var i2 = 1; i2 < tR.nodes.length; i2++) {
      var n2 = tR.nodes[i2], p2 = tR.nodes[n2.p];
      ptsR.push(p2.x.toFixed(1) + ',' + p2.y.toFixed(1), n2.x.toFixed(1) + ',' + n2.y.toFixed(1));
    }
    edgesL.setAttribute('points', ptsL.join(' '));
    edgesL.setAttribute('stroke', 'rgba(37,99,235,0.35)'); edgesL.setAttribute('stroke-width', 1.1);
    edgesR.setAttribute('points', ptsR.join(' '));
    edgesR.setAttribute('stroke', 'rgba(5,150,105,0.35)'); edgesR.setAttribute('stroke-width', 1.1);
    if (tL.found >= 0) { pathL.setAttribute('points', pathPts(tL)); pathL.setAttribute('opacity', 1); }
    if (tR.found >= 0) { pathR.setAttribute('points', pathPts(tR)); pathR.setAttribute('opacity', 1); }
    if (status) {
      var cl = tL.found >= 0 ? tL.nodes[tL.found].c.toFixed(0) : '—';
      var cr = tR.found >= 0 ? tR.nodes[tR.found].c.toFixed(0) : '—';
      status.textContent = '迭代 ' + iter + '｜RRT 代价 ' + cl + '（首达即定格）｜RRT* 代价 ' + cr + '（rewire 持续变优）';
    }
  }
  function tick() {
    if (iter < MAXIT) {
      stepTree(tL); stepTree(tR);
      iter++;
      render();
      requestAnimationFrame(tick);
    } else { render(); }
  }
  requestAnimationFrame(tick);

  var btn = svg.ownerDocument.querySelector('[data-replay="ch2-rrt"]');
  if (btn) btn.addEventListener('click', function () {
    rand = mulberry32(20261130);
    tL = makeTree(0, false); tR = makeTree(420, true); iter = 0;
    pathL.setAttribute('opacity', 0); pathR.setAttribute('opacity', 0);
    requestAnimationFrame(tick);
  });
})();
