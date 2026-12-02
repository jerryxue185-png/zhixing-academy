// assets/vl02.js — 第二章动图：R2R 视角图导航 + 数据集演进时间线
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var css = getComputedStyle(document.documentElement);
  function v(name, fb) { var s = css.getPropertyValue(name).trim(); return s || fb; }
  var C = {
    ink: v('--ink', '#17233b'), muted: v('--muted', '#5b6b82'), rule: v('--rule', '#dce4ef'),
    accent: v('--accent', '#2563eb'), accent2: v('--accent2', '#059669'),
    purple: v('--purple', '#7c3aed'), warn: v('--warn', '#dc2626'), amber: v('--amber', '#d97706'),
    bg2: v('--bg2', '#ffffff')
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

  /* ========== 动图 1：R2R 视角图导航 ========== */
  (function () {
    var svg = document.getElementById('svg-r2r');
    if (!svg) return;

    // 左：指令面板
    var ip = el('g', {}, svg);
    el('rect', { x: 26, y: 24, width: 250, height: 96, rx: 12, fill: C.bg2, stroke: C.accent, 'stroke-width': 1.5 }, ip);
    txt(ip, 44, 48, '指令：', { 'class': 't-label', 'font-size': '12.5px' });
    txt(ip, 44, 70, '“Head upstairs and', { 'class': 't-mut', 'font-size': '12px' });
    txt(ip, 44, 88, 'walk past the piano…”', { 'class': 't-mut', 'font-size': '12px' });
    txt(ip, 150, 110, 'R2R：路径 × 3 条人工指令', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });

    // 右：导航图
    var mapX = 330, mapY = 22;
    el('rect', { x: mapX, y: mapY, width: 540, height: 250, rx: 12, fill: 'rgba(37,99,235,0.03)', stroke: C.rule, 'stroke-dasharray': '4 4' }, svg);
    txt(svg, mapX + 16, mapY + 22, '导航图（navigation graph）· 蓝点 = 可导航点', { 'class': 't-mut' });
    // 房间框
    el('rect', { x: mapX + 30, y: mapY + 40, width: 190, height: 130, rx: 8, fill: 'none', stroke: C.rule, 'stroke-width': 2 }, svg);
    txt(svg, mapX + 125, mapY + 66, '卧室', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
    el('rect', { x: mapX + 300, y: mapY + 30, width: 100, height: 210, rx: 8, fill: 'none', stroke: C.rule, 'stroke-width': 2 }, svg);
    txt(svg, mapX + 350, mapY + 52, '走廊·楼梯', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
    el('rect', { x: mapX + 430, y: mapY + 110, width: 90, height: 120, rx: 8, fill: 'none', stroke: C.rule, 'stroke-width': 2 }, svg);
    txt(svg, mapX + 475, mapY + 132, '书房·钢琴', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });

    var nodes = [
      { x: mapX + 80,  y: mapY + 150 },           // 0 起点S
      { x: mapX + 150, y: mapY + 110 },           // 1
      { x: mapX + 200, y: mapY + 70 },            // 2 岔路（错误选项）
      { x: mapX + 350, y: mapY + 90 },            // 3 走廊口
      { x: mapX + 355, y: mapY + 150 },           // 4 走廊下段
      { x: mapX + 470, y: mapY + 170 }            // 5 目标（钢琴旁）
    ];
    // 边
    var edges = [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [4, 5]];
    edges.forEach(function (e) {
      el('line', { x1: nodes[e[0]].x, y1: nodes[e[0]].y, x2: nodes[e[1]].x, y2: nodes[e[1]].y, stroke: C.accent, 'stroke-width': 2, opacity: 0.35 }, svg);
    });
    // 节点
    nodes.forEach(function (p, i) {
      var c = el('circle', { cx: p.x, cy: p.y, r: 8, fill: C.bg2, stroke: C.accent, 'stroke-width': 2, opacity: 0.8 }, svg);
      txt(svg, p.x, p.y - 12, String(i), { 'class': 't-mono', 'text-anchor': 'middle', fill: C.muted, 'font-size': '10px' });
    });
    txt(svg, nodes[0].x - 14, nodes[0].y + 4, 'S', { 'class': 't-mono', 'text-anchor': 'end', fill: C.accent });
    el('rect', { x: nodes[5].x + 12, y: nodes[5].y - 18, width: 28, height: 16, rx: 3, fill: C.accent2, opacity: 0.85 }, svg);
    txt(svg, nodes[5].x + 26, nodes[5].y - 22, '目标', { 'class': 't-mut', fill: C.accent2, 'text-anchor': 'middle', 'font-size': '10.5px' });

    // 视野扇形候选（当前节点处的三个方向箭头）
    var cand = el('g', { opacity: 0 }, svg);
    txt(cand, 0, -26, '', {});
    var c1 = el('path', { d: 'M 0 0 L -30 -12 L -22 4 Z', fill: C.muted, opacity: 0.45 }, cand);
    var c2 = el('path', { d: 'M 0 0 L 4 -30 L 18 -18 Z', fill: C.purple, opacity: 0.45 }, cand);
    var c3 = el('path', { d: 'M 0 0 L 30 -10 L 24 6 Z', fill: C.amber, opacity: 0.45 }, cand);
    txt(svg, 620, 296, '当前视角的候选动作 = 相邻可导航点', { 'class': 't-mut', 'font-size': '11px' });

    // 智能体
    var agent = el('g', {}, svg);
    el('circle', { cx: 0, cy: 0, r: 8, fill: C.ink }, agent);
    var trail = el('path', { d: '', fill: 'none', stroke: C.accent2, 'stroke-width': 3 }, svg);

    var status = document.getElementById('status-r2r');
    // 步骤序列: {at, goto, cand:[错误1,错误2], why}
    var STEPS = [
      { at: 0, goto: 1, wrong: [],  why: '<b class="ok">起点 S（节点 0）</b>：接收指令 "Head upstairs…"，环顾 360° 全景' },
      { at: 1, goto: 3, wrong: [2], why: '<b class="pp">选择</b>：可见邻居 2（房间角落）与 3（楼梯口）——指令说 upstairs，"上楼"语义对齐节点 3 方向，<b>选 3</b>' },
      { at: 3, goto: 5, wrong: [4], why: '<b class="pp">选择</b>：邻居 4（走廊下段）与 5（书房钢琴）——"walk past the piano" 与书房的视觉观测对齐，<b>选 5</b>' }
    ];
    var P = [1700, 2300, 2300, 1600], T = P[0] + P[1] + P[2] + P[3], HOLD = 2600;
    var start = null;
    function frame(now) {
      if (start === null) start = now;
      var total = (now - start) % (T * 3 + HOLD);
      var step = Math.min(2, Math.floor(total / T));
      var local = total % T;
      var ph = local < P[0] ? 0 : (local < P[0] + P[1] ? 1 : (local < P[0] + P[1] + P[2] ? 2 : 3));
      var s = STEPS[step];
      var at = nodes[s.at], to = nodes[s.goto];
      // agent 位置
      var px = at.x, py = at.y;
      if (ph === 3) {
        var q = (local - P[0] - P[1] - P[2]) / P[3];
        px = at.x + (to.x - at.x) * q; py = at.y + (to.y - at.y) * q;
      }
      agent.setAttribute('transform', 'translate(' + px + ',' + py + ')');
      // 候选箭头：ph1 出现于当前节点，ph2 高亮正确方向（简化：step>0 时指向 goto）
      cand.setAttribute('opacity', (ph === 1 || ph === 2) && step > 0 ? 1 : 0);
      if ((ph === 1 || ph === 2) && step > 0) {
        var ang = Math.atan2(to.y - at.y, to.x - at.x);
        cand.setAttribute('transform', 'translate(' + at.x + ',' + at.y + ') rotate(' + ang * 180 / Math.PI + ')');
        c1.setAttribute('opacity', ph === 1 ? 0.45 : 0.12); c3.setAttribute('opacity', ph === 1 ? 0.45 : 0.12);
        c2.setAttribute('opacity', ph === 1 ? 0.45 : 1);
      }
      // 已走轨迹
      var walked = ['M ' + nodes[0].x + ' ' + nodes[0].y];
      for (var i = 0; i < step; i++) walked.push('L ' + nodes[STEPS[i].goto].x + ' ' + nodes[STEPS[i].goto].y);
      if (ph === 3) walked.push('L ' + px.toFixed(0) + ' ' + py.toFixed(0));
      trail.setAttribute('d', walked.join(' '));
      trail.setAttribute('opacity', step > 0 || ph === 3 ? 0.9 : 0);

      var msgs = [
        '<b style="color:' + C.accent + '">感知</b>：站在节点 <span class="mono">' + s.at + '</span>，观测全景 + 检索指令当前片段',
        '<b class="pp">对齐</b>：跨模态注意力把指令词与各候选方向的视觉信息对齐打分' + (s.wrong.length ? '（干扰项：节点 <span class="mono">' + s.wrong.join('、') + '</span>）' : ''),
        '<b class="ok">决策</b>：输出离散动作 —— 选定下一节点',
        '<b>执行</b>："瞬移"到节点 <span class="mono">' + s.goto + '</span>，回到感知 —— 图上选错可回头，无误差累积'
      ];
      if (total > T * 3) {
        status.innerHTML = '<b class="ok">✓ 到达目标（节点 5）</b>：发出 stop 动作 —— 一条 R2R 轨迹完成，按 SR / SPL 计分';
      } else {
        status.innerHTML = '<span class="mono">step ' + (step + 1) + '/3</span> · ' + msgs[ph];
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="r2r"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 静态图：数据集演进时间线 ========== */
  (function () {
    var svg = document.getElementById('svg-evo2');
    if (!svg) return;
    var nodes = [
      { x: 80,  yr: '2018', t: 'R2R',      d: '任务起点', extra: '7k 路径 × 3 指令', c: C.accent, disc: true },
      { x: 215, yr: '2019', t: 'R4R',      d: '补"路径太短"', extra: '拼接 2–4 条指令', c: C.accent, disc: true },
      { x: 350, yr: '2019', t: 'VLN-CE',   d: '补"瞬移不真实"', extra: '0.25 m / 15° 连续控制', c: C.accent2, disc: false },
      { x: 490, yr: '2019', t: 'CVDN',     d: '补"不会问路"', extra: 'Navigator + Oracle 对话', c: C.accent, disc: true },
      { x: 625, yr: '2020', t: 'HANNA',    d: '策略性求助', extra: '每步：探索 or Help', c: C.accent, disc: true },
      { x: 758, yr: '2020', t: 'SOON',     d: '补"指令太粗"', extra: '物体级细粒度 grounding', c: C.accent2, disc: false },
      { x: 838, yr: '2019', t: 'REVERIE',  d: '补"信息泄露"', extra: '只给目标 + IoU 定位', c: C.purple, disc: true }
    ];
    // 主时间线
    el('path', { d: 'M 50 165 C 120 130, 175 200, 215 165 S 300 200, 350 165 S 430 130, 490 165 S 570 200, 625 165', fill: 'none', stroke: C.rule, 'stroke-width': 3 }, svg);
    el('path', { d: 'M 655 165 L 720 165', fill: 'none', stroke: C.rule, 'stroke-width': 3 }, svg);
    nodes.forEach(function (n) {
      var g = el('g', {}, svg);
      el('circle', { cx: n.x, cy: 165, r: 12, fill: n.c, opacity: 0.15 }, g);
      el('circle', { cx: n.x, cy: 165, r: 5.5, fill: n.c }, g);
      txt(g, n.x, 128, n.yr, { 'class': 't-mono', 'text-anchor': 'middle', fill: n.c, 'font-size': '10.5px' });
      txt(g, n.x, 190, n.t, { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '12px' });
      txt(g, n.x, 207, n.d, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10px' });
      txt(g, n.x, 222, n.extra, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '9.5px', opacity: 0.85 });
    });
    // 图例
    el('circle', { cx: 620, cy: 262, r: 5, fill: C.accent }, svg);
    txt(svg, 632, 266, '离散视角图（Graph）', { 'class': 't-mut', 'font-size': '10.5px' });
    el('circle', { cx: 762, cy: 262, r: 5, fill: C.accent2 }, svg);
    txt(svg, 774, 266, '连续环境（Continuous）', { 'class': 't-mut', 'font-size': '10.5px' });
    txt(svg, 60, 60, '一条"补短板"的接力棒', { 'class': 't-label', 'font-size': '14px' });
    txt(svg, 60, 82, '每个新数据集 = 对前代局限的一次回应', { 'class': 't-mut', 'font-size': '12px' });
    txt(svg, 838, 246, '→ ALFRED 加操作', { 'class': 't-mono', 'text-anchor': 'end', fill: C.warn, 'font-size': '10.5px' });
  })();
})();
