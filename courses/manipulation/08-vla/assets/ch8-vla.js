// 第八章动图：VLA 的 token 流水线——image + language token 进 VLM，逐个吐出 action token，de-tokenize 成机械臂动作
(function () {
  var svg = document.getElementById('ch8-vla');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }
  function txt(x, y, s, attrs) {
    var a = { x: x, y: y, 'font-size': 12, fill: '#475569' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a);
    t.textContent = s;
    return t;
  }

  el('rect', { x: 20, y: 24, width: 820, height: 300, rx: 10, fill: 'rgba(37,99,235,0.04)', stroke: 'var(--rule)' });
  txt(430, 50, '"把杯子放到盘子上" → VLA 的一次推理', { 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: '#1d4ed8' });

  // 左：输入（image + language）
  var ix = 60, iy = 90;
  el('rect', { x: ix, y: iy, width: 120, height: 84, rx: 6, fill: '#0f172a' }, svg);
  el('circle', { cx: ix + 30, cy: iy + 30, r: 14, fill: '#334155' }, svg);         // 杯子
  el('rect', { x: ix + 70, y: iy + 42, width: 40, height: 12, rx: 3, fill: '#475569' }, svg); // 盘子
  txt(ix + 60, iy + 72, 'image → patch tokens', { 'text-anchor': 'middle', 'font-size': 10, fill: '#94a3b8' });
  txt(ix + 60, iy + 104, 'language → LLaMA tokenizer', { 'text-anchor': 'middle', 'font-size': 10, fill: '#94a3b8' });

  // 中：VLM block
  el('rect', { x: 240, y: 80, width: 200, height: 120, rx: 10, fill: 'rgba(124,58,237,0.10)', stroke: '#7c3aed' });
  txt(340, 108, 'VLM（Prismatic-7B）', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#6d28d9' });
  txt(340, 128, 'DINOv2 + SigLIP 双视觉编码器', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#64748b' });
  txt(340, 146, 'MLP projector → Llama-2 7B', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#64748b' });
  txt(340, 170, 'auto-regressive 逐 token 吐出', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#6d28d9', 'font-weight': 700 });

  // token 流（8 个）
  var toks = [];
  var labels = ['Δx', 'Δy', 'Δz', 'Δr1', 'Δr2', 'Δr3', 'grip', 'term'];
  for (var i = 0; i < 8; i++) {
    toks.push(el('rect', { x: 470, y: 96 + i * 11, width: 34, height: 8, rx: 3, fill: '#a78bfa', opacity: 0 }));
  }
  txt(540, 90, '256 bins 量化', { 'font-size': 10, fill: '#64748b' });
  txt(540, 108, '（1%~99% 分位）', { 'font-size': 10, fill: '#64748b' });

  // 右：de-tokenize + 机械臂
  el('rect', { x: 620, y: 80, width: 200, height: 120, rx: 10, fill: 'rgba(5,150,105,0.08)', stroke: '#059669' });
  txt(720, 106, 'de-tokenize → action', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#047857' });
  txt(720, 128, '7 自由度 one-step 动作', { 'text-anchor': 'middle', 'font-size': 10.5, fill: '#64748b' });
  // 小机械臂示意
  var arm = el('polyline', { points: '660,184 700,168 736,150 768,120', fill: 'none', stroke: '#059669', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
  var ee = el('circle', { cx: 768, cy: 120, r: 7, fill: '#f59e0b', stroke: '#fff', 'stroke-width': 1.5 }, svg);
  var tgt = el('circle', { cx: 640, cy: 178, r: 8, fill: 'none', stroke: '#d97706', 'stroke-dasharray': '3 3', 'stroke-width': 2 }, svg);
  txt(640, 202, '杯子', { 'text-anchor': 'middle', 'font-size': 10, fill: '#b45309' });

  var status = document.getElementById('vla-status');
  var PH = [2.2, 2.4, 2.4, 2.6], TOTAL = PH[0] + PH[1] + PH[2] + PH[3];
  function phaseAt(t) {
    var acc = 0;
    for (var i = 0; i < 4; i++) { if (t < acc + PH[i]) return i; acc += PH[i]; }
    return 3;
  }
  function render(t) {
    var ph = phaseAt(t);
    toks.forEach(function (tk, i) {
      tk.setAttribute('opacity', ph === 0 ? 0 : (ph === 1 ? (i < Math.floor((t - PH[0]) / 0.3) ? 1 : 0.15) : 1));
    });
    var u = ph === 3 ? Math.min(1, (t - PH[0] - PH[1] - PH[2]) / PH[3]) : (ph < 3 ? 0 : 0);
    var ex = 768 - u * 128, ey = 120 + u * 58;
    ee.setAttribute('cx', ex); ee.setAttribute('cy', ey);
    arm.setAttribute('points', '660,184 700,168 ' + (736 - u * 8).toFixed(1) + ',' + (150 + u * 8).toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1));
    if (status) {
      status.textContent = ['① 图像 patch token + 语言 token 一起进 VLM', '② auto-regressive 逐个吐出 8 个 action token（256 bins 量化）', '③ de-tokenize：每个 token 还原成一个动作维度的增量', '④ one-step 动作下发——真机 1-3Hz 也够用（RT-2/OpenVLA 模式）'][ph];
    }
  }
  var t = 0, last = null;
  function step(ts) {
    if (last != null) t += (ts - last) / 1000;
    last = ts;
    if (t >= TOTAL) t = 0;
    render(t);
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  var btn = svg.ownerDocument.querySelector('[data-replay="ch8-vla"]');
  if (btn) btn.addEventListener('click', function () { t = 0; last = null; });
})();
