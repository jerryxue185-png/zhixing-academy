// assets/quintic.js — 第一章第一节动图：Jerk 三方案对比 + 推导链条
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
  function pathD(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  }

  /* ========== 动图 1：三种连接方案的 Jerk 对比 ========== */
  (function () {
    var svg = document.getElementById('svg-jerk');
    if (!svg) return;

    // 归一化边界：s(0)=0, s(1)=1, s'(0)=s'(1)=0, s''(0)=s''(1)=0
    function q(t) { return 10 * t * t * t - 15 * t * t * t * t + 6 * t * t * t * t * t; } // 五次多项式
    function planA(t) { return q(t) + 0.018 * Math.pow(t * (1 - t), 2) * Math.sin(2 * Math.PI * 6 * t); } // 高频微抖
    function planB(t) { return q(t) + 0.16 * Math.pow(Math.sin(Math.PI * t), 3); } // 缓急不均
    function planC(t) { return q(t); } // 五次多项式

    // 数值三阶导数
    function d3(f, t) {
      var h = 1e-4;
      return (f(t + 2 * h) - 2 * f(t + h) + 2 * f(t - h) - f(t - 2 * h)) / (2 * h * h * h);
    }
    // jerk 平方积分（数值）
    function jerkInt(f) {
      var N = 600, sum = 0;
      for (var i = 0; i < N; i++) {
        var t = (i + 0.5) / N;
        var j = d3(f, t);
        sum += j * j / N;
      }
      return sum;
    }
    var plans = [
      { name: '方案 A：五次多项式 + 高频微抖', f: planA, c: C.warn },
      { name: '方案 B：五次多项式 + 缓急不均', f: planB, c: C.amber },
      { name: '方案 C：标准五次多项式', f: planC, c: C.accent2 }
    ];
    var base = jerkInt(planC);
    plans.forEach(function (p) { p.I = jerkInt(p.f); p.ratio = p.I / base; });

    // 布局：三行，每行左侧位移曲线、右侧 jerk 曲线
    var ROWY = [26, 152, 278], RH = 108;
    var SX0 = 150, SX1 = 430, JX0 = 500, JX1 = 830;
    var rows = [];
    plans.forEach(function (p, r) {
      var y0 = ROWY[r];
      var g = el('g', {}, svg);
      txt(g, 24, y0 + 30, p.name.split('：')[0], { 'class': 't-label', 'font-size': '13px' });
      txt(g, 24, y0 + 48, p.name.split('：')[1] || '', { 'class': 't-mut', 'font-size': '11px' });
      // 面板
      el('rect', { x: SX0, y: y0, width: SX1 - SX0, height: RH, rx: 8, fill: 'rgba(37,99,235,0.03)', stroke: C.rule }, g);
      el('rect', { x: JX0, y: y0, width: JX1 - JX0, height: RH, rx: 8, fill: 'rgba(220,38,38,0.03)', stroke: C.rule }, g);
      txt(g, (SX0 + SX1) / 2, y0 + RH + 14, '位移 s(t)', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });
      txt(g, (JX0 + JX1) / 2, y0 + RH + 14, 'Jerk  f\'\'\'(t)', { 'class': 't-mut', 'text-anchor': 'middle', 'font-size': '11px' });

      // 位移曲线（纵轴下半向上）
      var sPts = [], jPts = [];
      var jMax = 0;
      for (var i = 0; i <= 120; i++) {
        var t = i / 120;
        sPts.push([SX0 + t * (SX1 - SX0), y0 + RH - 10 - p.f(t) * (RH - 22)]);
        var j = d3(p.f, t);
        jMax = Math.max(jMax, Math.abs(j));
        jPts.push([t, j]);
      }
      el('path', { d: pathD(sPts), fill: 'none', stroke: p.c, 'stroke-width': 2.5 }, g);
      // jerk 曲线（以中线对称）
      var jmid = y0 + RH / 2, jscale = (RH / 2 - 8) / Math.max(jMax, 1);
      var jPath = jPts.map(function (pj, i2) {
        return [JX0 + pj[0] * (JX1 - JX0), jmid - pj[1] * jscale];
      });
      el('line', { x1: JX0, y1: jmid, x2: JX1, y2: jmid, stroke: C.rule, 'stroke-width': 1 }, g);
      var jEl = el('path', { d: pathD(jPath), fill: 'none', stroke: p.c, 'stroke-width': 2 }, g);
      // 遮罩（未高亮时降低透明度）
      var dim = el('rect', { x: 16, y: y0 - 4, width: 868, height: RH + 22, fill: C.bg2, opacity: 0.55, rx: 8 }, g);
      rows.push({ g: g, dim: dim, p: p });
    });
    // 表头
    txt(svg, 24, 14, '三种方案满足完全相同的 6 个边界条件', { 'class': 't-label' });
    txt(svg, 878, 14, '∫(f\'\'\')²dt 越小越舒适', { 'class': 't-mut', 'text-anchor': 'end' });

    var status = document.getElementById('status-jerk');
    var STEP = 2600, HOLD = 2000, LOOP = 3 * STEP + HOLD, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var idx = Math.min(2, Math.floor(t / STEP));
      var hold = t >= 3 * STEP;
      rows.forEach(function (row, i) {
        var on = hold ? i === 2 : i === idx;
        row.dim.setAttribute('opacity', on ? 0 : 0.55);
      });
      var cur = hold ? plans[2] : plans[idx];
      var tag = cur.ratio < 1.01 ? '<b class="ok">✓ 最优解</b>' : '<b class="bad">× ' + cur.ratio.toFixed(1) + ' 倍</b>';
      status.innerHTML = cur.name + ' → <span class="mono">∫(f\'\'\')²dt = ' + cur.I.toFixed(1) + '</span>（相对最优）' + tag;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="jerk"]').addEventListener('click', function () { start = null; });
  })();

  /* ========== 动图 2：推导链条 ========== */
  (function () {
    var svg = document.getElementById('svg-chain');
    if (!svg) return;
    var steps = [
      { t: '① 无约束解', d: 'f\'\'\' ≡ 0 ⇒ 二次函数\n（Jerk 平方积分最小 = 0）' },
      { t: '② 加边界条件', d: '6 个边界条件，但二次函数\n只有 3 个系数 → 不够' },
      { t: '③ 化为变分问题', d: 'Taylor 展开 + 增量恒等变形\n约束化为 3 个积分约束' },
      { t: '④ E-L 方程', d: 'Lagrange 乘子 + 广义 E-L\n⇒ f⁽⁶⁾(t) = 0' },
      { t: '⑤ 积分六次', d: '逐次积分 ⇒ 五次多项式\n（结论 ✓）' }
    ];
    var W = 158, GAP = 22, X0 = 20, Y = 52, H = 86;
    var boxes = [];
    steps.forEach(function (s, i) {
      var x = X0 + i * (W + GAP);
      var g = el('g', {}, svg);
      var rect = el('rect', { x: x, y: Y, width: W, height: H, rx: 10, fill: C.bg2, stroke: C.rule, 'stroke-width': 1.5 }, g);
      txt(g, x + W / 2, Y + 28, s.t, { 'class': 't-label', 'text-anchor': 'middle', 'font-size': '14px', fill: C.muted });
      s.d.split('\n').forEach(function (line, li) {
        txt(g, x + W / 2, Y + 50 + li * 16, line, { 'text-anchor': 'middle', 'font-size': '11.5px', fill: C.muted });
      });
      if (i < 4) {
        el('path', { d: 'M ' + (x + W + 3) + ' ' + (Y + H / 2 - 6) + ' L ' + (x + W + GAP - 3) + ' ' + (Y + H / 2) + ' L ' + (x + W + 3) + ' ' + (Y + H / 2 + 6), fill: 'none', stroke: C.muted, 'stroke-width': 2 }, svg);
      }
      boxes.push({ g: g, rect: rect, title: g.children[1] });
    });
    txt(svg, X0, 30, '推导链条', { 'class': 't-label' });
    txt(svg, 880, 30, '目标：min ∫(f\'\'\')²dt + 6 个边界条件', { 'class': 't-mono', 'text-anchor': 'end', fill: C.accent, 'font-family': MONO, 'font-size': '12px' });

    var details = [
      '<b>① 无约束</b>：min ∫(f\'\'\')²dt 无约束时，让 f\'\'\'≡0 即积分最小为 0 → 二次或二次以下函数。',
      '<b>② 加约束</b>：真实轨迹两端的位置/速度/加速度给定，共 6 个边界条件；二次函数只有 3 个系数，无法满足。',
      '<b>③ 变分形式</b>：Taylor 展开吃掉初始端 3 个条件；由 s<sub>0</sub>,v<sub>0</sub>,a<sub>0</sub> 不影响 Jerk，把约束恒等变形为 3 个积分约束。',
      '<b>④ 泛函极值</b>：Lagrange 乘子把约束揉进泛函，用<b>广义 E-L 方程</b>（L 含 f\'\'\'，需到三阶导数项）⇒ f⁽⁶⁾(t)=0。',
      '<b class="ok">⑤ 结论</b>：f⁽⁶⁾=0 连续积分六次 → <b class="ok">五次多项式</b>——带边界约束下 Jerk 平方积分最小的解。'
    ];

    var status = document.getElementById('status-chain');
    var STEP = 2400, HOLD = 2600, LOOP = 5 * STEP + HOLD, start = null;
    function frame(now) {
      if (start === null) start = now;
      var t = (now - start) % LOOP;
      var idx = Math.min(4, Math.floor(t / STEP));
      boxes.forEach(function (b, i) {
        var on = i <= idx;
        b.rect.setAttribute('stroke', on ? C.accent2 : C.rule);
        b.rect.setAttribute('stroke-width', i === idx ? 2.5 : 1.5);
        b.rect.setAttribute('fill', i === idx ? 'rgba(5,150,105,0.07)' : C.bg2);
        b.title.setAttribute('fill', on ? C.accent2 : C.muted);
      });
      status.innerHTML = details[idx];
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="chain"]').addEventListener('click', function () { start = null; });
  })();
})();
