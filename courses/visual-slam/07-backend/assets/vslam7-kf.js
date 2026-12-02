// 第 7 讲动图：KF 的预测与更新——蒙眼走房间，不确定性椭圆随预测变大、随观测缩小
(function () {
  var svg = document.getElementById('vslam7-kf');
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

  el('rect', { x: 20, y: 24, width: 520, height: 296, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(280, 46, '房间俯视：蒙眼走 + 偶尔睁眼', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d4ed8' });
  // 房间（矩形走廊）
  el('rect', { x: 60, y: 70, width: 440, height: 220, rx: 6, fill: 'rgba(15,23,42,0.03)', stroke: '#94a3b8', 'stroke-width': 2.5 });
  // 墙角与画（观测地标）
  var wall = { x: 500, y: 70 };
  var pic = { x: 60, y: 200 };
  el('line', { x1: wall.x - 14, y1: wall.y - 2, x2: wall.x + 14, y2: wall.y + 18, stroke: '#7c3aed', 'stroke-width': 2.5 });
  el('line', { x1: wall.x + 14, y1: wall.y - 2, x2: wall.x - 14, y2: wall.y + 18, stroke: '#7c3aed', 'stroke-width': 2.5 });
  txt(wall.x - 10, wall.y + 34, '墙角', { 'font-size': 11, fill: '#6d28d9' });
  el('rect', { x: pic.x - 4, y: pic.y - 12, width: 22, height: 16, rx: 2, fill: 'none', stroke: '#7c3aed', 'stroke-width': 2 });
  txt(pic.x - 6, pic.y + 20, '一幅画', { 'font-size': 11, fill: '#6d28d9' });

  // 走路路径（多段）
  var path = [[100, 250], [170, 210], [240, 175], [310, 140], [380, 105], [455, 80]];
  el('polyline', { points: path.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: 'none', stroke: 'rgba(100,116,139,0.35)', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });

  // 人 + 不确定性椭圆（状态：索引 + 椭圆缩放进度 + 是否已观测）
  var man = el('circle', { cx: path[0][0], cy: path[0][1], r: 8, fill: '#2563eb', stroke: '#fff', 'stroke-width': 2 });
  var ell = el('ellipse', { cx: path[0][0], cy: path[0][1], rx: 14, ry: 10, fill: 'rgba(37,99,235,0.14)', stroke: 'rgba(37,99,235,0.55)', 'stroke-width': 1.5 });
  var obsMark = el('circle', { cx: wall.x, cy: wall.y + 8, r: 0, fill: 'none', stroke: '#d97706', 'stroke-width': 2.2, opacity: 0 });
  txt(280, 312, '', { 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b' });

  // 右板：prediction / update 两步说明
  el('rect', { x: 560, y: 24, width: 280, height: 296, rx: 10, fill: 'rgba(5,150,105,0.04)', stroke: 'var(--rule)' });
  txt(700, 46, 'KF 两步（本讲第 4 节）', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#047857' });
  function stepBox(y, color, title, line) {
    el('rect', { x: 578, y: y, width: 244, height: 56, rx: 8, fill: 'var(--bg2)', stroke: color });
    txt(592, y + 21, title, { 'font-size': 12.5, 'font-weight': 700, fill: color });
    txt(592, y + 40, line, { 'font-size': 10.5, fill: '#64748b' });
  }
  stepBox(62, '#2563eb', 'Prediction 预测', '运动方程推先验：不确定性 ↑');
  stepBox(128, '#d97706', 'Update 更新', '观测修正：不确定性 ↓');
  var kfNote = txt(578, 216, '', { 'font-size': 11, fill: '#475569' });
  txt(578, 240, '', { 'font-size': 11, fill: '#475569' });
  txt(700, 292, '闭眼=只有预测 ｜ 睁眼=有观测修正', { 'text-anchor': 'middle', 'font-size': 11, fill: '#b45309', 'font-weight': 700 });

  var status = document.getElementById('vslam7-status');
  // 剧本：{move: 走到第几段, obs: 是否观测, grow: 椭圆目标大小}
  var SCRIPT = [
    { seg: 1, grow: 1.4, obs: false, msg: '蒙眼走第一步：只有运动方程 → 椭圆（不确定性）变大' },
    { seg: 2, grow: 2.1, obs: false, msg: '继续蒙眼走：误差累积，椭圆越来越大' },
    { seg: 3, grow: 2.8, obs: false, msg: '再走再涨——照这样下去很快就不知道自己在哪了' },
    { seg: 4, grow: 0.7, obs: 'wall', msg: '睁眼看到墙角！Update：椭圆骤然缩小，位置被修正' },
    { seg: 5, grow: 1.5, obs: false, msg: '又蒙眼走：不确定性重新累积（但比没修正前小）' },
    { seg: 6, grow: 0.7, obs: 'pic', msg: '再次睁眼看到一幅画——又修正一次。这就是 prediction / update 循环' }
  ];
  function ellipseAt(idx, u) {
    // 椭圆大小：从上一步的 0.7 基准 → 本步 grow
    var base = idx === 0 ? 0.9 : (SCRIPT[idx - 1].obs ? 0.7 : 1.0);
    var target = SCRIPT[idx].grow;
    var r = base + (target - base) * u;
    return { rx: 14 * r + 6, ry: 10 * r + 4 };
  }
  function render(t) {
    var idx = Math.floor(t / 2.2);
    if (idx >= SCRIPT.length) idx = SCRIPT.length - 1;
    var u = Math.min(1, (t - idx * 2.2) / 2.2);
    var st = SCRIPT[idx];
    var segU = Math.min(1, u * 1.6);
    var a = path[Math.min(st.seg - 1, path.length - 1)];
    var b = path[Math.min(st.seg, path.length - 1)];
    var mx = a[0] + (b[0] - a[0]) * segU, my = a[1] + (b[1] - a[1]) * segU;
    man.setAttribute('cx', mx); man.setAttribute('cy', my);
    var es = ellipseAt(idx, u);
    ell.setAttribute('cx', mx); ell.setAttribute('cy', my);
    ell.setAttribute('rx', es.rx.toFixed(1)); ell.setAttribute('ry', es.ry.toFixed(1));
    if (st.obs) {
      var ou = Math.max(0, (u - 0.5) * 2);
      obsMark.setAttribute('cx', st.obs === 'wall' ? wall.x : pic.x + 7);
      obsMark.setAttribute('cy', st.obs === 'wall' ? wall.y + 8 : pic.y - 4);
      obsMark.setAttribute('r', 26 * (1 - ou) + 8);
      obsMark.setAttribute('opacity', ou > 0 ? 0.9 : 0);
      // 椭圆中心被拉向观测地标
      if (ou > 0) {
        var tx = st.obs === 'wall' ? wall.x - 24 : pic.x + 40;
        var ty = st.obs === 'wall' ? wall.y + 34 : pic.y - 24;
        ell.setAttribute('cx', (mx + (tx - mx) * ou).toFixed(1));
        ell.setAttribute('cy', (my + (ty - my) * ou).toFixed(1));
        man.setAttribute('cx', ell.getAttribute('cx'));
        man.setAttribute('cy', ell.getAttribute('cy'));
      }
    } else {
      obsMark.setAttribute('opacity', 0);
    }
    kfNote.textContent = idx < 3 ? '此刻：只有 prediction，噪声不断加进来' : (st.obs ? 'update 生效：观测修正状态估计' : '修正后再预测——不确定性从更小的基准增长');
    if (status) status.textContent = st.msg;
  }
  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    if (t >= SCRIPT.length * 2.2) t = 0;
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  var btn = svg.ownerDocument.querySelector('[data-replay="vslam7-kf"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
