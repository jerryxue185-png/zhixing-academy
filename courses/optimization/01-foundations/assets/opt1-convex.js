// opt1-convex: 凸性弦检验动画（圆盘=凸 / 月牙、豆形=非凸）
(function () {
  function run() {
    var svg = document.getElementById('opt1');
    var status = document.getElementById('opt1-status');
    if (!svg) return;
    var lines = [
      { el: document.getElementById('o1-c1'), convex: true },
      { el: document.getElementById('o1-c2'), convex: false },
      { el: document.getElementById('o1-c3'), convex: false }
    ];
    var frames = [];
    var phase = 900;
    // 三条弦依次出现
    lines.forEach(function (L, i) {
      frames.push({ at: i * phase, fn: function () {
        L.el.style.opacity = '1';
        if (status) status.textContent = i === 0
          ? '圆盘内的弦（绿色）完全留在集合里——任意两点连线不出界。'
          : i === 1
            ? '月牙的弦（红色）穿出了集合边界——非凸。'
            : '豆形的弦（红色）同样穿出——非凸。凸与非凸的全部区别就在这根弦上。';
      }});
    });
    frames.push({ at: 3 * phase, fn: function () {
      if (status) status.textContent = '圆盘内任意弦都留在集合内（绿色）；月牙与豆形存在穿出集合的弦（红色）——这就是凸与非凸的全部区别。';
    }});
    var timers = [];
    function play() {
      timers.forEach(clearTimeout); timers = [];
      lines.forEach(function (L) { L.el.style.opacity = '0'; });
      frames.forEach(function (f) { timers.push(setTimeout(f.fn, f.at)); });
    }
    play();
    var btn = document.querySelector('[data-replay="opt1"]');
    if (btn) btn.addEventListener('click', play);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-replay="opt1"]')) play();
    });
    if (status) {
      var st = { el: status, txt: status.textContent };
      status.textContent = st.txt;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
