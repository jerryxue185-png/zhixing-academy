// assets/refline3.js — 2-2下 动图：Stateflow 调度系统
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
  function seto(e, o) { e.setAttribute('opacity', o); }

  (function () {
    var svg = document.getElementById('svg-sched');
    if (!svg) return;
    var status = document.getElementById('status-sched');

    // ---- 左侧：状态机框 ----
    var box = el('rect', { x: 30, y: 60, width: 230, height: 200, rx: 12, fill: 'rgba(37,99,235,0.06)', stroke: C.accent, 'stroke-width': 2 }, svg);
    txt(svg, 145, 88, 'Stateflow Chart', { fill: C.accent, 'font-size': '14px', 'font-weight': '800', 'text-anchor': 'middle' });
    txt(svg, 145, 110, '时钟步长 1 ms', { fill: C.muted, 'font-size': '12px', 'text-anchor': 'middle' });
    // i 支路
    txt(svg, 55, 140, 'i > 100 ?', { fill: C.ink, 'font-size': '14px', 'font-weight': '800' });
    txt(svg, 68, 162, '→ due_planning 脉冲', { fill: C.accent, 'font-size': '12.5px', 'font-weight': '700' });
    txt(svg, 68, 180, 'i 重置为 1', { fill: C.muted, 'font-size': '12px' });
    // j 支路
    txt(svg, 55, 212, 'j > 10 ?', { fill: C.ink, 'font-size': '14px', 'font-weight': '800' });
    txt(svg, 68, 234, '→ due_control 脉冲', { fill: C.accent2, 'font-size': '12.5px', 'font-weight': '700' });
    txt(svg, 68, 252, 'j 重置为 1', { fill: C.muted, 'font-size': '12px' });
    // 计数器读数
    var iLab = txt(svg, 235, 140, 'i=1', { fill: C.accent, 'font-size': '15px', 'font-weight': '800', 'text-anchor': 'end' });
    var jLab = txt(svg, 235, 212, 'j=1', { fill: C.accent2, 'font-size': '15px', 'font-weight': '800', 'text-anchor': 'end' });

    // ---- 右侧：两条脉冲轨道 ----
    var X0 = 300, X1 = 770, T = 500; // ms
    function TX(ms) { return X0 + (X1 - X0) * ms / T; }
    // planning 轨 (y=120)
    txt(svg, X0, 96, 'due_planning（每 100 ms）', { fill: C.accent, 'font-size': '12.5px', 'font-weight': '700' });
    var pRail = el('line', { x1: X0, y1: 120, x2: X1, y2: 120, stroke: C.rule, 'stroke-width': 2 }, svg);
    // control 轨 (y=200)
    txt(svg, X0, 176, 'due_control（每 10 ms）', { fill: C.accent2, 'font-size': '12.5px', 'font-weight': '700' });
    var cRail = el('line', { x1: X0, y1: 200, x2: X1, y2: 200, stroke: C.rule, 'stroke-width': 2 }, svg);
    // 时间轴刻度
    for (var t = 0; t <= T; t += 100) {
      el('line', { x1: TX(t), y1: 252, x2: TX(t), y2: 258, stroke: C.muted, 'stroke-width': 1 }, svg);
      txt(svg, TX(t), 272, t + 'ms', { fill: C.muted, 'font-size': '10.5px', 'text-anchor': 'middle' });
    }
    var tickLab = txt(svg, X0, 296, '时钟 tick：0 ms', { fill: C.ink, 'font-size': '12.5px', 'font-weight': '700' });
    var cursor = el('line', { x1: X0, y1: 108, x2: X0, y2: 250, stroke: C.amber, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);
    txt(svg, X0 + 4, 296, 'cursor', { fill: C.amber, 'font-size': '10px', opacity: 0 });

    // 脉冲（动画中逐步点亮）
    var pPulses = [], cPulses = [];
    for (var tp = 100; tp <= T; tp += 100) {
      var tri = el('path', { d: 'M ' + TX(tp) + ' 120 L ' + (TX(tp) - 7) + ' 106 L ' + (TX(tp) + 7) + ' 106 Z', fill: C.accent, opacity: 0 }, svg);
      var lab = txt(svg, TX(tp), 98, 'plan', { fill: C.accent, 'font-size': '10px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
      pPulses.push({ tri: tri, lab: lab, t: tp });
    }
    for (var tc = 10; tc <= T; tc += 10) {
      var dot = el('circle', { cx: TX(tc), cy: 200, r: 5, fill: C.accent2, opacity: 0 }, svg);
      cPulses.push({ dot: dot, t: tc });
    }
    var note1 = txt(svg, (X0 + X1) / 2, 130, '规划模块 100 ms 才醒一次 —— QP 362 维不用再每 1 ms 算', { fill: C.accent, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
    var note2 = txt(svg, (X0 + X1) / 2, 222, '控制模块 10 ms 醒一次 —— 比规划频率高一个量级', { fill: C.accent2, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
    var note3 = txt(svg, (X0 + X1) / 2, 296, '阈值 = 100 ms ÷ 迭代步长：步长 1ms → i>100；步长 5ms → i>20；控制用 trigger 触发器 → 必须离散 PID', { fill: C.warn, 'font-size': '12px', 'font-weight': '800', 'text-anchor': 'middle', opacity: 0 });

    var TL = [2600, 3200, 2600, 4200], T0 = null;
    function reset() {
      [note1, note2, note3].forEach(function (e) { seto(e, 0); });
      pPulses.forEach(function (p) { seto(p.tri, 0); seto(p.lab, 0); });
      cPulses.forEach(function (p) { seto(p.dot, 0); });
    }
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        var sim = Math.min(99, Math.floor(t / TL[0] * 100)) + 1;
        iLab.textContent = 'i=' + sim; jLab.textContent = 'j=1';
        var m = Math.min(99, sim);
        cursor.setAttribute('x1', TX(m)); cursor.setAttribute('x2', TX(m));
        tickLab.textContent = '时钟 tick：' + m + ' ms（i 逐 tick 累加，j 未到 10）';
        status.innerHTML = '<b class="pp">幕 1 · 状态机</b>：Simulink 时钟每 1 ms 滴答一次，计数器 i 逐 tick 累加——i>100 才触发 planning，其余 tick 只做 i=i+1';
        var cp = cPulses.filter(function (p) { return p.t <= m; });
        cPulses.forEach(function (p) { seto(p.dot, p.t <= m ? 1 : 0); });
        jLab.textContent = 'j=' + (cp.length % 10 === 0 && cp.length > 0 ? 1 : Math.max(1, cp.length % 10 + 1));
      } else if (t < TL[0] + TL[1]) {
        var t2 = t - TL[0];
        var m2 = Math.min(500, 100 + Math.floor(t2 / TL[1] * 400));
        iLab.textContent = 'i=' + ((m2 - 1) % 100 + 1);
        pPulses.forEach(function (p) { seto(p.tri, p.t <= m2 ? 1 : 0); seto(p.lab, p.t <= m2 ? 1 : 0); });
        cPulses.forEach(function (p) { seto(p.dot, p.t <= m2 ? 1 : 0); });
        cursor.setAttribute('x1', TX(m2)); cursor.setAttribute('x2', TX(m2));
        tickLab.textContent = '时钟 tick：' + m2 + ' ms（planning 每 100ms 一个脉冲）';
        seto(note1, 1);
        status.innerHTML = '<b class="pp">幕 2 · planning 节拍</b>：i 到 100 → due_planning 脉冲、i 重置为 1——<b>QP 的 362 维问题从"每 1 ms 一次"降为"每 100 ms 一次"</b>';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(note2, 1);
        status.innerHTML = '<b class="pp">幕 3 · control 节拍</b>：j 到 10 → due_control 脉冲（绿色圆点）——控制频率 10 ms，比规划高一个量级；两路事件通过 <b>trigger 触发器</b>分别唤醒两个模块';
      } else if (t < TL[0] + TL[1] + TL[2] + TL[3]) {
        seto(note3, 1);
        status.innerHTML = '<b class="ok">幕 4 · 完整节拍</b>：规划 100 ms 一次、控制 10 ms 一次——仿真速度"天壤之别"。注意：阈值 = 100 ms ÷ 迭代步长（步长 5ms 时 i>20）；trigger 不能用连续 PID，控制模块必须是离散 PID';
      } else {
        status.innerHTML = '<b class="ok">结论</b>：调度前 QP 每 1ms 算一次，仿真几乎没法用；调度后规划 100ms / 控制 10ms，各模块按需唤醒——这是参考线模块"能用"的关键一步';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="sched"]').addEventListener('click', function () {
      T0 = null; reset();
    });
  })();
})();
