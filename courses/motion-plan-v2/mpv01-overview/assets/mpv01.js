// Course 06 · 第 1 章动图：感知-规划-控制闭环
(function () {
  'use strict';
  function svgEl(name, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  const NODES = [
    { id: 'sensing', label: 'Sensing 感知', x: 110, y: 165, color: '#f5b940' },
    { id: 'loc',     label: 'Localization 定位', x: 300, y: 85, color: '#f0906b' },
    { id: 'map',     label: 'Mapping 建图', x: 300, y: 245, color: '#e56a6a' },
    { id: 'plan',    label: 'Planning 规划', x: 490, y: 165, color: '#4fa3e3' },
    { id: 'ctrl',    label: 'Control 控制', x: 680, y: 165, color: '#59c26f' },
  ];
  const EDGES = [
    { from: 'sensing', to: 'loc', bend: -40 },
    { from: 'sensing', to: 'map', bend: 40 },
    { from: 'loc', to: 'plan', bend: 0 },
    { from: 'map', to: 'plan', bend: 0 },
    { from: 'plan', to: 'ctrl', bend: 0 },
  ];
  let timer = null;

  function build(svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 800 330');
    const defs = svgEl('defs', {});
    const marker = svgEl('marker', { id: 'arr1', viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' });
    marker.appendChild(svgEl('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--muted)' }));
    defs.appendChild(marker);
    svg.appendChild(defs);
    for (const e of EDGES) {
      const a = NODES.find(n => n.id === e.from), b = NODES.find(n => n.id === e.to);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + e.bend;
      const path = svgEl('path', {
        d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
        fill: 'none', stroke: 'var(--rule)', 'stroke-width': 2.2,
        'marker-end': 'url(#arr1)', id: `edge-${e.from}-${e.to}`,
      });
      svg.appendChild(path);
      const dot = svgEl('circle', { r: 5.5, fill: '#7c3aed', opacity: '0', id: `dot-${e.from}-${e.to}` });
      svg.appendChild(dot);
    }
    for (const n of NODES) {
      const g = svgEl('g', { id: `node-${n.id}`, opacity: '0.35' });
      const w = Math.max(96, n.label.length * 9.5), h = 54;
      g.appendChild(svgEl('rect', { x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: 12,
        fill: 'none', stroke: n.color, 'stroke-width': 2.6, 'stroke-dasharray': '7 5' }));
      const t = svgEl('text', { x: n.x, y: n.y + 5, 'text-anchor': 'middle',
        'font-size': 15.5, 'font-weight': 700, fill: n.color });
      t.textContent = n.label;
      g.appendChild(t);
      svg.appendChild(g);
    }
  }

  function pathPoint(svg, id, t) {
    const p = svg.querySelector('#' + id);
    if (!p) return null;
    try { return p.getPointAtLength(p.getTotalLength() * t); } catch (e) { return null; }
  }

  function animate(svg, status) {
    if (timer) clearInterval(timer);
    build(svg);
    const seq = [];
    NODES.forEach((n, i) => seq.push({ type: 'node', id: n.id }));
    EDGES.forEach((e, i) => seq.push({ type: 'edge', id: `edge-${e.from}-${e.to}`, dot: `dot-${e.from}-${e.to}`, idx: i }));
    let step = 0;
    const STEPS = seq.length;
    status.textContent = '感知 → 定位/建图 → 规划 → 控制：闭环依次点亮…';
    timer = setInterval(() => {
      const s = seq[step % STEPS];
      if (s.type === 'node') {
        svg.querySelector(`#node-${s.id}`).setAttribute('opacity', '1');
        if (s.id === 'ctrl') status.textContent = 'Control 输出控制量 → 机器人动作改变环境 → 回到 Sensing，重新感知（闭环）';
      } else {
        const p = svg.querySelector('#' + s.id);
        const dot = svg.querySelector('#' + s.dot);
        if (p && dot) {
          const len = p.getTotalLength();
          let t = 0;
          const move = setInterval(() => {
            t += 0.1;
            if (t > 1) { clearInterval(move); dot.setAttribute('opacity', '0'); return; }
            const pt = p.getPointAtLength(len * t);
            dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
            dot.setAttribute('opacity', '1');
          }, 60);
        }
      }
      step++;
    }, 800);
  }

  document.addEventListener('click', function (ev) {
    const btn = ev.target.closest('[data-replay="loop-mp"]');
    if (!btn) return;
    const frame = btn.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-loop-mp');
    const status = frame && frame.querySelector('#status-loop-mp');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('pointerdown', function (ev) {
    const btn = ev.target.closest('[data-replay="loop-mp"]');
    if (!btn) return;
    const frame = btn.closest('.demo-frame');
    const svg = frame && frame.querySelector('#svg-loop-mp');
    const status = frame && frame.querySelector('#status-loop-mp');
    if (svg && status) animate(svg, status);
  });
  document.addEventListener('DOMContentLoaded', function () {
    const svg = document.querySelector('#svg-loop-mp');
    const status = document.querySelector('#status-loop-mp');
    if (svg && status) animate(svg, status);
  });
})();
