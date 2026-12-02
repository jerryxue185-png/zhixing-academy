// opt2-cond: 条件数与梯度下降路径（圆等高线直达 / 长椭圆震荡）
(function () {
  function run() {
    var svg = document.getElementById('opt2');
    var status = document.getElementById('opt2-status');
    if (!svg) return;
    var ball = document.getElementById('o2-ball');
    var path = document.getElementById('o2-path');
    if (!ball || !path) return;
    // 情形 A：条件数小（圆等高线）——路径几乎直线
    // 情形 B：条件数大（长椭圆）——锯齿震荡
    var frames = [];
    function sceneA() {
      ball.setAttribute('cx', 120); ball.setAttribute('cy', 60);
      ball.style.opacity = '1';
      path.setAttribute('d', 'M 120 60 L 140 110');
      path.setAttribute('stroke', '#16a34a');
      path.style.opacity = '1';
      if (status) status.textContent = '情形 A · 条件数小（等高线接近圆形）：负梯度方向几乎直指谷底，一两步收敛——条件数 κ = 1 是理想情形。';
    }
    function sceneB() {
      ball.setAttribute('cx', 120); ball.setAttribute('cy', 60);
      path.setAttribute('d', 'M 120 60 L 200 55 L 135 95 L 210 92 L 142 122 L 218 120 L 148 145 L 140 110');
      path.setAttribute('stroke', '#dc2626');
      if (status) status.textContent = '情形 B · 条件数大（等高线是长椭圆）：负梯度频繁横穿山谷，锯齿震荡——不利用曲率信息就无法快速收敛。';
    }
    frames = [
      { at: 0, fn: sceneA },
      { at: 2600, fn: sceneB },
      { at: 5200, fn: function () {
        if (status) status.textContent = '同一个谷底，条件数从 κ≈1 到 κ≫1：这就是第 7 节"条件数决定是否需要曲率信息"的几何直观——牛顿法 / BFGS 正是用曲率把 B 场景变成 A 场景。';
        path.setAttribute('d', 'M 120 60 L 200 55 L 135 95 L 210 92 L 142 122 L 218 120 L 148 145 L 140 110 M 120 60 L 140 110');
        path.setAttribute('stroke', '#7c3aed');
      } }
    ];
    var timers = [];
    function play() {
      timers.forEach(clearTimeout); timers = [];
      path.style.opacity = '0';
      frames.forEach(function (f) { timers.push(setTimeout(function () { f.fn(); path.style.opacity = '1'; }, f.at)); });
    }
    play();
    var btn = document.querySelector('[data-replay="opt2"]');
    if (btn) btn.addEventListener('click', play);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-replay="opt2"]')) play();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
