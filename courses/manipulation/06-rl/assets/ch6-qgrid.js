// 第六章动图：Q-learning 在 5x5 网格世界的收敛过程
// 预跑 140 个 episode（ε-greedy），回放：热图 = max Q，agent 沿当期路径走，右侧画 return 曲线
(function () {
  var svg = document.getElementById('ch6-qgrid');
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

  /* ---------- 环境 ---------- */
  var G = 5;                                  // 5x5
  var START = [0, 4], GOAL = [4, 0];
  var OBST = [[1, 1], [3, 2]];                // [col,row]
  var ACTS = [[0, -1], [0, 1], [-1, 0], [1, 0]]; // 上 下 左 右
  var ALPHA = 0.5, GAMMA = 0.9, STEPREW = -0.04, GOALREW = 10, HITREW = -1;
  function isObst(c, r) {
    for (var i = 0; i < OBST.length; i++) if (OBST[i][0] === c && OBST[i][1] === r) return true;
    return false;
  }
  function idx(c, r) { return r * G + c; }

  /* ---------- 预跑 Q-learning ---------- */
  var EPISODES = 140, MAXSTEPS = 60;
  var Q = [];
  for (var s = 0; s < G * G; s++) { Q.push([0, 0, 0, 0]); }
  var rnd = (function () { var x = 123456789; return function () { x = (x * 48271) % 2147483647; return x / 2147483647; }; })();
  var episodes = [];                          // {path:[ [c,r]... ], ret, eps}
  function epsAt(ep) { return Math.max(0.05, 0.3 * Math.pow(0.985, ep)); }
  for (var ep = 0; ep < EPISODES; ep++) {
    var c = START[0], r = START[1], ret = 0, path = [[c, r]];
    var epsilon = epsAt(ep);
    for (var t = 0; t < MAXSTEPS; t++) {
      var a;
      if (rnd() < epsilon) a = Math.floor(rnd() * 4);
      else {
        var best = 0, bv = -1e9;
        for (var k = 0; k < 4; k++) if (Q[idx(c, r)][k] > bv) { bv = Q[idx(c, r)][k]; best = k; }
        a = best;
      }
      var nc = c + ACTS[a][0], nr = r + ACTS[a][1];
      var hit = (nc < 0 || nc >= G || nr < 0 || nr >= G || isObst(nc, nr));
      if (hit) { nc = c; nr = r; }
      var rew = (!hit && nc === GOAL[0] && nr === GOAL[1]) ? GOALREW : (hit ? HITREW : STEPREW);
      ret += rew;
      var done = (!hit && nc === GOAL[0] && nr === GOAL[1]);
      var maxQ2 = -1e9;
      for (var k2 = 0; k2 < 4; k2++) if (Q[idx(nc, nr)][k2] > maxQ2) maxQ2 = Q[idx(nc, nr)][k2];
      var target = rew + (done ? 0 : GAMMA * maxQ2);
      Q[idx(c, r)][a] += ALPHA * (target - Q[idx(c, r)][a]);
      c = nc; r = nr;
      path.push([c, r]);
      if (done) break;
    }
    episodes.push({ path: path, ret: ret, eps: epsilon, steps: path.length - 1 });
  }
  // node 验证注入点（供构建期检查；浏览器端无影响）
  if (typeof window === 'undefined') { /* node 验证由外部脚本截取算法段执行 */ }

  /* ---------- SVG ---------- */
  var CS = 52, GX0 = 46, GY0 = 40;            // cell size / grid origin
  el('rect', { x: 20, y: 24, width: 340, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(190, 46, '5×5 网格世界（颜色 = max Q）', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#1d4ed8' });
  var cells = [];
  for (var rr = 0; rr < G; rr++) {
    cells.push([]);
    for (var cc = 0; cc < G; cc++) {
      var cell = el('rect', { x: GX0 + cc * CS, y: GY0 + rr * CS, width: CS - 3, height: CS - 3, rx: 6, fill: '#f1f5f9', stroke: '#cbd5e1' });
      cells[rr].push(cell);
    }
  }
  OBST.forEach(function (o) {
    cells[o[1]][o[0]].setAttribute('fill', '#475569');
    cells[o[1]][o[0]].setAttribute('stroke', '#334155');
  });
  cells[GOAL[1]][GOAL[0]].setAttribute('fill', 'rgba(5,150,105,0.35)');
  cells[GOAL[1]][GOAL[0]].setAttribute('stroke', '#059669');
  var gLab = txt(GX0 + GOAL[0] * CS + CS / 2, GY0 + GOAL[1] * CS + CS / 2 + 4, 'G', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#047857' });
  var sLab = txt(GX0 + START[0] * CS + CS / 2, GY0 + START[1] * CS + CS / 2 + 4, 'S', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#334155' });
  var agent = el('circle', { cx: GX0 + START[0] * CS + CS / 2, cy: GY0 + START[1] * CS + CS / 2, r: 9, fill: '#2563eb', stroke: '#fff', 'stroke-width': 2 });

  // 右板：return 曲线
  var CX0 = 400, CY0 = 60, CW = 420, CH = 190;
  el('rect', { x: 380, y: 24, width: 460, height: 296, rx: 10, fill: 'rgba(5,150,105,0.04)', stroke: 'var(--rule)' });
  txt(610, 46, '每回合 return（折扣前累计）', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#047857' });
  el('line', { x1: CX0, y1: CY0 + CH, x2: CX0 + CW, y2: CY0 + CH, stroke: '#94a3b8', 'stroke-width': 1.2 });
  el('line', { x1: CX0, y1: CY0, x2: CX0, y2: CY0 + CH, stroke: '#94a3b8', 'stroke-width': 1.2 });
  txt(CX0 - 6, CY0 + 10, '10', { 'text-anchor': 'end', 'font-size': 10 });
  txt(CX0 - 6, CY0 + CH, '-1', { 'text-anchor': 'end', 'font-size': 10 });
  txt(CX0 + CW, CY0 + CH + 16, 'episode →', { 'text-anchor': 'end', 'font-size': 10.5 });
  var curve = el('polyline', { points: '', fill: 'none', stroke: '#059669', 'stroke-width': 2 });
  var dots = el('g', {});
  var stat1 = txt(400, 288, '', { 'font-size': 12.5, fill: 'var(--fg)', 'font-weight': 700 });
  var stat2 = txt(400, 308, '', { 'font-size': 11.5, fill: '#64748b' });
  var status = document.getElementById('qgrid-status');

  function cellColor(c, r) {
    if ((c === GOAL[0] && r === GOAL[1]) || isObst(c, r)) return null;
    var m = -1e9;
    for (var k = 0; k < 4; k++) if (Q[idx(c, r)][k] > m) m = Q[idx(c, r)][k];
    if (m <= 0.01) return '#f1f5f9';
    var u = Math.min(1, m / (GOALREW * 0.9));
    var v = Math.round(241 - u * (241 - 167));
    var v2 = Math.round(245 - u * (245 - 139));
    return 'rgb(' + v + ',' + v2 + ',250)';
  }
  function paintQ() {
    for (var rr = 0; rr < G; rr++) for (var cc = 0; cc < G; cc++) {
      var col = cellColor(cc, rr);
      if (col) cells[rr][cc].setAttribute('fill', col);
    }
  }
  function paintCurve(nEp) {
    var pts = [];
    for (var i = 0; i < nEp && i < EPISODES; i++) {
      var x = CX0 + (i / (EPISODES - 1)) * CW;
      var v = Math.max(-1, Math.min(10, episodes[i].ret));
      var y = CY0 + CH - ((v + 1) / 11) * CH;
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    curve.setAttribute('points', pts.join(' '));
  }

  var epIdx = 0, stepIdx = 0, playEp = 0, speed = 3;
  function render() {
    var e = episodes[playEp];
    if (stepIdx < e.path.length) {
      var p = e.path[stepIdx];
      agent.setAttribute('cx', GX0 + p[0] * CS + CS / 2);
      agent.setAttribute('cy', GY0 + p[1] * CS + CS / 2);
    }
    paintCurve(playEp + 1);
    stat1.textContent = 'episode ' + (playEp + 1) + ' / ' + EPISODES + ' ｜ return ' + e.ret.toFixed(2) + ' ｜ 步数 ' + e.steps;
    stat2.textContent = 'ε = ' + e.eps.toFixed(3) + '（ε-greedy 探索随训练衰减）';
    if (status) {
      status.textContent = playEp < 10 ? '早期：随机探索为主，Q 表几乎全 0'
        : (playEp < 60 ? '中期：Q 表逐步收敛，热图变绿、路径变短'
        : '后期：ε 已衰减，贪心路径基本最优');
    }
  }
  function tick() {
    var e = episodes[playEp];
    stepIdx += speed;
    if (stepIdx >= e.path.length) {
      paintQ();                             // 每个 episode 结束刷新热图
      playEp++;
      stepIdx = 0;
      if (playEp >= EPISODES) { playEp = EPISODES - 1; stepIdx = episodes[playEp].path.length - 1; render(); return; }
      e = episodes[playEp];
      agent.setAttribute('cx', GX0 + e.path[0][0] * CS + CS / 2);
      agent.setAttribute('cy', GY0 + e.path[0][1] * CS + CS / 2);
    }
    render();
    requestAnimationFrame(tick);
  }
  paintQ(); render();
  requestAnimationFrame(tick);
  var btn = svg.ownerDocument.querySelector('[data-replay="ch6-qgrid"]');
  if (btn) btn.addEventListener('click', function () {
    // 重置 Q 与 episodes：简单做法 —— 整页刷新 Q 状态由重播按钮触发重算
    for (var s2 = 0; s2 < G * G; s2++) Q[s2] = [0, 0, 0, 0];
    var x2 = 123456789;
    rnd = function () { x2 = (x2 * 48271) % 2147483647; return x2 / 2147483647; };
    episodes = [];
    for (var ep2 = 0; ep2 < EPISODES; ep2++) {
      var c2 = START[0], r2 = START[1], ret2 = 0, path2 = [[c2, r2]];
      var epsilon2 = epsAt(ep2);
      for (var t2 = 0; t2 < MAXSTEPS; t2++) {
        var a2;
        if (rnd() < epsilon2) a2 = Math.floor(rnd() * 4);
        else {
          var best2 = 0, bv2 = -1e9;
          for (var k3 = 0; k3 < 4; k3++) if (Q[idx(c2, r2)][k3] > bv2) { bv2 = Q[idx(c2, r2)][k3]; best2 = k3; }
          a2 = best2;
        }
        var nc2 = c2 + ACTS[a2][0], nr2 = r2 + ACTS[a2][1];
        var hit2 = (nc2 < 0 || nc2 >= G || nr2 < 0 || nr2 >= G || isObst(nc2, nr2));
        if (hit2) { nc2 = c2; nr2 = r2; }
        var rew2 = (!hit2 && nc2 === GOAL[0] && nr2 === GOAL[1]) ? GOALREW : (hit2 ? HITREW : STEPREW);
        ret2 += rew2;
        var done2 = (!hit2 && nc2 === GOAL[0] && nr2 === GOAL[1]);
        var mx = -1e9;
        for (var k4 = 0; k4 < 4; k4++) if (Q[idx(nc2, nr2)][k4] > mx) mx = Q[idx(nc2, nr2)][k4];
        var tgt = rew2 + (done2 ? 0 : GAMMA * mx);
        Q[idx(c2, r2)][a2] += ALPHA * (tgt - Q[idx(c2, r2)][a2]);
        c2 = nc2; r2 = nr2;
        path2.push([c2, r2]);
        if (done2) break;
      }
      episodes.push({ path: path2, ret: ret2, eps: epsilon2, steps: path2.length - 1 });
    }
    paintQ(); playEp = 0; stepIdx = 0; render();
    requestAnimationFrame(tick);
  });
})();
