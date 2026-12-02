// assets/vl08-2.js — 第八章补充动图：GVNav 显著性热点 + LLM 常识推断
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y }, a || {}), p); t.textContent = s; return t; }
  function run() {
    var svg = document.getElementById('svg-gvnav');
    if (!svg || svg.dataset.built) return; svg.dataset.built = '1';
    var status = document.getElementById('status-gvnav');
    var timers = [];
    // 左：第一人称视角框
    var cam = el('g', {}, svg);
    el('rect', { x: 50, y: 60, width: 260, height: 180, rx: 8, fill: '#f8fafc', stroke: '#dce4ef', 'stroke-width': 1.5 }, cam);
    txt(cam, 180, 50, '当前视角（相机帧）', { 'text-anchor': 'middle', 'font-size': '12px', fill: '#5b6b82' });
    // 场景元素：左侧门、中央走廊透视、右侧盆栽
    el('rect', { x: 68, y: 100, width: 44, height: 100, rx: 3, fill: '#d9b382', stroke: '#a1785a' }, cam);
    txt(cam, 90, 155, '门', { 'text-anchor': 'middle', 'font-size': '11px', fill: '#6b4f2e' });
    el('path', { d: 'M 130 240 L 205 100 L 255 100 L 300 240 Z', fill: '#334155' }, cam);
    txt(cam, 218, 170, '走廊', { 'text-anchor': 'middle', 'font-size': '11px', fill: '#cbd5e1' });
    el('circle', { cx: 272, cy: 216, r: 12, fill: '#22c55e' }, cam);
    el('rect', { x: 266, y: 228, width: 12, height: 16, fill: '#a16207' }, cam);
    txt(cam, 282, 258, '盆栽', { 'text-anchor': 'middle', 'font-size': '11px', fill: '#4d7c0f' });
    // 显著性热点
    var hot = el('g', { opacity: 0 }, cam);
    el('circle', { cx: 230, cy: 130, r: 26, fill: 'none', stroke: '#d97706', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, hot);
    el('circle', { cx: 230, cy: 130, r: 10, fill: '#fbbf24', opacity: 0.35 }, hot);
    txt(cam, 230, 92, '显著性得分最高', { 'text-anchor': 'middle', 'font-size': '11px', fill: '#d97706' });
    // 右上：LLM 推断气泡
    var bub = el('g', { opacity: 0 }, svg);
    el('rect', { x: 360, y: 60, width: 400, height: 84, rx: 12, fill: '#eff6ff', stroke: '#2563eb' }, bub);
    txt(bub, 380, 86, '🤖 LLM 常识推断：', { 'font-size': '13px', fill: '#1e40af', 'font-weight': 'bold' });
    txt(bub, 380, 108, '"走廊通常通向其他房间与出口；盆栽和门', { 'font-size': '12.5px', fill: '#1e3a8a' });
    txt(bub, 380, 128, '大概率是房间内部——向走廊方向探索价值最高。"', { 'font-size': '12.5px', fill: '#1e3a8a' });
    // 右下：俯视小地图
    var map = el('g', { opacity: 0 }, svg);
    el('rect', { x: 380, y: 180, width: 380, height: 92, rx: 8, fill: '#f8fafc', stroke: '#dce4ef' }, map);
    txt(map, 395, 200, '俯视地图', { 'font-size': '11px', fill: '#94a3b8' });
    var mpath = el('line', { x1: 420, y1: 245, x2: 700, y2: 245, stroke: '#059669', 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: 0 }, map);
    txt(map, 712, 249, '走廊尽头 →', { 'font-size': '11px', fill: '#059669' });
    var mdot = el('circle', { cx: 420, cy: 245, r: 8, fill: '#2563eb', stroke: '#fff' }, map);
    function step(fn, t) { timers.push(setTimeout(fn, t)); }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      hot.setAttribute('opacity', 0); bub.setAttribute('opacity', 0); map.setAttribute('opacity', 0); mpath.setAttribute('opacity', 0);
      mdot.setAttribute('cx', 420);
      if (status) status.textContent = 'GVNav：让 LLM 亲眼"看图"导航——第一步是把感知注意力显式化。';
      step(function () { hot.setAttribute('opacity', 1); if (status) status.textContent = '显著性模块先圈出视野里最值得看的区域（走廊深处）。'; }, 700);
      step(function () { bub.setAttribute('opacity', 1); if (status) status.textContent = 'LLM 结合常识推断：走廊 = 通往别处的通道 → 优先探索。'; }, 1800);
      step(function () { map.setAttribute('opacity', 1); if (status) status.textContent = '决策落到俯视图上：选定走廊方向。'; }, 3300);
      step(function () { mpath.setAttribute('opacity', 0.85); }, 3800);
      step(function () { mdot.setAttribute('cx', 540); }, 4300);
      step(function () { mdot.setAttribute('cx', 660); if (status) status.textContent = '感知 → 显著性 → 常识推理 → 行动——真机上零样本跑通的关键闭环。'; }, 5100);
    }
    play();
    document.querySelector('[data-replay="gvnav"]').addEventListener('click', play);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-replay="gvnav"]')) play(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
