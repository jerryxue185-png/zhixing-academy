// opt5-cg: 共轭方向逐步消元（CG 2 步 vs 最速下降锯齿）
(function () {
  function run() {
    var status = document.getElementById('opt5-status');
    var sd = document.getElementById('o5-sd');
    var cg = document.getElementById('o5-cg');
    if (!sd || !cg) return;
    var timers = [];
    var cgSegs = [[30, 38], [150, 88], [150, 100]];
    function play() {
      timers.forEach(clearTimeout); timers = [];
      sd.style.opacity = '0'; cg.style.opacity = '0';
      if (status) status.textContent = '同一问题两种走法：灰色虚线是最速下降的锯齿路径（方向总垂直等高线）；绿色是共轭梯度。';
      // 先展示最速下降锯齿
      timers.push(setTimeout(function () {
        sd.style.opacity = '1';
        if (status) status.textContent = '最速下降：每步沿负梯度，在长椭圆山谷里来回弹跳——5 步还没到。';
      }, 600));
      // CG 两步
      for (var j = 1; j < cgSegs.length; j++) {
        (function (j) {
          timers.push(setTimeout(function () {
            cg.style.opacity = '1';
            cg.setAttribute('d', 'M ' + cgSegs.slice(0, j + 1).map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '));
            if (status) status.textContent = j === 1
              ? '共轭梯度第 1 步：沿第一个方向精确线搜索，到达该方向上的最低点——消掉一个误差分量。'
              : '共轭梯度第 2 步：沿与第一个方向 A-共轭的方向——正定 A 下 2 维问题 2 步精确收敛（n 步内收敛）。';
          }, 1900 + 900 * j));
        })(j);
      }
      timers.push(setTimeout(function () {
        if (status) status.textContent = '共轭方向 = 每步消掉一个方向的误差分量、互不干扰——n 维最多 n 步精确收敛，且每步只需一次 Ax 接口调用。';
      }, 1900 + 900 * cgSegs.length + 300));
    }
    play();
    var btn = document.querySelector('[data-replay="opt5"]');
    if (btn) btn.addEventListener('click', play);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-replay="opt5"]')) play();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
