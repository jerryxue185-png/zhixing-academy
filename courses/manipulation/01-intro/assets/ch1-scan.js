// 第一章动图：笛卡尔 → IK → 关节空间样条插值 → 停顿 → 回笛卡尔检查
// 扫描案例：末端依次经过 4 个扫描位姿，每段五次多项式插值后停顿 1s（速度=0），
// 右侧实时描绘两关节角度曲线 q1 / q2。
(function () {
  var svg = document.getElementById('ch1-scan');
  if (!svg) return;
  var W = 860, H = 330;
  var bx = 110, by = 218, L1 = 92, L2 = 76;
  var wp = [[170, 130], [200, 115], [230, 125], [255, 145]];

  function ik(x, y) {
    var dx = x - bx, dy = y - by;
    var d2 = dx * dx + dy * dy;
    var d = Math.sqrt(d2);
    d = Math.min(d, L1 + L2 - 0.5);
    var c2 = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2);
    c2 = Math.max(-1, Math.min(1, c2));
    var q2 = -Math.acos(c2);              // 肘向上（屏幕坐标 y 向下）
    var q1 = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    return [q1, q2];
  }

  // 构建静态场景
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  // 左图板
  el('rect', { x: 18, y: 24, width: 424, height: 250, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  el('rect', { x: 60, y: 236, width: 340, height: 14, rx: 4, fill: 'rgba(100,116,139,0.18)' }); // 台面
  el('rect', { x: 196, y: 182, width: 66, height: 32, rx: 5, fill: 'rgba(124,58,237,0.16)', stroke: '#7c3aed' }); // 被扫描物体
  var lbl = el('text', { x: 229, y: 202, 'text-anchor': 'middle', 'font-size': 11, fill: '#6d28d9' }); lbl.textContent = '物体';
  // 基座
  el('rect', { x: bx - 16, y: by - 6, width: 32, height: 26, rx: 4, fill: '#334155' });
  // 途径点
  wp.forEach(function (p, i) {
    el('circle', { cx: p[0], cy: p[1], r: 5, fill: 'none', stroke: '#d97706', 'stroke-width': 2 });
    var t = el('text', { x: p[0], y: p[1] - 10, 'text-anchor': 'middle', 'font-size': 11, fill: '#b45309' });
    t.textContent = '位姿' + (i + 1);
  });
  // 机械臂：两段连杆
  var gArm = el('g', {});
  var l1 = el('line', { x1: bx, y1: by, x2: bx, y2: by - L1, stroke: '#2563eb', 'stroke-width': 7, 'stroke-linecap': 'round' }, gArm);
  var l2 = el('line', { x1: bx, y1: by - L1, x2: bx + L2, y2: by - L1, stroke: '#059669', 'stroke-width': 6, 'stroke-linecap': 'round' }, gArm);
  var jEl = el('circle', { cx: bx, cy: by - L1, r: 6, fill: '#fff', stroke: '#2563eb', 'stroke-width': 2.5 }, gArm);
  var ee = el('circle', { cx: bx + L1 + L2, cy: by - L1, r: 5.5, fill: '#d97706', stroke: '#fff', 'stroke-width': 1.5 }, gArm);
  // 末端轨迹残影
  var trace = el('polyline', { points: '', fill: 'none', stroke: 'rgba(217,119,6,0.55)', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });

  // 右图板：关节曲线
  var cx0 = 470, cx1 = 842, cy0 = 30, cy1 = 274;
  el('rect', { x: cx0 - 14, y: 24, width: cx1 - cx0 + 28, height: 250, rx: 10, fill: 'rgba(5,150,105,0.04)', stroke: 'var(--rule)' });
  el('line', { x1: cx0, y1: 152, x2: cx1, y2: 152, stroke: 'var(--rule)', 'stroke-width': 1 });
  var t1 = el('text', { x: cx0 + 6, y: 44, 'font-size': 11.5, fill: '#2563eb', 'font-weight': 700 }); t1.textContent = 'q1（肩）';
  var t2 = el('text', { x: cx0 + 6, y: 168, 'font-size': 11.5, fill: '#059669', 'font-weight': 700 }); t2.textContent = 'q2（肘）';
  var t3 = el('text', { x: (cx0 + cx1) / 2, y: 290, 'text-anchor': 'middle', 'font-size': 11, fill: '#64748b' }); t3.textContent = '时间 →（插值段 + 停顿段）';
  var curve1 = el('polyline', { points: '', fill: 'none', stroke: '#2563eb', 'stroke-width': 2 });
  var curve2 = el('polyline', { points: '', fill: 'none', stroke: '#059669', 'stroke-width': 2 });

  var status = document.getElementById('scan-status');

  // 关节角归一化
  var qs = wp.map(function (p) { return ik(p[0], p[1]); });
  var q1v = qs.map(function (q) { return q[0]; });
  var q2v = qs.map(function (q) { return q[1]; });
  function band(v, v0, v1, yTop, yBot) {
    var r = (v - v0) / (v1 - v0 || 1);
    return yBot - r * (yBot - yTop);
  }
  var q1min = Math.min.apply(null, q1v) - 0.15, q1max = Math.max.apply(null, q1v) + 0.15;
  var q2min = Math.min.apply(null, q2v) - 0.15, q2max = Math.max.apply(null, q2v) + 0.15;

  // 时间轴：起点停顿 + 3 段插值(1.3s)各停顿(1.0s) + 回程(1.6s)
  var MOVE = 1.3, PAUSE = 1.0, BACK = 1.6;
  var TOTAL = PAUSE + (wp.length - 1) * (MOVE + PAUSE) + BACK;
  function segAt(t) {
    var t0 = 0;
    if (t < PAUSE) return { i: 0, u: 0, phase: 'pause', at: 0 };
    t0 = PAUSE;
    for (var i = 0; i < wp.length - 1; i++) {
      if (t < t0 + MOVE) return { i: i, u: (t - t0) / MOVE, phase: 'move' };
      t0 += MOVE;
      if (t < t0 + PAUSE) return { i: i + 1, u: 0, phase: 'pause', at: i + 1 };
      t0 += PAUSE;
    }
    return { i: wp.length - 1, u: Math.min(1, (t - t0) / BACK), phase: 'back' };
  }
  function quintic(u) { return u * u * u * (10 + u * (-15 + 6 * u)); }

  function poseAt(t) {
    var s = segAt(t);
    if (s.phase === 'pause') { var q = qs[s.at]; return [q[0], q[1], s]; }
    if (s.phase === 'back') {
      var a = qs[wp.length - 1], b = qs[0], u = quintic(s.u);
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, s];
    }
    var from = qs[s.i], to = qs[s.i + 1], uu = quintic(s.u);
    return [from[0] + (to[0] - from[0]) * uu, from[1] + (to[1] - from[1]) * uu, s];
  }

  function fk(q1, q2) {
    var ex = bx + L1 * Math.cos(q1) + L2 * Math.cos(q1 + q2);
    var ey = by + L1 * Math.sin(q1) + L2 * Math.sin(q1 + q2);
    var jx = bx + L1 * Math.cos(q1), jy = by + L1 * Math.sin(q1);
    return [jx, jy, ex, ey];
  }

  var pts1 = [], pts2 = [], tracePts = [];
  function render(t) {
    var r = poseAt(t);
    var f = fk(r[0], r[1]);
    l1.setAttribute('x2', f[0]); l1.setAttribute('y2', f[1]);
    l2.setAttribute('x1', f[0]); l2.setAttribute('y1', f[1]);
    l2.setAttribute('x2', f[2]); l2.setAttribute('y2', f[3]);
    jEl.setAttribute('cx', f[0]); jEl.setAttribute('cy', f[1]);
    ee.setAttribute('cx', f[2]); ee.setAttribute('cy', f[3]);
    tracePts.push(f[2].toFixed(1) + ',' + f[3].toFixed(1));
    if (tracePts.length > 260) tracePts.shift();
    trace.setAttribute('points', tracePts.join(' '));
    var x = cx0 + (t / TOTAL) * (cx1 - cx0);
    pts1.push(x.toFixed(1) + ',' + band(r[0], q1min, q1max, 48, 140).toFixed(1));
    pts2.push(x.toFixed(1) + ',' + band(r[1], q2min, q2max, 172, 264).toFixed(1));
    if (pts1.length > 700) { pts1.shift(); pts2.shift(); }
    curve1.setAttribute('points', pts1.join(' '));
    curve2.setAttribute('points', pts2.join(' '));
    if (status) {
      var msg;
      if (r[2].phase === 'pause') msg = '在位姿' + (r[2].at + 1) + ' 停顿 1s（速度 = 0）';
      else if (r[2].phase === 'back') msg = '回程：连续样条，不停顿';
      else msg = '五次多项式插值 → 位姿' + (r[2].i + 2) + ' / ' + wp.length;
      status.textContent = msg;
    }
  }

  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    if (t >= TOTAL) { t = 0; pts1 = []; pts2 = []; tracePts = []; }
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  // 重播按钮
  var btn = svg.ownerDocument.querySelector('[data-replay="ch1-scan"]');
  if (btn) btn.addEventListener('click', function () {
    t = 0; pts1 = []; pts2 = []; tracePts = []; last = null;
  });
})();
