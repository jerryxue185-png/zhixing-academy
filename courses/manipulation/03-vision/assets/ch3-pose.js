// 第三章动图：感知 → 相机系 → 手眼变换 → 机器人系（pick & place 感知链）
// 数值自洽：p_cam=(0.18,0.11,0.86)，R=Rx(90°)，t=(0.27,1.16,-0.07) → p_base=(0.45,0.30,0.04)
(function () {
  var svg = document.getElementById('ch3-pose');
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

  /* ---------- 左板：侧视场景 ---------- */
  var gL = el('g', {});
  el('rect', { x: 20, y: 24, width: 420, height: 286, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' }, gL);
  el('line', { x1: 36, y1: 292, x2: 424, y2: 292, stroke: '#94a3b8', 'stroke-width': 3 }, gL); // 桌面
  txt(380, 284, '桌面', { 'font-size': 11, fill: '#64748b' }, gL);
  // base 与 base 坐标系
  var baseG = el('g', {}, gL);
  el('rect', { x: 46, y: 272, width: 26, height: 20, rx: 3, fill: '#334155' }, baseG);
  el('line', { x1: 59, y1: 272, x2: 59, y2: 246, stroke: '#059669', 'stroke-width': 2 }, baseG);
  el('line', { x1: 59, y1: 272, x2: 88, y2: 272, stroke: '#d97706', 'stroke-width': 2 }, baseG);
  txt(66, 240, 'base 系', { 'font-size': 11, fill: '#047857' }, baseG);
  // 机械臂末端（phase3 移动）
  var arm = el('polyline', { points: '59,272 130,190 236,232', fill: 'none', stroke: '#2563eb', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0 }, gL);
  // 物体
  el('rect', { x: 222, y: 270, width: 34, height: 22, rx: 3, fill: 'rgba(124,58,237,0.18)', stroke: '#7c3aed' }, gL);
  txt(239, 264, '物体', { 'text-anchor': 'middle', 'font-size': 11, fill: '#6d28d9' }, gL);
  // mask 高亮（phase0）
  var mask = el('rect', { x: 216, y: 264, width: 46, height: 30, rx: 5, fill: 'rgba(217,119,6,0.25)', stroke: '#d97706', 'stroke-dasharray': '5 4', opacity: 0 }, gL);
  // 6D 位姿轴（phase0）
  var axes6d = el('g', { opacity: 0 }, gL);
  el('line', { x1: 239, y1: 281, x2: 239, y2: 258, stroke: '#2563eb', 'stroke-width': 2 }, axes6d);
  el('line', { x1: 239, y1: 281, x2: 262, y2: 281, stroke: '#059669', 'stroke-width': 2 }, axes6d);
  el('line', { x1: 239, y1: 281, x2: 228, y2: 296, stroke: '#dc2626', 'stroke-width': 2 }, axes6d);
  txt(246, 254, 'z', { 'font-size': 10, fill: '#2563eb' }, axes6d);
  txt(266, 285, 'x', { 'font-size': 10, fill: '#059669' }, axes6d);
  // 相机（外置，eye-to-hand）
  var camG = el('g', {}, gL);
  el('rect', { x: 224, y: 52, width: 30, height: 20, rx: 3, fill: '#475569' }, camG);
  txt(239, 44, '外置相机', { 'text-anchor': 'middle', 'font-size': 11, fill: '#475569' }, camG);
  var ray = el('line', { x1: 239, y1: 72, x2: 239, y2: 268, stroke: '#d97706', 'stroke-width': 1.5, 'stroke-dasharray': '6 4', opacity: 0 }, gL);
  var camFrame = el('g', { opacity: 0.35 }, gL);
  el('line', { x1: 239, y1: 80, x2: 239, y2: 104, stroke: '#2563eb', 'stroke-width': 2 }, camFrame);
  el('line', { x1: 239, y1: 80, x2: 216, y2: 80, stroke: '#059669', 'stroke-width': 2 }, camFrame);
  txt(243, 108, 'z（光轴）', { 'font-size': 10, fill: '#2563eb' }, camFrame);

  /* ---------- 右板：坐标与矩阵 ---------- */
  var gR = el('g', {});
  el('rect', { x: 456, y: 24, width: 384, height: 286, rx: 10, fill: 'rgba(5,150,105,0.04)', stroke: 'var(--rule)' }, gR);
  var stR = txt(476, 52, '', { 'font-size': 13.5, 'font-weight': 700, fill: 'var(--fg)' }, gR);
  var lineA = txt(476, 92, '', { 'font-size': 12.5, fill: '#475569' }, gR);
  var lineB = txt(476, 114, '', { 'font-size': 12.5, fill: '#475569' }, gR);
  // 变换矩阵
  var matG = el('g', { opacity: 0 }, gR);
  txt(628, 150, 'T(base←cam)', { 'text-anchor': 'middle', 'font-size': 12, fill: '#6d28d9', 'font-weight': 700 }, matG);
  var matRows = [[1, 0, 0, 0.27], [0, 0, -1, 1.16], [0, 1, 0, -0.07]];
  var matCells = [];
  for (var r = 0; r < 3; r++) {
    matCells.push([]);
    for (var c = 0; c < 4; c++) {
      var cell = txt(548 + c * 60, 176 + r * 26, String(matRows[r][c]), { 'text-anchor': 'middle', 'font-size': 13, fill: c === 3 ? '#d97706' : '#475569', 'font-weight': 700 }, matG);
      matCells[r].push(cell);
    }
  }
  txt(500, 176 + 2 * 26 + 26, 'R（旋转）', { 'font-size': 11, fill: '#64748b' }, matG);
  txt(700, 176 + 2 * 26 + 26, 't（平移）', { 'font-size': 11, fill: '#b45309' }, matG);
  var eqTxt = txt(476, 286, '', { 'font-size': 13, fill: '#047857', 'font-weight': 700 }, gR);

  var status = document.getElementById('pose-status');
  var PH = [2.2, 2.2, 2.6, 2.8], TOTAL = PH[0] + PH[1] + PH[2] + PH[3];
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    mask.setAttribute('opacity', ph === 0 ? 1 : 0);
    axes6d.setAttribute('opacity', ph === 0 ? 1 : 0);
    ray.setAttribute('opacity', ph === 1 ? 1 : 0);
    camFrame.setAttribute('opacity', ph === 1 ? 1 : (ph === 2 ? 0.9 : 0.35));
    baseG.setAttribute('opacity', ph === 3 ? 1 : 0.6);
    arm.setAttribute('opacity', ph === 3 ? 0.9 : 0);
    matG.setAttribute('opacity', ph >= 2 ? 1 : 0);
    if (ph === 0) {
      stR.textContent = '① 感知：分割 + 6D 位姿估计';
      lineA.textContent = '输出：物体 mask + 旋转 R 与平移 t（6D 位姿）';
      lineB.textContent = '“物体在哪、朝向如何”——抓取的前提';
      eqTxt.textContent = '';
    } else if (ph === 1) {
      stR.textContent = '② 相机坐标系下的观测';
      lineA.textContent = 'p_cam = (0.18, 0.11, 0.86) m';
      lineB.textContent = 'z 为光轴方向：物体在光轴前方 0.86 m';
      eqTxt.textContent = '';
    } else if (ph === 2) {
      stR.textContent = '③ 手眼变换：进入机器人坐标系';
      lineA.textContent = 'p_base = R · p_cam + t';
      lineB.textContent = 'T(base←cam) 来自手眼标定（AX = XB）';
      eqTxt.textContent = '';
    } else {
      stR.textContent = '④ 机器人系坐标 → 规划抓取';
      lineA.textContent = 'p_base = (0.45, 0.30, 0.04) m';
      lineB.textContent = '交给抓取位姿生成 + 路径规划（IK + 插值）';
      eqTxt.textContent = '整条感知链闭合，经典 pipeline 跑通';
    }
    if (status) {
      status.textContent = ['分割 + 6D 位姿估计', '相机系坐标', '手眼变换 T(base←cam)', '机器人系坐标 → 规划'][ph];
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
  var btn = svg.ownerDocument.querySelector('[data-replay="ch3-pose"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
