// assets/vl01.js — 第一章动图：VLN 任务闭环 + 架构演化时间线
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

  /* ========== 动图 1：VLN 任务闭环 ========== */
  (function () {
    var svg = document.getElementById('svg-loop');
    if (!svg) return;

    // 左：指令气泡
    var bubble = el('g', { opacity: 0.55 }, svg);
    el('rect', { x: 26, y: 26, width: 250, height: 64, rx: 12, fill: C.bg2, stroke: C.accent, 'stroke-width': 1.5 }, bubble);
    txt(bubble, 44, 52, '“走到走廊尽头，左转，', { 'class': 't-label', 'font-size': '13px' });
    txt(bubble, 44, 74, '在红色沙发旁停下。”', { 'class': 't-label', 'font-size': '13px' });
    txt(bubble, 156, 104, '自然语言指令 W', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });

    // 中：三段流水线
    var boxes = [
      { x: 60,  y: 150, t: '① 语言编码器', f: '词嵌入 + 序列模型', c: C.accent },
      { x: 210, y: 150, t: '② 视觉编码器', f: '全景 RGB-D · ResNet/ViT', c: C.accent2 },
      { x: 130, y: 240, t: '③ 跨模态决策', f: '注意力对齐 → 动作头', c: C.purple }
    ];
    var BW = 170, BH = 52;
    var boxEls = [];
    boxes.forEach(function (b) {
      var g = el('g', { opacity: 0.45 }, svg);
      el('rect', { x: b.x, y: b.y, width: BW, height: BH, rx: 10, fill: C.bg2, stroke: b.c, 'stroke-width': 1.6 }, g);
      txt(g, b.x + BW / 2, b.y + 22, b.t, { 'class': 't-label', 'text-anchor': 'middle', fill: b.c, 'font-size': '13px' });
      txt(g, b.x + BW / 2, b.y + 40, b.f, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });
      boxEls.push(g);
    });
    // 箭头：指令→① ，①→③，②→③，④反馈回到顶部
    el('path', { d: 'M 150 90 L 145 148', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    el('path', { d: 'M 145 148 l -4 -9 M 145 148 l 8 -6', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    el('path', { d: 'M 145 202 L 200 238', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    el('path', { d: 'M 200 238 l -10 -2 M 200 238 l -3 -9', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    el('path', { d: 'M 380 202 L 310 238', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
    el('path', { d: 'M 310 238 l 10 -2 M 310 238 l 3 -9', fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);

    // 右：俯视小地图（路点折线）
    var mapX = 560, mapY = 26, mapW = 310, mapH = 240;
    el('rect', { x: mapX, y: mapY, width: mapW, height: mapH, rx: 12, fill: 'rgba(5,150,105,0.04)', stroke: C.rule, 'stroke-dasharray': '4 4' }, svg);
    txt(svg, mapX + 14, mapY + 22, '环境俯视图（视角图）', { 'class': 't-mut' });
    // 房间示意
    el('rect', { x: mapX + 20, y: mapY + 40, width: 120, height: 90, rx: 6, fill: 'none', stroke: C.rule, 'stroke-width': 2 }, svg);
    txt(svg, mapX + 80, mapY + 90, '卧室', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
    el('rect', { x: mapX + 170, y: mapY + 40, width: 120, height: 90, rx: 6, fill: 'none', stroke: C.rule, 'stroke-width': 2 }, svg);
    txt(svg, mapX + 230, mapY + 90, '走廊', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
    el('rect', { x: mapX + 170, y: mapY + 150, width: 120, height: 74, rx: 6, fill: 'none', stroke: C.rule, 'stroke-width': 2 }, svg);
    txt(svg, mapX + 230, mapY + 190, '客厅（红色沙发）', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });

    var wps = [
      { x: mapX + 80,  y: mapY + 120 },
      { x: mapX + 140, y: mapY + 110 },
      { x: mapX + 200, y: mapY + 105 },
      { x: mapX + 240, y: mapY + 150 },
      { x: mapX + 252, y: mapY + 196 }
    ];
    var wpDots = [], wpDone = [];
    wps.forEach(function (p, i) {
      var d = el('circle', { cx: p.x, cy: p.y, r: 7, fill: C.bg2, stroke: C.muted, 'stroke-width': 2, opacity: 0.6 }, svg);
      wpDots.push(d); wpDone.push(false);
    });
    var pathD = 'M ' + wps.map(function (p) { return p.x + ' ' + p.y; }).join(' L ');
    var path = el('path', { d: pathD, fill: 'none', stroke: C.accent, 'stroke-width': 2.5, opacity: 0.85, 'stroke-dasharray': '5 5' }, svg);
    txt(svg, wps[0].x - 14, wps[0].y + 4, 'S', { 'class': 't-mono', fill: C.accent, 'text-anchor': 'end' });
    // 目标旗（红色沙发）
    el('rect', { x: wps[4].x + 12, y: wps[4].y - 16, width: 26, height: 14, rx: 3, fill: C.warn, opacity: 0.85 }, svg);
    txt(svg, wps[4].x + 25, wps[4].y - 20, '目标', { 'class': 't-mut', fill: C.warn, 'text-anchor': 'middle', 'font-size': '10.5px' });

    // 智能体
    var agent = el('g', {}, svg);
    el('circle', { cx: 0, cy: 0, r: 9, fill: C.ink }, agent);
    el('circle', { cx: -2.5, cy: -2, r: 2, fill: '#fff' }, agent);
    el('circle', { cx: 2.5, cy: -2, r: 2, fill: '#fff' }, agent);
    // 视野扇形
    var fov = el('path', { d: 'M 0 0 L -26 -26 A 37 37 0 0 1 26 -26 Z', fill: C.accent2, opacity: 0.18 }, agent);

    // 循环反馈箭头（决策→回到感知）
    var loopArrow = el('path', { d: 'M 215 292 C 330 318, 430 318, 520 300', fill: 'none', stroke: C.purple, 'stroke-width': 2, 'stroke-dasharray': '6 4', opacity: 0 }, svg);
    txt(svg, 370, 322, '执行动作 ④，环境改变，回到 ①', { 'class': 't-mut', fill: C.purple, 'text-anchor': 'middle', opacity: 0 });

    var status = document.getElementById('status-loop');
    var P = [2100, 2100, 2400, 2100], T = P[0] + P[1] + P[2] + P[3];
    var CYCLES = wps.length, HOLD = 2600;
    var state = { cycle: 0, start: null };
    function phaseOf(t) {
      if (t < P[0]) return 0;
      if (t < P[0] + P[1]) return 1;
      if (t < P[0] + P[1] + P[2]) return 2;
      return 3;
    }
    function frame(now) {
      if (state.start === null) state.start = now;
      var total = (now - state.start);
      var local = total % (T + HOLD);
      var cyc = Math.floor(total / (T + HOLD));
      if (cyc >= CYCLES) { // 成功后整轮重置
        state.start = now; cyc = 0; local = 0;
      }
      var ph = phaseOf(local);
      var done = cyc;
      // 路点状态
      wpDots.forEach(function (d, i) {
        d.setAttribute('fill', i < done ? C.accent2 : C.bg2);
        d.setAttribute('stroke', i < done ? C.accent2 : C.muted);
        d.setAttribute('opacity', i < done ? 1 : 0.6);
      });
      // 智能体位置：phase3 内从 wp[cyc-1] 走向 wp[cyc]
      var cur = wps[Math.min(cyc, CYCLES - 1)];
      var prev = wps[Math.max(cyc - 1, 0)];
      var px = prev.x, py = prev.y;
      if (ph === 3 && cyc > 0) {
        var q = (local - P[0] - P[1] - P[2]) / P[3];
        px = prev.x + (cur.x - prev.x) * q; py = prev.y + (cur.y - prev.y) * q;
      } else if (cyc > 0) { px = cur.x; py = cur.y; }
      else if (ph === 3) { px = cur.x; py = cur.y; }
      agent.setAttribute('transform', 'translate(' + px + ',' + py + ')');
      fov.setAttribute('opacity', (ph === 1 ? 0.3 : 0.12));
      // 流水线高亮
      boxEls.forEach(function (g, i) { g.setAttribute('opacity', i === ph ? 1 : 0.45); });
      loopArrow.setAttribute('opacity', ph === 3 ? 0.9 : 0);

      var msgs = [
        '<b style="color:' + C.accent + '">① 语言编码</b>：指令经词嵌入 + 序列模型压成语义向量 —— "走廊尽头 / 左转 / 红色沙发"这些关键词将被后续注意力检索',
        '<b class="ok">② 视觉编码</b>：当前全景 RGB-D 经 ResNet / ViT 编码 —— 语义分割划定可通行区域，深度估计补充几何',
        '<b class="pp">③ 跨模态决策</b>：注意力把"指令词 × 视觉区域"对齐，动作头输出这一步的最优动作（离散选节点 / 连续输出线速度与角速度）',
        '<b>④ 执行动作</b>：智能体移动到下一个视角点，环境随之改变 —— <b>回到 ①</b> 重新感知，直到停止条件（距离目标 &lt; 3 m）'
      ];
      if (cyc >= CYCLES - 1 && ph === 3 && local > P[0] + P[1] + P[2] + P[3] - 200) {
        status.innerHTML = '<b class="ok">✓ 到达目标</b>：停在与目标距离小于阈值的位置 —— SR / SPL 就是这样一条条轨迹统计出来的';
      } else {
        status.innerHTML = '<span class="mono">第 ' + Math.min(cyc + 1, CYCLES) + ' 步</span> · ' + msgs[ph];
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="loop"]').addEventListener('click', function () { state.start = null; wpDone = wpDone.map(function () { return false; }); });
  })();

  /* ========== 静态图：架构演化时间线 ========== */
  (function () {
    var svg = document.getElementById('svg-evo');
    if (!svg) return;
    var nodes = [
      { x: 90,  yr: '2018', t: 'Seq2Seq',      d: '端到端首创', c: C.accent },
      { x: 240, yr: '2018-19', t: '注意力三件套', d: '视觉/语言/跨模态 + CMA', c: C.accent },
      { x: 390, yr: '2019', t: 'Speaker-Follower', d: '数据增强 · RL/RCM', c: C.amber },
      { x: 545, yr: '2020-21', t: 'Transformer + 预训练', d: 'VLN-BERT · CLS 记历史', c: C.purple },
      { x: 700, yr: '2021-22', t: '图结构 / 分层导航', d: '拓扑建图 · waypoint predictor', c: C.accent2 },
      { x: 830, yr: '2023+', t: 'LLM / 多智能体', d: 'NavGPT · NaVid · DiscussNav', c: C.warn }
    ];
    el('path', { d: 'M 60 170 C 140 130, 190 210, 240 170 S 340 210, 390 170 S 490 130, 545 170 S 645 210, 700 170 S 780 130, 830 170', fill: 'none', stroke: C.rule, 'stroke-width': 3 }, svg);
    nodes.forEach(function (n) {
      var g = el('g', {}, svg);
      el('circle', { cx: n.x, cy: 170, r: 13, fill: n.c, opacity: 0.15 }, g);
      el('circle', { cx: n.x, cy: 170, r: 6, fill: n.c }, g);
      txt(g, n.x, 132, n.yr, { 'class': 't-mono', 'text-anchor': 'middle', fill: n.c });
      txt(g, n.x, 200, n.t, { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '12.5px' });
      txt(g, n.x, 218, n.d, { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '10.5px' });
    });
    txt(svg, 60, 60, 'VLN 架构演化：四次范式转移', { 'class': 't-label', 'font-size': '14px' });
    txt(svg, 60, 82, '端到端 → 注意力/增强 → 预训练统一 → 结构化先验 → 认知升级', { 'class': 't-mut', 'font-size': '12px' });
    txt(svg, 830, 246, '→ 第六章展开', { 'class': 't-mono', 'text-anchor': 'end', fill: C.warn });
  })();
})();
