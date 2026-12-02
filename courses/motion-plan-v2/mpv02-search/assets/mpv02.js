// Course 06 · 第 2 章动图：同一地图上三种搜索策略的扩展形态对比（Dijkstra / A* / Greedy）
(function () {
  'use strict';
  // 15x11 栅格：0 空 1 障碍；S=(1,9) G=(13,1)（列,行）
  const GRID = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,1],
    [0,0,0,0,0,0,1,1,1,0,0,1,1,0,0],
    [0,0,0,0,1,1,1,0,0,0,0,1,0,0,0],
    [0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
    [0,1,1,0,0,0,0,0,1,1,0,0,0,0,0],
    [0,1,0,0,0,0,0,1,1,0,0,0,0,0,0],
    [0,1,0,0,0,0,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,0,0,0,0,0,0,0,0,0,0],
  ];
  const COLS = 15, ROWS = 11, S = [1, 9], G = [13, 1];
  const MODES = [
    { id: 'dijkstra', name: 'Dijkstra（f = g）', desc: 'f = g：无目标信息，向所有方向均匀扩散', speed: 90 },
    { id: 'astar', name: 'A*（f = g + h）', desc: 'f = g + h：启发式引导，扩展向目标聚焦', speed: 90 },
    { id: 'greedy', name: 'Greedy（f = h）', desc: 'f = h：只听启发式，被障碍骗进局部死角', speed: 140 },
  ];
  let timer = null;

  function heuristic(x, y) { return Math.abs(x - G[0]) + Math.abs(y - G[1]); } // 曼哈顿

  function expandOrder(mode) {
    // 返回按弹出顺序排列的节点序列（简化模拟，用真实优先队列逻辑）
    const key = (x, y, g) => mode.id === 'dijkstra' ? g : (mode.id === 'astar' ? g + heuristic(x, y) : heuristic(x, y));
    const g = {}; g[S] = 0;
    const open = [[key(S[0], S[1], 0), S]];
    const closed = new Set(); const order = [];
    while (open.length && order.length < 150) {
      open.sort((a, b) => a[0] - b[0] || (a[1][0] + a[1][1]) - (b[1][0] + b[1][1]));
      const [, n] = open.shift();
      const nk = n[0] + ',' + n[1];
      if (closed.has(nk)) continue;
      closed.add(nk); order.push(n);
      if (n[0] === G[0] && n[1] === G[1]) break;
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for (const [dx, dy] of dirs) {
        const x = n[0] + dx, y = n[1] + dy;
        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;
        if (GRID[y][x]) continue;
        const k = x + ',' + y;
        if (closed.has(k)) continue;
        const step = dx && dy ? 1.4 : 1;
        const ng = (g[nk] ?? 0) + step;
        if (g[k] === undefined || ng < g[k]) { g[k] = ng; open.push([key(x, y, ng), [x, y]]); }
      }
    }
    return order;
  }

  function render(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 640 480');
    const cell = 40;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'rect')).setAttribute('x', 0), 0;
      const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', x * cell + 1); r.setAttribute('y', y * cell + 1);
      r.setAttribute('width', cell - 2); r.setAttribute('height', cell - 2);
      r.setAttribute('rx', 4);
      r.setAttribute('fill', GRID[y][x] ? '#2b2b33' : 'rgba(255,255,255,0.06)');
      r.setAttribute('stroke', 'rgba(255,255,255,0.10)');
      r.setAttribute('id', `c-${x}-${y}`);
      svg.appendChild(r);
    }
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    s.setAttribute('x', S[0] * cell + cell / 2); s.setAttribute('y', S[1] * cell + cell / 2 + 6);
    s.setAttribute('text-anchor', 'middle'); s.setAttribute('font-size', 20); s.setAttribute('font-weight', 800);
    s.setAttribute('fill', '#59c26f'); s.textContent = 'S';
    svg.appendChild(s);
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', G[0] * cell + cell / 2); t.setAttribute('y', G[1] * cell + cell / 2 + 6);
    t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 20); t.setAttribute('font-weight', 800);
    t.setAttribute('fill', '#f5b940'); t.textContent = 'G';
    svg.appendChild(t);
  }

  function animate(svg, status, mode) {
    if (timer) clearInterval(timer);
    render(svg);
    // 清除所有扩展色
    const order = expandOrder(mode);
    let i = 0;
    status.textContent = mode.name + '：' + mode.desc;
    timer = setInterval(() => {
      if (i >= order.length) { clearInterval(timer); status.textContent = mode.name + '：共扩展 ' + order.length + ' 个节点（曼哈顿启发式 · 8 连通示意）'; return; }
      const [x, y] = order[i++];
      const c = svg.querySelector(`#c-${x}-${y}`);
      if (c && !GRID[y][x]) {
        const shade = mode.id === 'greedy' ? 'rgba(229,106,106,0.55)' : (mode.id === 'astar' ? 'rgba(124,58,237,0.55)' : 'rgba(79,163,227,0.45)');
        c.setAttribute('fill', shade);
      }
    }, mode.speed);
  }

  function runAll() {
    const svgs = document.querySelectorAll('[data-expand-demo]');
    svgs.forEach(svg => {
      const modeId = svg.getAttribute('data-expand-demo');
      const mode = MODES.find(m => m.id === modeId);
      const wrap = svg.closest('.demo-frame');
      const status = wrap && wrap.querySelector('.status');
      if (mode && status) animate(svg, status, mode);
    });
  }

  document.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-replay="expand"]')) runAll();
  });
  document.addEventListener('pointerdown', function (ev) {
    if (ev.target.closest('[data-replay="expand"]')) runAll();
  });
  document.addEventListener('DOMContentLoaded', runAll);
})();
