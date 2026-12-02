// assets/refline.js — 第二章第二节(上)动图：
//   1) svg-decide  决策开辟凸空间（左绕紫 / 右绕蓝，规划在选定空间内搜轨迹）
//   2) svg-window  参考线生成（投影点定原点，后 30 前 150 截取，平滑成线）
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706')
  };
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, str, attrs) {
    var t = el('text', Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str; return t;
  }
  function pathD(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  }
  function arrow(parent, color, id) {
    var defs = parent.querySelector('defs') || el('defs', {}, parent);
    var mk = el('marker', { id: id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
    el('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: color }, mk);
  }

  /* ================= 动图 1：决策开辟凸空间 ================= */
  (function () {
    var svg = document.getElementById('svg-decide');
    if (!svg) return;
    arrow(svg, C.accent2, 'dcG');
    var RX0 = 40, RX1 = 480;
    function ry(x) { return 240 - 58 * Math.sin((x - RX0) / (RX1 - RX0) * Math.PI * 1.6 + 0.5); }
    function rd(x, off) { return ry(x) + off; }
    var roadPts = [], refPts = [];
    for (var i = 0; i <= 120; i++) {
      var x = RX0 + i / 120 * (RX1 - RX0);
      roadPts.push([x, ry(x)]);
      refPts.push([x, rd(x, 6)]);
    }
    el('path', { d: pathD(roadPts), fill: 'none', stroke: '#94a3b8', 'stroke-width': 46, opacity: 0.4 }, svg);
    el('path', { d: pathD(roadPts), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '9 9', opacity: 0.9 }, svg);
    el('path', { d: pathD(refPts), fill: 'none', stroke: C.warn, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, svg);
    txt(svg, RX1 - 8, rd(RX1 - 8, 6) + 22, '参考线（Frenet 坐标轴）', { 'text-anchor': 'end', fill: C.warn, 'font-size': '12px', 'class': 't-mut' });
    txt(svg, 450, 30, '参考线坐标系 (s, l)：障碍物挡在参考线上', { 'class': 't-label', 'text-anchor': 'middle' });

    // 车：阶段 0 从 x=105 开到 x=180
    function carPos(t01) { var x = 105 + t01 * 75; return [x, rd(x, 6)]; }
    var carG = el('g', {}, svg);
    var carRect = el('rect', { x: -17, y: -10, width: 34, height: 20, rx: 4, fill: C.accent }, carG);
    txt(carG, 0, 4, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '11px', 'font-weight': '700' });
    // 障碍物
    var OBX = 330;
    var ob = el('g', { opacity: 0 }, svg);
    el('rect', { x: OBX - 14, y: rd(OBX, 6) - 10, width: 28, height: 20, rx: 3, fill: C.warn }, ob);
    txt(ob, OBX, rd(OBX, 6) - 18, '障碍物', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px', 'font-weight': '700' });

    // 凸空间带（多边形：外边界正向 + 内边界反向）
    function band(x0, x1, o1, o2) {
      var up = [], dn = [], n = 40;
      for (var i = 0; i <= n; i++) { var xx = x0 + i / n * (x1 - x0); up.push([xx, rd(xx, o1)]); }
      for (var j = n; j >= 0; j--) { var xj = x0 + j / n * (x1 - x0); dn.push([xj, rd(xj, o2)]); }
      return up.concat(dn);
    }
    var zoneP = el('polygon', { points: band(165, 480, -14, -54).map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: 'rgba(124,58,237,0.22)', stroke: C.purple, 'stroke-width': 1.5, opacity: 0 }, svg);
    var zoneB = el('polygon', { points: band(165, 480, 54, 14).map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: 'rgba(37,99,235,0.20)', stroke: C.accent, 'stroke-width': 1.5, opacity: 0 }, svg);
    var labP = txt(svg, 300, rd(300, -36), '往左绕 ⇒ 紫色凸空间', { 'text-anchor': 'middle', fill: C.purple, 'font-size': '13px', 'font-weight': '700', opacity: 0 }, svg);
    var labB = txt(svg, 300, rd(300, 44), '往右绕 ⇒ 蓝色凸空间', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '13px', 'font-weight': '700', opacity: 0 });
    // 轨迹（蓝带中线 offset +34，画线动画）
    var trajPts = [];
    for (var i2 = 0; i2 <= 80; i2++) { var x2 = 180 + i2 / 80 * 300; trajPts.push([x2, rd(x2, 34)]); }
    var traj = el('path', { d: pathD(trajPts), fill: 'none', stroke: C.accent2, 'stroke-width': 3.5, opacity: 0 }, svg);
    var trajLen = 0;
    try { trajLen = traj.getTotalLength(); } catch (err) { trajLen = 330; }
    traj.setAttribute('stroke-dasharray', trajLen); traj.setAttribute('stroke-dashoffset', trajLen);
    // 控制模块 + 输出箭头
    var ctrl = el('g', { opacity: 0 }, svg);
    el('rect', { x: 640, y: 240, width: 130, height: 52, rx: 10, fill: 'rgba(37,99,235,0.08)', stroke: C.accent }, ctrl);
    txt(ctrl, 705, 262, '控制', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '14px', 'font-weight': '700' });
    txt(ctrl, 705, 281, '跟踪执行', { 'text-anchor': 'middle', fill: C.muted, 'font-size': '11px' });
    var outA = el('line', { x1: 480, y1: rd(470, 34), x2: 636, y2: 262, stroke: C.accent2, 'stroke-width': 3, 'marker-end': 'url(#dcG)', opacity: 0 }, svg);
    txt(svg, 560, 242, '最优轨迹', { 'class': 't-mut', fill: C.accent2, 'font-size': '12px', opacity: 0 });
    txt(svg, 560, 226, '第 4 步：在凸空间内搜索', { 'class': 't-mut', fill: C.muted, 'font-size': '11px', opacity: 0 });

    var status = document.getElementById('status-decide');
    var TL = [1800, 1500, 1500, 1500, 1700, 1500, 3200];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[7] + 900, start = null;
    function seto(e, o) { e.setAttribute('opacity', o); }
    function reset() {
      [ob, zoneP, zoneB, labP, labB, ctrl, outA].forEach(function (e) { seto(e, 0); });
      svg.querySelectorAll('[data-dc]').forEach(function (e) { seto(e, 0); });
      traj.setAttribute('opacity', 0); traj.setAttribute('stroke-dashoffset', trajLen);
    }
    svg.querySelectorAll('text').forEach(function (e) {
      var s = e.textContent;
      if (s === '最优轨迹') e.setAttribute('data-dc', 'o');
      else if (s === '第 4 步：在凸空间内搜索') e.setAttribute('data-dc', 'o2');
    });
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      if (t < TT[1]) {
        var t01 = Math.min(1, t / 900);
        var p = carPos(t01);
        carG.setAttribute('transform', 'translate(' + p[0] + ',' + p[1] + ')');
        reset(); seto(ob, t > 1200 ? 1 : 0);
        status.innerHTML = '<b>场景</b>：车沿参考线行驶，前方感知到障碍物——第 3 步「决策」登场';
      } else if (t < TT[2]) {
        seto(zoneP, 1); seto(labP, 1);
        status.innerHTML = '<b class="pp">若决策「往左绕」</b>：开辟紫色凸空间——最终轨迹只能在紫色空间里搜索';
      } else if (t < TT[3]) {
        seto(zoneB, 1); seto(labB, 1);
        status.innerHTML = '<b class="pp">若决策「往右绕」</b>：开辟蓝色凸空间——两个候选空间由障碍物的左右边界界定';
      } else if (t < TT[4]) {
        seto(zoneP, 0.12); seto(labP, 0.25);
        status.innerHTML = '<b class="q">评价标准（第 3 步·决策）</b>：比较代价，选定一个最优凸空间——本讲按下不表，第二、四节展开';
      } else if (t < TT[5]) {
        var pr = (t - TT[4]) / TL[4];
        traj.setAttribute('opacity', 1);
        traj.setAttribute('stroke-dashoffset', trajLen * (1 - Math.min(1, pr * 1.4)));
        seto(zoneB, 1); seto(labB, 1); seto(labP, 0);
        status.innerHTML = '<b class="ok">第 4 步·规划</b>：在选定的蓝色凸空间内搜索出一条平滑、无碰撞的最优轨迹';
      } else if (t < TT[6]) {
        seto(traj, 1); seto(ctrl, 1); seto(outA, 1); seto(zoneB, 1); seto(labB, 1);
        svg.querySelector('[data-dc="o"]').setAttribute('opacity', 1);
        svg.querySelector('[data-dc="o2"]').setAttribute('opacity', 1);
        status.innerHTML = '<b class="ok">第 5 步·后处理</b>：轨迹上选一个点，转回 Cartesian 坐标，交给控制跟踪';
      } else {
        status.innerHTML = '<b class="ok">分工</b>：决策 = 在哪片空间里搜（开辟凸空间），规划 = 怎么搜出最优轨迹——两者合起来才是完整的规划模块';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="decide"]').addEventListener('click', function () { start = null; });
  })();

  /* ================= 动图 2：参考线生成（截取 + 平滑） ================= */
  (function () {
    var svg = document.getElementById('svg-window');
    if (!svg) return;
    arrow(svg, C.warn, 'wnW');
    // 不平滑导航路径：基线 + 确定性噪声，离散路点
    var PX0 = 60, PX1 = 850;
    function baseY(x) { return 210 + 52 * Math.sin((x - PX0) / 340 * Math.PI) - 30 * Math.sin((x - PX0) / 790 * Math.PI * 2.2); }
    function noise(i) { return 3.2 * Math.sin(i * 2.7) + 2.1 * Math.sin(i * 1.31 + 1.7); }
    var pts = [], iTot = 84;
    for (var i = 0; i <= iTot; i++) {
      var x = PX0 + i / iTot * (PX1 - PX0);
      pts.push([x, baseY(x) + noise(i)]);
    }
    // 弧长表
    var sArr = [0];
    for (var k = 1; k < pts.length; k++) {
      sArr.push(sArr[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    }
    var TOTAL = sArr[sArr.length - 1];
    function posAt(s) { // 弧长 s → 位置与切向角
      s = Math.max(0, Math.min(TOTAL, s));
      var j = 1; while (j < sArr.length - 1 && sArr[j] < s) j++;
      var u = (s - sArr[j - 1]) / (sArr[j] - sArr[j - 1]);
      var p0 = pts[j - 1], p1 = pts[j];
      return [p0[0] + u * (p1[0] - p0[0]), p0[1] + u * (p1[1] - p0[1])];
    }
    function subPath(s0, s1) { // 弧长区间 → 折线（含端点插值）
      var out = [posAt(s0)];
      var j = 1; while (j < sArr.length && sArr[j] < s0) j++;
      while (j < sArr.length && sArr[j] <= s1) { out.push(pts[j]); j++; }
      out.push(posAt(s1));
      return out;
    }
    function smoothPts(seg) { // 迭代平滑（模拟 QP 平滑结果）：内部点加权平均，首尾固定
      var q = seg.map(function (p) { return [p[0], p[1]]; });
      for (var r = 0; r < 5; r++) {
        for (var m = 1; m < q.length - 1; m++) {
          q[m] = [0.25 * q[m - 1][0] + 0.5 * q[m][0] + 0.25 * q[m + 1][0],
                  0.25 * q[m - 1][1] + 0.5 * q[m][1] + 0.25 * q[m + 1][1]];
        }
      }
      return q;
    }
    function catmull(q) { // 平滑点列 → Catmull-Rom path
      var d = 'M ' + q[0][0].toFixed(1) + ' ' + q[0][1].toFixed(1);
      for (var m = 0; m < q.length - 1; m++) {
        var p0 = q[Math.max(0, m - 1)], p1 = q[m], p2 = q[m + 1], p3 = q[Math.min(q.length - 1, m + 2)];
        var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += ' C ' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      return d;
    }
    // 静态：导航路径（灰）+ 路点
    el('path', { d: pathD(pts), fill: 'none', stroke: '#94a3b8', 'stroke-width': 2, opacity: 0.65 }, svg);
    var dotAll = el('g', {}, svg);
    pts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 3, fill: '#64748b' }, dotAll); });
    txt(svg, 450, 26, '全局导航路径（离散不平滑路点）', { 'class': 't-label', 'text-anchor': 'middle' });
    txt(svg, PX1 + 4, baseY(PX1) + 42, '导航路径', { 'text-anchor': 'end', fill: '#64748b', 'font-size': '12px', 'class': 't-mut' });

    // 三个规划周期：s 起点 170 / 390 / 610，窗口 [s-50, s+250]
    var CYC = [170, 390, 610];
    var WIN_BACK = 50, WIN_FRONT = 250;
    var groups = CYC.map(function (sCar) {
      var g = el('g', { opacity: 0 }, svg);
      // 窗口着色：后段（紫红）+ 前段（橙）
      el('path', { d: pathD(subPath(sCar - WIN_BACK, sCar)), fill: 'none', stroke: '#c026d3', 'stroke-width': 7, opacity: 0.45 }, g);
      el('path', { d: pathD(subPath(sCar, sCar + WIN_FRONT)), fill: 'none', stroke: C.amber, 'stroke-width': 7, opacity: 0.4 }, g);
      // 投影点（车所在处）
      var pc = posAt(sCar);
      el('line', { x1: pc[0], y1: pc[1] - 22, x2: pc[0], y2: pc[1] + 2, stroke: C.warn, 'stroke-width': 2.5, 'marker-end': 'url(#wnW)' }, g);
      el('circle', { cx: pc[0], cy: pc[1], r: 5.5, fill: C.warn, stroke: '#fff', 'stroke-width': 2 }, g);
      txt(g, pc[0], pc[1] - 28, '投影点（原点）', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '11px', 'font-weight': '700' });
      txt(g, pc[0] - 12, pc[1] + 26, '后 30 m', { 'text-anchor': 'end', fill: '#c026d3', 'font-size': '11px', 'font-weight': '700' });
      txt(g, pc[0] + (WIN_FRONT - 60), pc[1] + 26, '前 150 m', { 'text-anchor': 'middle', fill: C.amber, 'font-size': '11px', 'font-weight': '700' });
      // 窗口内点高亮
      var seg = subPath(sCar - WIN_BACK, sCar + WIN_FRONT);
      var hl = el('g', { opacity: 0 }, g);
      seg.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 4.2, fill: C.ink }, hl); });
      // 平滑结果：黑点 + 绿色参考线
      var sm = smoothPts(seg);
      var smDots = el('g', { opacity: 0 }, g);
      sm.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 2.6, fill: C.ink }, smDots); });
      var refLine = el('path', { d: catmull(sm), fill: 'none', stroke: C.accent2, 'stroke-width': 3.5, opacity: 0 }, g);
      txt(g, 140, 330, '参考线（平滑后）', { fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
      var refLab = g.lastChild;
      return { g: g, hl: hl, smDots: smDots, refLine: refLine, refLab: refLab, sCar: sCar };
    });
    // 旧参考线残留（周期 1、2 完成后保留下来的浅色线）
    var olds = [];
    for (var c = 0; c < CYC.length - 1; c++) {
      var seg2 = subPath(CYC[c] - WIN_BACK, CYC[c] + WIN_FRONT);
      olds.push(el('path', { d: catmull(smoothPts(seg2)), fill: 'none', stroke: C.accent2, 'stroke-width': 2, 'stroke-dasharray': '4 5', opacity: 0 }, svg));
    }
    // 车
    var carG = el('g', {}, svg);
    el('rect', { x: -16, y: -9, width: 32, height: 18, rx: 4, fill: C.accent }, carG);
    txt(carG, 0, 4, '车', { 'text-anchor': 'middle', fill: '#fff', 'font-size': '10px', 'font-weight': '700' });

    var status = document.getElementById('status-window');
    var PH = [700, 700, 800, 600, 900, 600]; // 移动 / 投影 / 窗口 / 高亮 / 平滑 / hold
    var CYCT = PH.reduce(function (a, b) { return a + b; }, 0);
    var LOOP = CYCT * CYC.length + 1200, start = null;
    function seto(e, o) { e.setAttribute('opacity', o); }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var ci = Math.min(CYC.length - 1, Math.floor(t / CYCT));
      var tc = t - ci * CYCT;
      var sPrev = ci === 0 ? 90 : CYC[ci - 1];
      var sCar, ph;
      if (tc < PH[0]) { // 车移动
        var u = tc / PH[0];
        sCar = sPrev + (CYC[ci] - sPrev) * u; ph = 0;
      } else { sCar = CYC[ci]; ph = 1; }
      var pc = posAt(sCar);
      carG.setAttribute('transform', 'translate(' + pc[0] + ',' + pc[1] + ')');
      var g = groups[ci];
      seto(g.g, 0);
      olds.forEach(function (o, k) {
        var oo = 0;
        if (ci > 0 && k < ci) oo = (k === ci - 1 && tc >= PH[4]) ? 0.9 : 0.45;
        seto(o, oo);
      });
      if (ph === 0) {
        status.innerHTML = '<b>第 ' + (ci + 1) + ' 个规划周期</b>：车沿导航路径前进——每个周期参考线都要重新生成';
      } else if (tc < PH[0] + PH[1]) {
        status.innerHTML = '<b class="bad">第 1 步</b>：找到车在导航路径上的匹配点与投影点——以投影点为参考线截取的原点';
        seto(g.g, 1);
      } else if (tc < PH[0] + PH[1] + PH[2]) {
        status.innerHTML = '<b class="pp">第 2 步</b>：以投影点为原点，按弧长向后取 30 m（紫红）、向前取 150 m（橙）——窗口沿曲线走，不是直线距离';
        seto(g.g, 1);
      } else if (tc < PH[0] + PH[1] + PH[2] + PH[3]) {
        seto(g.g, 1); seto(g.hl, 1);
        status.innerHTML = '<b class="pp">第 3 步</b>：把窗口范围内的路径点全部取出来——这些就是本周期待平滑的输入点';
      } else if (tc < PH[0] + PH[1] + PH[2] + PH[3] + PH[4]) {
        var u2 = (tc - PH[0] - PH[1] - PH[2] - PH[3]) / PH[4];
        seto(g.g, 1); seto(g.hl, 1); seto(g.smDots, Math.min(1, u2 * 1.3)); seto(g.refLine, Math.max(0, u2 * 1.5 - 0.3)); seto(g.refLab, 1);
        status.innerHTML = '<b class="ok">第 4 步</b>：三个代价（平滑·相似·紧凑）+ QP 求解——灰色不平滑点被拉成平滑的参考线（绿色）';
      } else {
        seto(g.g, 1); seto(g.hl, 0.35); seto(g.smDots, 1); seto(g.refLine, 1); seto(g.refLab, 1);
        status.innerHTML = '<b class="ok">本周期参考线生成完毕</b>：障碍物投影、决策、规划都以这条短线为坐标轴——下一周期窗口随车前移，重叠部分直接复用（轨迹拼接）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="window"]').addEventListener('click', function () { start = null; });
  })();
})();
