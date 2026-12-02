// opt8-smooth: Moreau envelope 扫包络动画
// 阶段1: 光滑核 ½x² 的顶点沿 f(x)=|x| 挪动, 扫出包络下边缘; 阶段2: γ 收紧包络贴向原函数
(function () {
  function run() {
    var status = document.getElementById('opt8-status');
    var parab = document.getElementById('o8-parab');
    var env = document.getElementById('o8-env');
    var tip = document.getElementById('o8-tip');
    if (!parab || !env || !tip) return;
    var timers = [];
    function X(x) { return 60 + (x + 5) / 10 * 540; }
    function Y(v) { return 280 - v / 5 * 250; }
    function envD(g, xMax) {
      // Moreau envelope: |x|<=g ? x^2/(2g) : |x|-g/2, 画到 xMax 为止
      var d = '';
      for (var x = -4.5; x <= xMax + 1e-9; x += 0.03) {
        var v = Math.abs(x) <= g ? x * x / (2 * g) : Math.abs(x) - g / 2;
        d += (d ? ' L ' : 'M ') + X(x).toFixed(1) + ' ' + Y(v).toFixed(1);
      }
      return d;
    }
    function parabD(t, g) {
      var d = '';
      for (var x = t - 2.9; x <= t + 2.9; x += 0.03) {
        var v = (x - t) * (x - t) / (2 * g);
        if (v > 5.2) continue;
        d += (d ? ' L ' : 'M ') + X(x).toFixed(1) + ' ' + Y(v).toFixed(1);
      }
      return d;
    }
    function reset() {
      env.setAttribute('d', '');
      if (status) status.textContent = '把光滑抛物线（蓝）的顶点沿 |x|（橙）挪动——扫描包络。';
    }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      env.setAttribute('d', '');
      // 阶段1: t 从 -4.5 扫到 4.5, γ=1
      var T1 = 4200;
      var start = null;
      function phase1(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / T1, 1);
        var t = -4.5 + 9 * p;
        parab.setAttribute('d', parabD(t, 1));
        tip.setAttribute('cx', X(t));
        tip.setAttribute('cy', Y(0));
        env.setAttribute('d', envD(1, t));
        if (p < 1) { requestAnimationFrame(phase1); }
        else {
          if (status) status.textContent = '包络的下边缘就是 (f □ g)(x)——|x| 的尖角被磨圆了（Huber 形）。';
          // 阶段2: γ 从 1 收紧到 0.22, 包络贴向 |x|
          var T2 = 2600;
          var s2 = null;
          requestAnimationFrame(function phase2(ts) {
            if (!s2) s2 = ts;
            var q = Math.min((ts - s2) / T2, 1);
            var g = 1 - (1 - 0.22) * q;
            parab.setAttribute('d', parabD(0, g));
            env.setAttribute('d', envD(g, 4.5));
            if (q < 1) { requestAnimationFrame(phase2); }
            else if (status) status.textContent = 'γ 收紧到 0.22：包络贴向原函数——smoothing parameter γ 越小，磨光越轻微、解越接近真解。';
          });
        }
      }
      requestAnimationFrame(phase1);
    }
    reset();
    var btn = document.querySelector('[data-replay="opt8"]');
    if (btn) btn.addEventListener('click', play);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-replay="opt8"]')) play();
    });
    play();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
