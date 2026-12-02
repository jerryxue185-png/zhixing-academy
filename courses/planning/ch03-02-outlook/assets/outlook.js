// assets/outlook.js — 第三章第二节动图：Apollo 版本演进时间线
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
    var svg = document.getElementById('svg-evo');
    if (!svg) return;
    var status = document.getElementById('status-evo');

    // 时间轴：版本节点
    var versions = [
      { id: '1.5', x: 110 }, { id: '3.0', x: 240 }, { id: '3.5', x: 390 },
      { id: '5.0', x: 545 }, { id: '7.0', x: 690 }
    ];
    var BASE = 190;
    // 底轴
    var axis = el('line', { x1: 60, y1: BASE, x2: 740, y2: BASE, stroke: C.ink, 'stroke-width': 2.5 }, svg);
    // 阶段弧段：1.5-3.0 蓝（轻决策）、3.5 琥珀（过渡）、5.0-7.0 紫（重决策）
    var segBlue = el('line', { x1: 110, y1: BASE, x2: 240, y2: BASE, stroke: C.accent, 'stroke-width': 8, opacity: 0 }, svg);
    var segAmber = el('line', { x1: 240, y1: BASE, x2: 390, y2: BASE, stroke: C.amber, 'stroke-width': 8, opacity: 0 }, svg);
    var segPurple = el('line', { x1: 390, y1: BASE, x2: 690, y2: BASE, stroke: C.purple, 'stroke-width': 8, opacity: 0 }, svg);
    var segBlueLab = txt(svg, 175, BASE + 30, '轻决策 · DP 开凸空间', { fill: C.accent, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
    var segAmberLab = txt(svg, 315, BASE + 46, '过渡', { fill: C.amber, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });
    var segPurpleLab = txt(svg, 540, BASE + 30, '重决策 · 规则开凸空间', { fill: C.purple, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });

    // 版本节点 + 标签
    versions.forEach(function (n) {
      n.dot = el('circle', { cx: n.x, cy: BASE, r: 9, fill: '#fff', stroke: C.ink, 'stroke-width': 3 }, svg);
      n.lab = txt(svg, n.x, BASE - 20, n.id, { fill: C.ink, 'font-size': '14px', 'font-weight': '800', 'text-anchor': 'middle' });
    });

    // 幕 1 说明（1.5~3.0 上方）
    var box1 = el('rect', { x: 80, y: 52, width: 280, height: 84, rx: 10, fill: 'rgba(37,99,235,0.08)', stroke: C.accent, 'stroke-width': 1.5, opacity: 0 }, svg);
    var b1t1 = txt(svg, 220, 80, 'EM Planner · 轻决策', { fill: C.accent, 'font-size': '14px', 'font-weight': '800', 'text-anchor': 'middle', opacity: 0 });
    var b1t2 = txt(svg, 220, 104, 'DP 开辟凸空间 → QP 求解', { fill: C.ink, 'font-size': '12.5px', 'text-anchor': 'middle', opacity: 0 });
    var b1t3 = txt(svg, 220, 126, '一套参数，算法隐含决策', { fill: C.muted, 'font-size': '12px', 'text-anchor': 'middle', opacity: 0 });

    // 幕 2 说明（3.5 上方）
    var box2 = el('rect', { x: 250, y: 40, width: 290, height: 96, rx: 10, fill: 'rgba(217,119,6,0.08)', stroke: C.amber, 'stroke-width': 1.5, opacity: 0 }, svg);
    var b2t1 = txt(svg, 395, 66, '场景模块 Scenario', { fill: C.amber, 'font-size': '14px', 'font-weight': '800', 'text-anchor': 'middle', opacity: 0 });
    var b2t2 = txt(svg, 395, 90, 'Keeping / 过路口 / 停车起步', { fill: C.ink, 'font-size': '12.5px', 'text-anchor': 'middle', opacity: 0 });
    var b2t3 = txt(svg, 395, 112, '每场景一套参数 —— DP+QP 最后的版本', { fill: C.muted, 'font-size': '12px', 'text-anchor': 'middle', opacity: 0 });
    var b2t4 = txt(svg, 395, 130, 'DP 最后的尝试（已有重决策味道）', { fill: C.warn, 'font-size': '12px', 'font-weight': '700', 'text-anchor': 'middle', opacity: 0 });

    // 幕 3 说明（5.0~7.0 上方）
    var box3 = el('rect', { x: 430, y: 40, width: 300, height: 96, rx: 10, fill: 'rgba(124,58,237,0.08)', stroke: C.purple, 'stroke-width': 1.5, opacity: 0 }, svg);
    var b3t1 = txt(svg, 580, 66, '回归重决策', { fill: C.purple, 'font-size': '14px', 'font-weight': '800', 'text-anchor': 'middle', opacity: 0 });
    var b3t2 = txt(svg, 580, 90, '路径 DP 取消 · 凸空间基于规则', { fill: C.ink, 'font-size': '12.5px', 'text-anchor': 'middle', opacity: 0 });
    var b3t3 = txt(svg, 580, 112, '速度 DP 保留但失去决策功能', { fill: C.ink, 'font-size': '12.5px', 'text-anchor': 'middle', opacity: 0 });
    var b3t4 = txt(svg, 580, 130, 'QP 完整保留 ✓', { fill: C.accent2, 'font-size': '12px', 'font-weight': '800', 'text-anchor': 'middle', opacity: 0 });

    // 幕 4：不变清单（底部横带）
    var box4 = el('rect', { x: 60, y: 236, width: 680, height: 52, rx: 10, fill: 'rgba(5,150,105,0.08)', stroke: C.accent2, 'stroke-width': 1.5, opacity: 0 }, svg);
    var b4t1 = txt(svg, 400, 258, '不变：先决策再规划 · 多车道并行 · SL/ST 解耦迭代 · QP · 参考线 · 规划起点', { fill: C.accent2, 'font-size': '13px', 'font-weight': '800', 'text-anchor': 'middle', opacity: 0 });
    var b4t2 = txt(svg, 400, 278, '唯一变化：开辟凸空间的方法由 DP 换成规则 —— 学过的东西没有过时', { fill: C.ink, 'font-size': '12.5px', 'text-anchor': 'middle', opacity: 0 });

    // 节点点亮辅助
    function lit(n, on, color) {
      n.dot.setAttribute('fill', on ? (color || C.accent) : '#fff');
      n.dot.setAttribute('stroke', on ? (color || C.accent) : C.ink);
    }
    versions.forEach(function (n) { lit(n, false); });

    var TL = [3200, 3200, 3200, 3000], T0 = null;
    function frame(ts) {
      if (T0 === null) T0 = ts;
      var t = ts - T0;
      if (t < TL[0]) {
        seto(segBlue, 1); seto(segBlueLab, 1); seto(box1, 1); seto(b1t1, 1); seto(b1t2, 1); seto(b1t3, 1);
        lit(versions[0], true, C.accent); lit(versions[1], true, C.accent);
        seto(segAmber, 0); seto(segAmberLab, 0); seto(box2, 0); seto(b2t1, 0); seto(b2t2, 0); seto(b2t3, 0); seto(b2t4, 0);
        seto(segPurple, 0); seto(segPurpleLab, 0); seto(box3, 0); seto(b3t1, 0); seto(b3t2, 0); seto(b3t3, 0); seto(b3t4, 0);
        seto(box4, 0); seto(b4t1, 0); seto(b4t2, 0);
        status.innerHTML = '<b class="pp">幕 1 · Apollo 1.5~3.0</b>：EM Planner 轻决策——DP 开辟凸空间，QP 在凸空间内求解；决策隐含在代价函数里';
      } else if (t < TL[0] + TL[1]) {
        seto(box1, 0); seto(b1t1, 0); seto(b1t2, 0); seto(b1t3, 0);
        lit(versions[2], true, C.amber);
        seto(segAmber, 1); seto(segAmberLab, 1); seto(box2, 1); seto(b2t1, 1); seto(b2t2, 1); seto(b2t3, 1); seto(b2t4, 1);
        status.innerHTML = '<b class="pp">幕 2 · Apollo 3.5</b>：加入场景模块，不同场景分别求解——<b>DP + QP 的最后一个版本</b>，DP 做决策的最后一次尝试（已有重决策味道）';
      } else if (t < TL[0] + TL[1] + TL[2]) {
        seto(box2, 0); seto(b2t1, 0); seto(b2t2, 0); seto(b2t3, 0); seto(b2t4, 0);
        lit(versions[3], true, C.purple); lit(versions[4], true, C.purple);
        seto(segPurple, 1); seto(segPurpleLab, 1); seto(box3, 1); seto(b3t1, 1); seto(b3t2, 1); seto(b3t3, 1); seto(b3t4, 1);
        status.innerHTML = '<b class="pp">幕 3 · Apollo 5.0~7.0</b>：回归重决策——路径 DP 取消，速度 DP 保留但失去决策功能，凸空间开辟基于规则，<b>QP 完整保留</b>';
      } else if (t < TL[0] + TL[1] + TL[2] + TL[3]) {
        seto(box4, 1); seto(b4t1, 1); seto(b4t2, 1);
        status.innerHTML = '<b class="ok">幕 4 · 不变的部分</b>：先决策再规划、多车道并行、SL/ST 解耦迭代、QP、参考线、规划起点——框架从未变过，只是开凸空间的方法换了';
      } else {
        status.innerHTML = '<b class="ok">结论</b>：动态规划只是开辟凸空间的一种方法——方法可以换代，凸空间、解耦迭代与 QP 这些核心能力至今仍在用';
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    document.querySelector('[data-replay="evo"]').addEventListener('click', function () {
      T0 = null;
      [box1, b1t1, b1t2, b1t3, box2, b2t1, b2t2, b2t3, b2t4, box3, b3t1, b3t2, b3t3, b3t4, box4, b4t1, b4t2, segAmber, segAmberLab, segPurple, segPurpleLab].forEach(function (e) { seto(e, 0); });
      versions.forEach(function (n) { lit(n, false); });
    });
  })();
})();
