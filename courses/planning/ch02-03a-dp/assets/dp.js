// assets/dp.js — 第二章第三节(上)动图：
//   1) svg-start  规划起点对比（定位起点→轨迹割裂 vs 上周期轨迹起点→连续拼接）
//   2) svg-dp     动态规划逐层递推（cost 表逐层填出，末层选最小并回溯粗解）
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706')
  };
  var MONO = "'JetBrains Mono', monospace";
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
  function seto(e, o) { e.setAttribute('opacity', o); }

  /* ================= 动图 1：规划起点对比 ================= */
  (function () {
    var svg = document.getElementById('svg-start');
    if (!svg) return;
    var LX = 30, RX = 470, W = 400, BASE = 320;
    // 左右面板
    [[LX, '左 · 用定位点作起点（✗）', C.warn], [RX, '右 · 用上周期轨迹点作起点（✓）', C.accent2]].forEach(function (cfg) {
      var g = el('g', {}, svg);
      el('rect', { x: cfg[0], y: 30, width: W, height: 330, rx: 12, fill: 'rgba(255,255,255,0.5)', stroke: C.rule }, g);
      txt(g, cfg[0] + W / 2, 54, cfg[1], { 'text-anchor': 'middle', fill: cfg[2], 'font-size': '13px', 'font-weight': '700' });
      el('line', { x1: cfg[0] + 20, y1: BASE, x2: cfg[0] + W - 20, y2: BASE, stroke: C.ink, 'stroke-width': 2 }, g);
      txt(g, cfg[0] + W - 24, BASE + 22, 'reference line', { 'text-anchor': 'end', fill: C.muted, 'font-size': '11px' });
    });
    function curve(x0, y0, y1, y2) { // 一段轨迹（贝塞尔近似）
      return 'M ' + x0 + ' ' + y0 + ' C ' + (x0 + 45) + ' ' + y0 + ', ' + (x0 + 75) + ' ' + y1 + ', ' + (x0 + 120) + ' ' + y1 +
             ' S ' + (x0 + 105) + ' ' + y2 + ', ' + (x0 + 125) + ' ' + y2;
    }
    // 左面板：三段轨迹，起点 = 实际位置（跳动）
    var L0 = LX + 40;
    var leftSegs = [
      el('path', { d: curve(L0, 300, 262, 250), fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }, svg),
      el('path', { d: curve(L0 + 118, 268, 240, 232), fill: 'none', stroke: C.warn, 'stroke-width': 3, opacity: 0 }, svg),
      el('path', { d: curve(L0 + 236, 250, 218, 226), fill: 'none', stroke: C.amber, 'stroke-width': 3, opacity: 0 }, svg)
    ];
    var leftGaps = el('g', { opacity: 0 }, svg);
    [[L0 + 118, 268], [L0 + 236, 250]].forEach(function (p) {
      el('circle', { cx: p[0], cy: p[1], r: 5, fill: 'none', stroke: C.warn, 'stroke-width': 1.5, 'stroke-dasharray': '2 2' }, leftGaps);
    });
    txt(svg, LX + W / 2, BASE + 46, '段与段之间错位 → 轨迹割裂', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var leftCap = svg.lastChild;
    // 右面板：三段首尾相连
    var R0 = RX + 40;
    var rightSegs = [
      el('path', { d: curve(R0, 300, 262, 250), fill: 'none', stroke: C.accent, 'stroke-width': 3, opacity: 0 }, svg),
      el('path', { d: curve(R0 + 120, 250, 238, 232), fill: 'none', stroke: '#e0459b', 'stroke-width': 3, opacity: 0 }, svg),
      el('path', { d: curve(R0 + 240, 232, 220, 228), fill: 'none', stroke: C.amber, 'stroke-width': 3, opacity: 0 }, svg)
    ];
    txt(svg, RX + W / 2, BASE + 46, '新轨迹从旧轨迹末端长出来 → 连续', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 0 });
    var rightCap = svg.lastChild;
    // 绿点（预期位置）= 第一段轨迹末端；红点（实际位置）略偏上
    var GREEN = [LX + 165, 250];
    var RED = [LX + 182, 236];
    var greenDot = el('circle', { cx: GREEN[0], cy: GREEN[1], r: 6, fill: C.accent2, opacity: 0 }, svg);
    var greenLab = txt(svg, GREEN[0] + 6, GREEN[1] - 34, '100ms 后应在的位置（绿）', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    var redDot = el('circle', { cx: RED[0], cy: RED[1], r: 6, fill: C.warn, opacity: 0 }, svg);
    var redLab = txt(svg, RED[0] - 4, RED[1] + 62, '车实际位置（控制不完美）', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '11px', 'font-weight': '700', opacity: 0 });
    // 右面板起点绿点链
    var rightStartDots = el('g', { opacity: 0 }, svg);
    [[R0 + 120, 250], [R0 + 240, 232]].forEach(function (p) {
      el('circle', { cx: p[0], cy: p[1], r: 5.5, fill: C.accent2, stroke: '#fff', 'stroke-width': 1.5 }, rightStartDots);
    });
    txt(svg, R0 + 180, 214, '每段的起点 = 上一段的设计末端', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '11px', opacity: 0 });
    var rightStartLab = svg.lastChild;

    var status = document.getElementById('status-start');
    var TL = [2200, 2600, 2600, 2800];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[4] + 900, start = null;
    function reset() {
      leftSegs.concat(rightSegs).forEach(function (e) { seto(e, 0); });
      [leftGaps, leftCap, rightCap, greenDot, greenLab, redDot, redLab, rightStartDots, rightStartLab].forEach(function (e) { seto(e, 0); });
    }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      reset();
      if (t < TT[1]) {
        seto(leftSegs[0], 0.9); seto(greenDot, 1); seto(greenLab, 1); seto(redDot, 1); seto(redLab, 1);
        status.innerHTML = '<b>场景</b>：上周期的轨迹（蓝）指出 100 ms 后车应该到绿点——但控制不可能完美跟上，车实际到了红点。本周期的规划起点选谁？';
      } else if (t < TT[2]) {
        var u = (t - TT[1]) / TL[1];
        seto(leftSegs[0], 0.9); seto(greenDot, 0.5); seto(redDot, 1);
        seto(leftSegs[1], u > 0.3 ? 0.9 : 0); seto(leftSegs[2], u > 0.6 ? 0.9 : 0);
        seto(leftGaps, u > 0.4 ? 1 : 0); seto(leftCap, u > 0.6 ? 1 : 0);
        status.innerHTML = '<b class="bad">左 · 错误做法</b>：每段轨迹都从"实际位置"（红点）出发——段与段之间错位、无法衔接，控制看到的是一条割裂的曲线';
      } else if (t < TT[3]) {
        var u2 = (t - TT[2]) / TL[2];
        seto(rightSegs[0], 0.9);
        seto(rightSegs[1], u2 > 0.3 ? 0.9 : 0); seto(rightSegs[2], u2 > 0.6 ? 0.9 : 0);
        seto(rightStartDots, u2 > 0.3 ? 1 : 0); seto(rightStartLab, u2 > 0.4 ? 1 : 0); seto(rightCap, u2 > 0.6 ? 1 : 0);
        status.innerHTML = '<b class="ok">右 · 正确做法</b>：以"上周期轨迹的设计末端"为起点——每段新轨迹从旧轨迹末端自然长出来，控制看到一条连续曲线';
      } else {
        seto(leftSegs[0], 0.5); seto(leftSegs[1], 0.5); seto(leftSegs[2], 0.5); seto(leftCap, 0.6);
        seto(rightSegs[0], 1); seto(rightSegs[1], 1); seto(rightSegs[2], 1); seto(rightCap, 1);
        seto(greenDot, 1); seto(redDot, 1);
        status.innerHTML = '<b class="ok">对比</b>：同样的控制误差，起点选在轨迹上 = 连续拼接，选在定位上 = 每帧跳变。误差太大（控制失联）才退回定位起点 (0, l₀)';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="start"]').addEventListener('click', function () { start = null; });
  })();

  /* ================= 动图 2：动态规划逐层递推 ================= */
  (function () {
    var svg = document.getElementById('svg-dp');
    if (!svg) return;
    // 层状图: P0 + 5 层 × 3 点
    var X0 = 70, DX = 155, YS = [120, 215, 310];
    var nodes = []; // nodes[j][i] = [x,y]
    nodes.push([[X0, 215]]);
    for (var j = 1; j <= 5; j++) {
      var col = [];
      for (var i = 0; i < 3; i++) col.push([X0 + j * DX, YS[i]]);
      nodes.push(col);
    }
    var OBS = { 2: 1, 3: 1 }; // 第2、3层的中间点=障碍物区域（穿过代价极高）
    // 边权: 距离 + 障碍惩罚
    function edgeW(p, q) {
      var d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      var pen = (OBS[j_key(q)] ? 60 : 0);
      return d + pen;
    }
    function j_key(p) { // 通过 y 反查层内 index 是否障碍
      for (var j = 1; j <= 5; j++) for (var i = 0; i < 3; i++)
        if (nodes[j][i] === p || (nodes[j][i][0] === p[0] && nodes[j][i][1] === p[1])) return (OBS[j] && i === 1) ? 1 : 0;
      return 0;
    }
    // DP
    var cost = [nodes[0].map(function () { return 0; })];
    var par = [[-1]];
    for (var j2 = 1; j2 <= 5; j2++) {
      var c1 = [], p1 = [];
      var nPrev = (j2 === 1 ? 1 : 3); // 第 1 层的前驱只有 P₀ 一个点
      for (var k = 0; k < 3; k++) {
        var best = Infinity, bi = -1;
        for (var i2 = 0; i2 < nPrev; i2++) {
          var w = cost[j2 - 1][i2] + edgeW(nodes[j2 - 1][i2], nodes[j2][k]);
          if (w < best) { best = w; bi = i2; }
        }
        c1.push(best); p1.push(bi);
      }
      cost.push(c1); par.push(p1);
    }
    var lastCosts = cost[5];
    var finK = lastCosts.indexOf(Math.min.apply(null, lastCosts));
    // 回溯
    var route = [[5, finK]];
    for (var j3 = 5; j3 >= 1; j3--) route.push([j3 - 1, par[j3][route[route.length - 1][1]]]);
    route.reverse();
    var routeSet = {};
    route.forEach(function (r) { routeSet[r[0] + ',' + r[1]] = 1; });

    // 绘制
    txt(svg, 450, 26, 'SL 图离散化：每层横向 3 个点（P₀ → 第 5 层）', { 'text-anchor': 'middle', 'class': 't-label' });
    // 障碍区域带
    var obsZone = el('rect', { x: X0 + 2 * DX - 55, y: YS[1] - 32, width: 2 * DX + 20, height: 64, rx: 14, fill: 'rgba(220,38,38,0.10)', opacity: 0 }, svg);
    txt(svg, X0 + 3 * DX - 45, YS[1] - 44, '障碍物区域（穿过代价极高）', { 'text-anchor': 'middle', fill: C.warn, 'font-size': '12px', opacity: 0 });
    var obsLab = svg.lastChild;
    // 节点
    var nodeG = [], costT = [];
    for (var j4 = 0; j4 <= 5; j4++) {
      nodeG.push([]);
      for (var i4 = 0; i4 < (j4 === 0 ? 1 : 3); i4++) {
        var p = nodes[j4][i4];
        var isObs = j4 >= 1 && OBS[j4] && i4 === 1;
        var g = el('g', { opacity: 0 }, svg);
        el('circle', { cx: p[0], cy: p[1], r: isObs ? 9 : 7, fill: isObs ? C.warn : (j4 === 0 ? C.accent : '#64748b'), stroke: '#fff', 'stroke-width': 1.5 }, g);
        if (j4 === 0) txt(g, p[0], p[1] + 26, 'P₀', { 'text-anchor': 'middle', fill: C.accent, 'font-size': '12px', 'font-weight': '700' });
        nodeG[j4].push(g);
        costT.push(null);
      }
    }
    function nodeTag(j, i) {
      var t = el('text', { x: nodes[j][i][0], y: nodes[j][i][1] - 18, 'text-anchor': 'middle', fill: C.ink, 'font-size': '11px', 'font-weight': '700', 'font-family': MONO, opacity: 0 }, svg);
      t.textContent = cost[j][i].toFixed(0);
      return t;
    }
    function link(j, i, k, color, w, op) {
      var p = nodes[j][i], q = nodes[j + 1][k];
      return el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: color, 'stroke-width': w, opacity: op }, svg);
    }
    // 粗解路径
    var routeG = el('g', { opacity: 0 }, svg);
    for (var r = 0; r < route.length - 1; r++) {
      var a = route[r], b = route[r + 1];
      el('line', { x1: nodes[a[0]][a[1]][0], y1: nodes[a[0]][a[1]][1], x2: nodes[b[0]][b[1]][0], y2: nodes[b[0]][b[1]][1], stroke: C.accent2, 'stroke-width': 4 }, routeG);
    }
    route.forEach(function (rr, idx) {
      if (idx === 0) return;
      el('circle', { cx: nodes[rr[0]][rr[1]][0], cy: nodes[rr[0]][rr[1]][1], r: 9, fill: 'none', stroke: C.accent2, 'stroke-width': 2.5 }, routeG);
    });
    txt(svg, X0 + 3.5 * DX, YS[0] - 62, '粗解（DP 输出）→ 开辟凸空间，交给 QP', { 'text-anchor': 'middle', fill: C.accent2, 'font-size': '13px', 'font-weight': '700', opacity: 0 });
    var routeLab = svg.lastChild;

    var status = document.getElementById('status-dp');
    var TL = [2000, 1700, 2400, 2400, 2200, 2000, 2600];
    var TT = [0]; TL.forEach(function (d) { TT.push(TT[TT.length - 1] + d); });
    var LOOP = TT[7] + 900, start = null;
    var shown = { layer: 0, tags: [] };
    function reset() {
      seto(obsZone, 0); seto(obsLab, 0);
      for (var j = 0; j <= 5; j++) for (var i = 0; i < (j === 0 ? 1 : 3); i++) seto(nodeG[j][i], 0);
      shown.tags.forEach(function (t) { if (t.parentNode) t.parentNode.removeChild(t); });
      shown.tags = []; shown.layer = 0;
      svg.querySelectorAll('[data-dpl]').forEach(function (e) { e.remove(); });
      seto(routeG, 0); seto(routeLab, 0);
    }
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      if (t < TT[1]) {
        reset();
        seto(obsZone, 1); seto(obsLab, 1);
        for (var j = 0; j <= 5; j++) for (var i = 0; i < (j === 0 ? 1 : 3); i++) seto(nodeG[j][i], 1);
        status.innerHTML = '<b>第 1 步·空间离散化</b>：SL 图每隔一段距离（如 10 m）为一层，横向均匀撒点——障碍物区域附近的连接代价极高';
      } else if (t < TT[2]) {
        if (shown.layer < 1) {
          shown.layer = 1;
          var l1 = [];
          for (var i = 0; i < 3; i++) { l1.push(link(0, 0, i, '#9aa7b8', 1.5, 0.7)); var tg = nodeTag(1, i); shown.tags.push(tg); seto(nodeG[1][i], 1); }
          l1.forEach(function (e) { e.setAttribute('data-dpl', '1'); });
          shown.tags.forEach(function (t) { seto(t, 1); });
        }
        status.innerHTML = '<b class="pp">第 1 层</b>：cost(P₀, P₁ᵢ) = 两点连线代价——简单问题直接算，无需优化';
      } else if (t < TT[3]) {
        if (shown.layer < 2) {
          shown.layer = 2;
          var cand = [];
          for (var k = 0; k < 3; k++) for (var i2 = 0; i2 < 3; i2++) {
            var ln = link(1, i2, k, '#9aa7b8', 1.2, 0.35); ln.setAttribute('data-dpl', '2'); cand.push(ln);
          }
          for (var k2 = 0; k2 < 3; k2++) {
            var pi = par[2][k2];
            var win = link(1, pi, k2, C.accent2, 2.8, 1); win.setAttribute('data-dpl', '2');
            var tg = nodeTag(2, k2); shown.tags.push(tg); seto(tg, 1); seto(nodeG[2][k2], 1);
          }
        }
        status.innerHTML = '<b class="pp">第 2 层</b>：cost = min( 上层 cost + 边权 )——每个点只保留最便宜的一条来路（绿色）';
      } else if (t < TT[4]) {
        if (shown.layer < 3) {
          shown.layer = 3;
          for (var k3 = 0; k3 < 3; k3++) {
            var pi3 = par[3][k3];
            var win3 = link(2, pi3, k3, C.accent2, 2.8, 1); win3.setAttribute('data-dpl', '3');
            var tg3 = nodeTag(3, k3); shown.tags.push(tg3); seto(tg3, 1); seto(nodeG[3][k3], 1);
          }
        }
        status.innerHTML = '<b class="pp">第 3 层</b>：复用第 2 层已算好的最小代价——子问题只算一次，不重复枚举';
      } else if (t < TT[5]) {
        if (shown.layer < 5) {
          shown.layer = 5;
          for (var j5 = 4; j5 <= 5; j5++) {
            for (var k4 = 0; k4 < 3; k4++) {
              var pi4 = par[j5][k4];
              var win4 = link(j5 - 1, pi4, k4, C.accent2, 2.8, 1); win4.setAttribute('data-dpl', '4');
              var tg4 = nodeTag(j5, k4); shown.tags.push(tg4); seto(tg4, 1); seto(nodeG[j5][k4], 1);
            }
          }
        }
        status.innerHTML = '<b class="pp">第 4、5 层</b>：同一递推公式推到底——n 层问题分解为 n−1 层、n−2 层……直到第 1 层';
      } else if (t < TT[6]) {
        if (shown.layer < 6) {
          shown.layer = 6;
          seto(routeG, 1); seto(routeLab, 1);
          var fin = txt(svg, X0 + 5 * DX + 6, YS[finK] - 18, '选最小 ✓', { fill: C.accent2, 'font-size': '12px', 'font-weight': '700', opacity: 1, 'font-family': MONO });
          fin.setAttribute('data-dpl', '6'); shown.tags.push(fin);
        }
        status.innerHTML = '<b class="ok">末层选最小</b>：cost(P₀,P₁₅)、cost(P₀,P₂₅)、cost(P₀,P₃₅) 里选最小的，回溯出绿色粗解';
      } else {
        seto(routeG, 1); seto(routeLab, 1);
        status.innerHTML = '<b class="ok">动态规划完成</b>：粗解的唯一使命是开辟凸空间——下一步在凸空间内做二次规划得到最终轨迹（下一节）';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="dp"]').addEventListener('click', function () { start = null; });
  })();
})();
