// opt7-alm: 二次罚函数 vs 增广拉格朗日（PHR）外层迭代对比动画
// 上面板: min ½(x+2)² + σ/2(x-1)², σ=10^k；下面板: min ½(x+2)² + λ(x-1) + σ/2(x-1)², σ=5 固定, λ 每轮更新
(function () {
  function run() {
    var status = document.getElementById('opt7-status');
    var pc = document.getElementById('o7-pc');   // penalty curve
    var pd = document.getElementById('o7-pd');   // penalty dot
    var ac = document.getElementById('o7-ac');   // ALM curve
    var ad = document.getElementById('o7-ad');   // ALM dot
    if (!pc || !pd || !ac || !ad) return;
    var trP = [], trA = [];
    for (var i = 0; i < 5; i++) {
      trP.push(document.getElementById('o7-pt' + i));
      trA.push(document.getElementById('o7-at' + i));
    }
    var timers = [];
    // x 域 [-2.6, 1.6] -> [70, 600]
    function X(x) { return 70 + (x + 2.6) / 4.2 * 530; }
    function Y1(v) { var y = 210 - Math.min(v, 8.6) / 8.6 * 170; return y; }
    function Y2(v) { var y = 465 - Math.min(v, 8.6) / 8.6 * 170; return y; }
    // 迭代数据
    var sigmas = [1, 10, 100, 1000, 10000];
    var lam = [0, -2.5, -2.9167, -2.9861, -2.9977];
    var xP = sigmas.map(function (s) { return (s - 2) / (s + 1); });
    var xA = lam.map(function (l) { return (3 - l) / 6; });
    var SA = 5;
    function phiP(x, s) { return 0.5 * (x + 2) * (x + 2) + s / 2 * (x - 1) * (x - 1); }
    function phiA(x, l) { return 0.5 * (x + 2) * (x + 2) + l * (x - 1) + SA / 2 * (x - 1) * (x - 1); }
    function curve(fn, Y, arg) {
      var d = '';
      for (var x = -2.6; x <= 1.6001; x += 0.02) {
        var v = fn(x, arg);
        d += (d ? ' L ' : 'M ') + X(x).toFixed(1) + ' ' + Y(v).toFixed(1);
      }
      return d;
    }
    function fmt(v) { return v >= 0 ? v.toFixed(2) : v.toFixed(2); }
    var msgs = [
      '第 1 轮：σ=1，二次罚解 x=−0.50（离约束还远）；ALM σ=5、λ=0，解 x=0.50。',
      '第 2 轮：σ=10，罚解 x=0.727；ALM 更新 λ=−2.50，解跳到 x=0.917——对偶更新一步顶罚参数涨十倍。',
      '第 3 轮：σ=100，罚解 x=0.970，子问题曲率开始被罚项主导；ALM λ=−2.92，x=0.986。',
      '第 4 轮：σ=1000，罚解 x=0.997——条件数随 σ 爆炸（第 2 页动图的病态重现）；ALM λ=−2.99，x=0.998。',
      '第 5 轮：σ=10⁴ 才到 x=0.9998；ALM 固定 σ=5、靠 λ 更新同样达到 x≈1.000——罚参数管曲率、对偶管位置。',
      '结论：SUMT 逼近靠 σ→∞（子问题病态化），PHR 靠对偶更新——这就是增广拉格朗日"双驱动"的精髓。'
    ];
    function play() {
      timers.forEach(clearTimeout); timers = [];
      pc.setAttribute('d', curve(phiP, Y1, 1));
      ac.setAttribute('d', curve(phiA, Y2, 0));
      pd.setAttribute('cx', X(-2)); pd.setAttribute('cy', Y1(phiP(-2, 1)));
      ad.setAttribute('cx', X(-2)); ad.setAttribute('cy', Y2(phiA(-2, 0)));
      trP.forEach(function (c) { if (c) c.style.opacity = '0'; });
      trA.forEach(function (c) { if (c) c.style.opacity = '0'; });
      if (status) status.textContent = msgs[0];
      for (var k = 0; k < 5; k++) {
        (function (k) {
          timers.push(setTimeout(function () {
            pc.setAttribute('d', curve(phiP, Y1, sigmas[k]));
            pd.setAttribute('cx', X(xP[k]));
            pd.setAttribute('cy', Y1(phiP(xP[k], sigmas[k])));
            ac.setAttribute('d', curve(phiA, Y2, lam[k]));
            ad.setAttribute('cx', X(xA[k]));
            ad.setAttribute('cy', Y2(phiA(xA[k], lam[k])));
            if (k > 0) {
              if (trP[k - 1]) { trP[k - 1].setAttribute('cx', X(xP[k - 1])); trP[k - 1].setAttribute('cy', Y1(phiP(xP[k - 1], sigmas[k - 1]))); trP[k - 1].style.opacity = '1'; }
              if (trA[k - 1]) { trA[k - 1].setAttribute('cx', X(xA[k - 1])); trA[k - 1].setAttribute('cy', Y2(phiA(xA[k - 1], lam[k - 1]))); trA[k - 1].style.opacity = '1'; }
            }
            if (status) status.textContent = msgs[k + 1];
          }, 1200 * (k + 1)));
        })(k);
      }
    }
    play();
    var btn = document.querySelector('[data-replay="opt7"]');
    if (btn) btn.addEventListener('click', play);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-replay="opt7"]')) play();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
