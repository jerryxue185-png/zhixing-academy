// _shared/site.js — 全站行为层
// 1) 章节侧边目录（宽屏）  2) 全局导航面板：搜索 / 目录 / 历史 / 标签
// 3) 章节间键盘导航（← / →）与返回目录快捷键（Esc）
(function () {
  'use strict';

  /* ---------- 0. 站点根解析（索引等共享资源与 site.js 同目录） ---------- */
  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  var SHARED_BASE = null;
  try { SHARED_BASE = new URL('.', SCRIPT_SRC); } catch (e) { /* file:// 某些场景 fallback */ }
  var SITE_ROOT = null;
  try { SITE_ROOT = new URL('../', SCRIPT_SRC); } catch (e) {}
  // 索引内 URL 一律为“根相对”形式（/courses/...）；siteUrl() 换算为实际部署地址（支持子路径托管如 GitHub Pages）
  function siteUrl(u) {
    if (u == null) return u;
    u = String(u);
    if (SITE_ROOT) return new URL(u.replace(/^\/+/, ''), SITE_ROOT).href;
    return u;
  }
  // 当前页路径规范化：剥离部署前缀，得到与索引一致的 “/courses/...” 形式
  function herePath() {
    var p = location.pathname;
    if (SITE_ROOT && SITE_ROOT.pathname !== '/' && p.indexOf(SITE_ROOT.pathname) === 0) {
      p = p.slice(SITE_ROOT.pathname.length - 1);
    }
    return p || '/';
  }

  /* ---------- 0.5 KaTeX 公式渲染（页面含 formula-box 时按需加载本地副本） ---------- */
  (function loadKatex() {
    if (!document.querySelector('.formula-box, .eq-list, .has-math') || !SHARED_BASE) return;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = new URL('katex/katex.min.css', SHARED_BASE).href;
    document.head.appendChild(css);
    var s = document.createElement('script');
    s.src = new URL('katex/katex.min.js', SHARED_BASE).href;
    s.onload = function () {
      var ar = document.createElement('script');
      ar.src = new URL('katex/contrib/auto-render.min.js', SHARED_BASE).href;
      ar.onload = function () {
        if (!window.renderMathInElement) return;
        window.renderMathInElement(document.body, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false
        });
      };
      document.head.appendChild(ar);
    };
    document.head.appendChild(s);
  })();

  /* ---------- 1. 章节侧边目录（由页顶 nav.toc 生成，宽屏固定显示） ---------- */
  var toc = document.querySelector('nav.toc');
  if (toc) {
    var links = [].slice.call(toc.querySelectorAll('a'));
    var sections = links
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);
    if (sections.length) {
      var aside = document.createElement('aside');
      aside.className = 'side-toc';
      var st = document.createElement('div');
      st.className = 'st-title';
      st.textContent = '本讲目录';
      aside.appendChild(st);
      var sideLinks = links.map(function (a) {
        var l = document.createElement('a');
        l.href = a.getAttribute('href');
        l.textContent = a.textContent;
        aside.appendChild(l);
        return l;
      });
      document.body.appendChild(aside);

      var current = -1;
      function setActive(idx) {
        if (idx === current) return;
        current = idx;
        sideLinks.forEach(function (l, i) { l.classList.toggle('active', i === idx); });
      }
      function updateActive() {
        var mark = 140;
        var idx = -1;
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top <= mark) idx = i;
        }
        setActive(idx);
      }
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; updateActive(); });
      }, { passive: true });
      updateActive();
      // 侧边目录已就绪，移除页顶横向目录条（与正文错位且内容重复）
      toc.remove();
    }
  }

  /* ---------- 2. 浏览历史（localStorage，纯前端） ---------- */
  var HISTORY_KEY = 'site-history';
  function pageTitle(t) { return (t || '').split('|')[0].trim(); }
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') || []; } catch (e) { return []; }
  }
  function recordHistory() {
    try {
      var url = herePath();
      var list = loadHistory().filter(function (x) { return x.url !== url; });
      // 章节页（含 nav.toc）标记为文章，其余（首页/课程页/指引）为目录
      var kind = document.querySelector('nav.toc') ? 'chapter' : 'index';
      list.unshift({ url: url, title: pageTitle(document.title), t: Date.now(), kind: kind });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (e) { /* 隐私模式等场景静默 */ }
  }
  recordHistory();
  function ago(ts) {
    var s = Math.max(1, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return '刚刚';
    if (s < 3600) return Math.round(s / 60) + ' 分钟前';
    if (s < 86400) return Math.round(s / 3600) + ' 小时前';
    return Math.round(s / 86400) + ' 天前';
  }

  /* ---------- 3. 全局导航面板 ---------- */
  var INDEX = null, INDEX_LOADING = false, INDEX_WAITERS = [], INDEX_FAILED = false;
  function ensureIndex(cb) {
    if (INDEX) return cb(INDEX);
    INDEX_WAITERS.push(cb);
    if (INDEX_LOADING) return;
    INDEX_LOADING = true;
    var src = SHARED_BASE ? new URL('search-index.json', SHARED_BASE).href : '_shared/search-index.json';
    fetch(src).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      INDEX = j; INDEX_FAILED = false;
      INDEX_WAITERS.forEach(function (cb) { cb(INDEX); });
      INDEX_WAITERS = [];
    }).catch(function () {
      // 加载失败（离线 / file:// 受限）：允许下次打开面板时重试，历史仍可用
      INDEX_LOADING = false; INDEX_FAILED = true;
      var waiters = INDEX_WAITERS; INDEX_WAITERS = [];
      waiters.forEach(function (cb) { cb({ pages: [], tags: {} }); });
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  // 在原文上找所有命中区间（合并重叠），转义后用 <mark> 包裹——支持多词高亮
  function highlightMulti(text, words) {
    words = (words || []).map(function (w) { return String(w).toLowerCase(); }).filter(Boolean);
    if (!words.length) return esc(text);
    var lower = text.toLowerCase();
    var ranges = [];
    words.forEach(function (w) {
      var i = 0;
      while ((i = lower.indexOf(w, i)) >= 0) { ranges.push([i, i + w.length]); i += w.length; }
    });
    if (!ranges.length) return esc(text);
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]];
    for (var i = 1; i < ranges.length; i++) {
      var last = merged[merged.length - 1];
      if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]);
      else merged.push(ranges[i]);
    }
    var out = '', pos = 0;
    merged.forEach(function (r) {
      out += esc(text.slice(pos, r[0])) + '<mark>' + esc(text.slice(r[0], r[1])) + '</mark>';
      pos = r[1];
    });
    return out + esc(text.slice(pos));
  }
  function snippet(text, words, span) {
    span = span || 90;
    var lower = (text || '').toLowerCase(), i = -1;
    (words || []).forEach(function (w) {
      var t = lower.indexOf(w.toLowerCase());
      if (t >= 0 && (i < 0 || t < i)) i = t;
    });
    if (!text) return '';
    if (i < 0) return esc(text.slice(0, span * 2)) + (text.length > span * 2 ? '…' : '');
    var s = Math.max(0, i - span / 2);
    return (s > 0 ? '…' : '') + highlightMulti(text.slice(s, s + span * 2), words) + (s + span * 2 < text.length ? '…' : '');
  }

  function pageTagText(page) {
    return ((page.tags || []).concat(page.knowledge || [])).join(' ').toLowerCase();
  }

  function scoreSection(page, sec, words) {
    // 收录前提：每个词都必须在该小节自身（标题或正文）命中——
    // 保证结果条目里一定看得到关键词；页面级命中只作加分，不作为收录依据。
    var score = 0;
    var title = (sec.title || '').toLowerCase();
    var text = (sec.text || '').toLowerCase();
    var tags = pageTagText(page);
    var ptitle = (page.title || '').toLowerCase();
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var inTitle = title.indexOf(w) >= 0;
      var inText = text.indexOf(w) >= 0;
      if (!inTitle && !inText) return null; // 小节自身无此词 → 不收录
      var s = 0;
      if (inTitle) s += 10;
      if (inText) s += 3;
      if (tags.indexOf(w) >= 0) s += 6;
      if (ptitle.indexOf(w) >= 0) s += 3;
      score += s;
    }
    return { score: score };
  }

  function search(q, activeTags) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var hl = words.concat(activeTags.map(function (t) { return t.toLowerCase(); }));
    var out = [];
    INDEX.pages.forEach(function (page) {
      if (activeTags.length && !activeTags.every(function (t) { return pageTagText(page).indexOf(t.toLowerCase()) >= 0; })) return;
      // 目录页（课程页/首页/指引）不参与正文搜索：仅当标题或标签命中时才出现，
      // 避免搜索正文时混入"课程简介"等目录级结果。
      var indexPage = page.kind === 'index';
      var titleHit = words.length && words.every(function (w) {
        return pageTagText(page).indexOf(w) >= 0 || (page.title || '').toLowerCase().indexOf(w) >= 0 ||
          page.sections.some(function (s) { return (s.title || '').toLowerCase().indexOf(w) >= 0; });
      });
      page.sections.forEach(function (sec) {
        if (!words.length) {
          out.push({ page: page, sec: sec, score: 1, snip: snippet(sec.text, hl, 80) });
          return;
        }
        if (indexPage && !titleHit) return;
        var r = scoreSection(page, sec, words);
        if (r) out.push({ page: page, sec: sec, score: r.score, snip: snippet(sec.text, hl, 80) });
      });
    });
    // 文章优先、目录靠后；同类内按相关度排序
    out.sort(function (a, b) {
      var ka = a.page.kind === 'index' ? 1 : 0;
      var kb = b.page.kind === 'index' ? 1 : 0;
      if (ka !== kb) return ka - kb;
      return b.score - a.score;
    });
    return out.slice(0, 30);
  }

  var overlay = null, panelInput = null, panelBody = null, panelActive = null;
  var activeTags = [], selected = -1, currentResults = [];
  var HL_KEY = 'site-hl';

  // 当前面板的"高亮词"：查询词 + 选中的标签词
  function hlWords() {
    var w = (panelInput && panelInput.value || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    return w.concat(activeTags.map(function (t) { return t.toLowerCase(); }));
  }

  function buildPanel() {
    overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="nav-panel" role="dialog" aria-label="全站搜索与目录">' +
      '  <div class="np-search"><span class="np-icon">🔍</span><input type="text" placeholder="搜索全站内容…（标题 / 正文 / 标签）"><button class="np-esc" type="button">Esc</button></div>' +
      '  <div class="np-active" hidden></div>' +
      '  <div class="np-body"></div>' +
      '  <div class="np-foot">↑↓ 选择 · Enter 跳转 · Esc 关闭</div>' +
      '</div>';
    document.body.appendChild(overlay);
    panelInput = overlay.querySelector('input');
    panelBody = overlay.querySelector('.np-body');
    panelActive = overlay.querySelector('.np-active');
    overlay.querySelector('.np-esc').addEventListener('click', closePanel);
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) closePanel(); });
    panelInput.addEventListener('input', function () { selected = -1; render(); });
    // 点击结果前记录高亮词，落地页面据此高亮命中正文
    panelBody.addEventListener('click', function (e) {
      var item = e.target.closest && e.target.closest('.np-item[data-hl]');
      if (!item) return;
      try {
        var words = JSON.parse(item.getAttribute('data-hl'));
        if (words && words.length) sessionStorage.setItem(HL_KEY, JSON.stringify({ words: words }));
      } catch (err) { /* ignore */ }
    });
    // ↑↓ / Enter / Esc 由统一的 document keydown 处理器接管
  }

  function renderActiveTags() {
    if (!activeTags.length) { panelActive.hidden = true; return; }
    panelActive.hidden = false;
    panelActive.innerHTML = activeTags.map(function (t) {
      return '<span class="np-active-tag">' + esc(t) + '<button type="button" data-tag="' + esc(t) + '" aria-label="移除">×</button></span>';
    }).join('') + '<span class="np-active-hint">已选知识点：下面列出全站讲到它的地方，可与搜索词叠加</span>';
    [].slice.call(panelActive.querySelectorAll('button')).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-tag');
        var i = activeTags.indexOf(t);
        if (i >= 0) activeTags.splice(i, 1);
        selected = -1;
        render();
      });
    });
  }

  function resultItem(r, i) {
    // 章节小节 → 页面锚点；目录页卡片条目 → 直接跳章节页（sec.href）
    var href = siteUrl(r.sec.href || r.page.url) + (r.sec.id ? '#' + r.sec.id : '');
    var secTitle = r.sec.title ? r.sec.title : '章节页';
    var kindBadge = r.page.kind === 'index'
      ? '<span class="np-kind dir">📂 目录</span>'
      : '<span class="np-kind">📄 文章</span>';
    var words = hlWords();
    return '<a class="np-item' + (i === selected ? ' sel' : '') + '" data-i="' + i + '" data-hl="' + esc(JSON.stringify(words)) + '" href="' + esc(href) + '">' +
      '<div class="np-path">' + kindBadge + esc(r.page.course) + ' · ' + highlightMulti(r.page.title, words) + '</div>' +
      '<div class="np-title">' + highlightMulti(secTitle, words) + '</div>' +
      (r.snip ? '<div class="np-snip">' + r.snip + '</div>' : '') +
      '</a>';
  }

  function render() {
    ensureIndex(function (idx) {
      renderActiveTags();
      var q = panelInput.value.trim();
      currentResults = search(q, activeTags);
      if (q || activeTags.length) {
        selected = currentResults.length ? 0 : -1;
        var label = activeTags.length ? '包含「' + activeTags.join('、') + '」的内容' : '搜索结果';
        panelBody.innerHTML = currentResults.length
          ? '<div class="np-group">' + esc(label) + ' · ' + currentResults.length + ' 条</div>' + currentResults.map(resultItem).join('')
          : '<div class="np-empty">没有找到「' + esc(q || activeTags.join('、')) + '」相关内容。</div>';
      } else {
        var hist = loadHistory().slice(0, 6);
        var html = '';
        if (INDEX_FAILED && !idx.pages.length) {
          html += '<div class="np-empty">目录索引加载失败（离线或本地受限环境），浏览历史仍可用。</div>';
        }
        if (hist.length) {
          html += '<div class="np-group">最近浏览</div><div class="np-recent">' + hist.map(function (h, i) {
            var badge = h.kind === 'index' ? '<span class="np-kind dir">📂 目录</span>' : '<span class="np-kind">📄 文章</span>';
            return '<a class="np-item rec' + (i === selected ? ' sel' : '') + '" data-rec="' + esc(h.url) + '" href="' + esc(siteUrl(h.url)) + '">' +
              '<div class="np-title">' + badge + esc(h.title || h.url) + '</div><div class="np-path">' + ago(h.t) + '</div></a>';
          }).join('') + '</div>';
        }
        var groups = {};
        idx.pages.forEach(function (p) {
          if (!groups[p.course]) groups[p.course] = [];
          groups[p.course].push(p);
        });
        Object.keys(groups).forEach(function (g) {
          html += '<div class="np-group">' + esc(g) + ' · ' + groups[g].length + ' 页</div>';
          html += groups[g].map(function (p) {
            return '<a class="np-item' + ' " href="' + esc(siteUrl(p.url)) + '"><div class="np-title">' + esc(p.title) + '</div>' +
              (p.tags && p.tags.length ? '<div class="np-path">' + esc(p.tags.slice(0, 4).join(' · ')) + '</div>' : '') + '</a>';
          }).join('');
        });
        panelBody.innerHTML = html || '<div class="np-empty">索引为空。</div>';
      }
      [].slice.call(panelBody.querySelectorAll('.np-item')).forEach(function (a) {
        a.addEventListener('mousemove', function () { markSel(a); });
      });
    });
  }

  function allItems() { return [].slice.call(panelBody.querySelectorAll('.np-item')); }
  function markSel(el) {
    allItems().forEach(function (a) { a.classList.toggle('sel', a === el); });
    selected = allItems().indexOf(el);
    if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }
  function moveSel(d) {
    var items = allItems();
    if (!items.length) return;
    selected = (selected + d + items.length) % items.length;
    items.forEach(function (a, i) { a.classList.toggle('sel', i === selected); });
    items[selected].scrollIntoView({ block: 'nearest' });
  }
  function goSelected() {
    var items = allItems();
    if (selected >= 0 && items[selected]) { items[selected].click(); closePanel(); }
  }

  function openPanel(initialTags) {
    if (!overlay) buildPanel();
    overlay.hidden = false;
    overlay.classList.remove('closed');
    document.body.classList.add('np-lock');
    activeTags = (initialTags || []).slice();
    selected = -1;
    panelInput.value = '';
    render();
    setTimeout(function () { panelInput.focus(); }, 30);
  }
  function closePanel() {
    if (!overlay) return;
    overlay.hidden = true;
    overlay.classList.add('closed');
    document.body.classList.remove('np-lock');
  }
  function togglePanel() { if (overlay && !overlay.hidden) closePanel(); else openPanel(); }

  // 入口按钮：有面包屑的页面放面包屑右侧，否则用右下角浮动按钮
  function injectButton() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'np-open';
    btn.innerHTML = '🔍 搜索 / 目录 <kbd>Ctrl K</kbd>';
    btn.addEventListener('click', togglePanel);
    var crumb = document.querySelector('.crumb .container');
    if (crumb) { btn.classList.add('in-crumb'); crumb.appendChild(btn); }
    else { btn.classList.add('float'); document.body.appendChild(btn); }
  }
  injectButton();

  // 快捷键统一由文件末尾的 document keydown 处理器接管

  /* ---------- 3.5 首页常驻全站目录 ---------- */
  var treeEl = document.getElementById('site-tree');
  if (treeEl) {
    ensureIndex(function (idx) {
      var groups = {};
      idx.pages.forEach(function (p) {
        if (!groups[p.course]) groups[p.course] = [];
        groups[p.course].push(p);
      });
      var html = '';
      Object.keys(groups).forEach(function (g) {
        var items = groups[g].filter(function (p) {
          var depth = p.url.split('/').filter(Boolean).length;
          if (g === '站点导航') return p.url.indexOf('/courses/') !== 0; // 根目录页（如学习指引）
          return depth === 3; // 仅章节页（课程页已在上方课程墙卡片）
        });
        if (!items.length) return;
        html += '<div class="tree-group"><div class="tree-head">' + esc(g) + '</div><div class="tree-pages">' +
          items.map(function (p) {
            return '<a class="tree-item" href="' + esc(siteUrl(p.url)) + '">' + esc(p.title) + '</a>';
          }).join('') + '</div></div>';
      });
      treeEl.innerHTML = html || '<div class="np-empty">目录索引加载失败，请刷新重试。</div>';
    });
  }

  /* ---------- 3.6 从搜索面板跳转落地：正文高亮命中词 ---------- */
  function highlightPage(words) {
    var root = document.querySelector('main') || document.body;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|MARK|TEXTAREA)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        var lower = n.nodeValue.toLowerCase();
        for (var i = 0; i < words.length; i++) {
          if (lower.indexOf(words[i].toLowerCase()) >= 0) return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var count = 0;
    nodes.forEach(function (n) {
      if (count > 400) return; // 保险上限
      var text = n.nodeValue, lower = text.toLowerCase(), ranges = [];
      words.forEach(function (w) {
        var wl = w.toLowerCase(), i = 0;
        while ((i = lower.indexOf(wl, i)) >= 0) { ranges.push([i, i + wl.length]); i += wl.length; }
      });
      if (!ranges.length) return;
      ranges.sort(function (a, b) { return a[0] - b[0]; });
      var merged = [ranges[0]];
      for (var i = 1; i < ranges.length; i++) {
        var last = merged[merged.length - 1];
        if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]);
        else merged.push(ranges[i]);
      }
      var frag = document.createDocumentFragment(), pos = 0;
      merged.forEach(function (r) {
        if (r[0] > pos) frag.appendChild(document.createTextNode(text.slice(pos, r[0])));
        var mk = document.createElement('mark');
        mk.className = 'page-hl';
        mk.textContent = text.slice(r[0], r[1]);
        frag.appendChild(mk);
        pos = r[1];
        count++;
      });
      if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
      n.parentNode.replaceChild(frag, n);
    });
    return count;
  }
  function clearPageHl() {
    [].slice.call(document.querySelectorAll('mark.page-hl')).forEach(function (mk) {
      var p = mk.parentNode;
      if (!p) return;
      p.replaceChild(document.createTextNode(mk.textContent), mk);
      p.normalize();
    });
  }
  function showHlBar(words, count) {
    var bar = document.createElement('div');
    bar.className = 'hl-bar';
    bar.innerHTML = '高亮 ' + count + ' 处「' + esc(words.join(' / ')) + '」' +
      (count > 1 ? '<button type="button" data-act="next">下一处</button>' : '') +
      '<button type="button" data-act="clear">清除</button>';
    var marks = [].slice.call(document.querySelectorAll('mark.page-hl'));
    var cur = -1;
    function focusMark(m) {
      marks.forEach(function (x) { x.classList.toggle('cur', x === m); });
      m.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    bar.addEventListener('click', function (e) {
      var act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
      if (act === 'clear') {
        clearPageHl();
        bar.remove();
      } else if (act === 'next') {
        cur = (cur + 1) % marks.length;
        focusMark(marks[cur]);
      }
    });
    document.body.appendChild(bar);
    // 无锚点定位时，自动滚到第一处命中；有锚点则尊重锚点，但仍标记当前项
    if (location.hash && document.querySelector(location.hash)) {
      // 锚点小节定位由浏览器处理
    } else if (marks.length) {
      cur = 0;
      setTimeout(function () { focusMark(marks[0]); }, 250);
    }
  }
  (function runPageHighlight() {
    try {
      var hl = JSON.parse(sessionStorage.getItem(HL_KEY) || 'null');
      if (!hl || !hl.words || !hl.words.length) return;
      sessionStorage.removeItem(HL_KEY);
      var n = highlightPage(hl.words);
      if (n > 0) showHlBar(hl.words, n);
    } catch (e) { /* ignore */ }
  })();

  /* ---------- 3.7 章节页知识点标签：本讲涉及的概念 → 一键看全站哪里还讲到它 ---------- */
  (function injectKnowledgeTags() {
    var hero = document.querySelector('header.hero .container');
    if (!hero || !document.querySelector('nav.toc')) return; // 仅章节页
    ensureIndex(function (idx) {
      var page = null;
      idx.pages.forEach(function (p) {
        if (!page && p.url === herePath()) page = p;
      });
      if (!page || !page.knowledge || !page.knowledge.length) return;
      var row = document.createElement('div');
      row.className = 'kt-row';
      row.innerHTML = '<span class="kt-label">本讲知识点</span>' + page.knowledge.map(function (t) {
        return '<button type="button" class="kt-tag" data-tag="' + esc(t) + '" title="查看全站讲到「' + esc(t) + '」的地方">' + esc(t) + '</button>';
      }).join('');
      [].slice.call(row.querySelectorAll('.kt-tag')).forEach(function (b) {
        b.addEventListener('click', function () {
          openPanel([b.getAttribute('data-tag')]);
        });
      });
      hero.appendChild(row);
    });
  })();

  /* ---------- 4. 统一键盘处理：面板优先，其次页面导航 ---------- */
  document.addEventListener('keydown', function (e) {
    var panelOpen = overlay && !overlay.hidden;

    // —— 面板打开时：面板快捷键拥有最高优先级，页面导航键全部让路 ——
    if (panelOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closePanel(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); closePanel(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); return; }
      if (e.key === 'Enter') { e.preventDefault(); goSelected(); return; }
      return; // 其余按键不触发页面导航，避免误跳
    }

    // Ctrl/Cmd+K：任何焦点状态下都可打开面板
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault(); openPanel(); return;
    }

    // 文本输入焦点时不做页面级导航
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.repeat) return; // 按住不放只触发一次

    // /：快速唤起面板
    if (e.key === '/') { e.preventDefault(); openPanel(); return; }

    // Esc：返回课程目录（仅章节页有 nav-home-link）
    if (e.key === 'Escape') {
      var home = document.querySelector('a#nav-home-link, a#nav-home');
      if (home) { e.preventDefault(); location.href = home.getAttribute('href'); }
      return;
    }

    // ← / →：上一讲 / 下一讲
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      var sel = e.key === 'ArrowLeft'
        ? document.querySelector('a#nav-prev-link, a#nav-prev')
        : document.querySelector('a#nav-next-link, a#nav-next');
      if (sel) { e.preventDefault(); location.href = sel.getAttribute('href'); }
    }
  });

  /* ---------- 6. 导出：打印 / PDF 与整课 Markdown 下载 ---------- */
  (function injectExport() {
    // 章节页：面包屑右侧两枚按钮
    var crumb = document.querySelector('.crumb .container');
    if (crumb && document.querySelector('main')) {
      var wrap = document.createElement('span');
      wrap.className = 'export-btns';
      var printBtn = document.createElement('button');
      printBtn.type = 'button';
      printBtn.className = 'np-open export-print';
      printBtn.innerHTML = '🖨 打印 / PDF';
      printBtn.addEventListener('click', function () {
        // 有公式但 KaTeX 尚未渲染完成时稍等再打印
        if (document.querySelector('.katex') || !document.querySelector('.has-math')) { window.print(); return; }
        setTimeout(function () { window.print(); }, 800);
      });
      var a = document.createElement('a');
      a.className = 'np-open export-md';
      a.href = '../export.md';
      a.setAttribute('download', '');
      a.innerHTML = '⬇ 本课 Markdown';
      wrap.appendChild(printBtn); wrap.appendChild(a);
      crumb.appendChild(wrap);
      return;
    }
    // 课程目录页：hero 尾部注入导出区
    var hero = document.querySelector('.hero .container');
    if (hero && document.querySelector('.course-grid') && herePath().indexOf('/courses/') !== -1) {
      var bar = document.createElement('div');
      bar.className = 'badges export-bar';
      bar.style.marginTop = '10px';
      bar.innerHTML = '<a class="badge" href="./export.md" download>⬇ 整课 Markdown（含动图截图）</a>' +
                      '<a class="badge" href="./course-pdf.pdf" download>⬇ 整课 PDF（现成）</a>' +
                      '<a class="badge" href="./print.html" target="_blank" rel="noopener">🖨 打印整课 / 自定义导出</a>';
      hero.appendChild(bar);
    }
  })();
})();
