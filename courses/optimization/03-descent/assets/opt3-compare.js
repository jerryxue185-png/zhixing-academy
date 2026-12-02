// opt3-compare: 最速下降锯齿 vs 牛顿法直达（动画逐步画出路径）
(function () {
  function run() {
    var status = document.getElementById('opt3-status');
    var sd = document.getElementById('o3-sd');
    var nt = document.getElementById('o3-nt');
    var dot = document.getElementById('o3-dot');
    if (!sd || !nt) return;
    var timers = [];
    var sdPts = 'M 40 40 L 196 52 L 78 74 L 188 86 L 96 96 L 180 103 L 112 110';
    var ntPts = 'M 40 40 L 150 78 L 172 100';
    function play() {
      timers.forEach(clearTimeout); timers = [];
      sd.style.opacity = '0'; nt.style.opacity = '0'; if (dot) dot.style.opacity = '0';
      // 左：最速下降 7 段逐步
      var segs = [[40,40],[196,52],[78,74],[188,86],[96,96],[180,103],[112,110]];
      for (var i = 1; i < segs.length; i++) {
        (function (i) {
          timers.push(setTimeout(function () {
            sd.style.opacity = '1';
            sd.setAttribute('d', 'M ' + segs.slice(0, i + 1).map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '));
            if (status) status.textContent = '最速下降：每步沿负梯度垂直等高线，相邻两步近乎垂直——锯齿弹跳（第 ' + i + ' 步）。';
          }, 350 * i));
        })(i);
      }
      // 右：牛顿 2 段
      var ntSegs = [[40,40],[150,78],[172,100]];
      for (var j = 1; j < ntSegs.length; j++) {
        (function (j) {
          timers.push(setTimeout(function () {
            nt.style.opacity = '1';
            nt.setAttribute('d', 'M ' + ntSegs.slice(0, j + 1).map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '));
            if (dot) { dot.setAttribute('cx', ntSegs[j][0]); dot.setAttribute('cy', ntSegs[j][1]); dot.style.opacity = '1'; }
            if (status) status.textContent = '牛顿法：沿二次代理模型的最低点更新——2 步直达谷底，二次函数一步收敛。';
          }, 350 * segs.length + 500 * j));
        })(j);
      }
      timers.push(setTimeout(function () {
        if (status) status.textContent = '同一个山谷：最速下降 7 步锯齿，牛顿法 2 步直达——这就是利用曲率信息的威力（代价是每步要算 Hessian）。';
      }, 350 * segs.length + 500 * ntSegs.length + 400));
    }
    play();
    var btn = document.querySelector('[data-replay="opt3"]');
    if (btn) btn.addEventListener('click', play);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-replay="opt3"]')) play();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
