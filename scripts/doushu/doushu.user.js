// ==UserScript==
// @name         抖书 · 抖音会话模式
// @namespace    https://github.com/Liwncy/x-userscripts
// @version      0.6.1
// @description  将抖音网页版的作品、播放画面和已加载的评论整理为群聊消息。
// @match        https://www.douyin.com/*
// @match        https://live.douyin.com/*
// @run-at       document-start
// @noframes
// @grant        none
// @homepageURL  https://github.com/Liwncy/x-userscripts/tree/main/scripts/doushu
// @supportURL   https://github.com/Liwncy/x-userscripts/issues
// @updateURL    https://raw.githubusercontent.com/Liwncy/x-userscripts/main/scripts/doushu/doushu.user.js
// @downloadURL  https://raw.githubusercontent.com/Liwncy/x-userscripts/main/scripts/doushu/doushu.user.js
// ==/UserScript==

(() => {
  'use strict';

  // document-start 可能早于 <html>。解析器创建根节点后，在首次绘制前挂载。
  function start() {
    if (!document.documentElement) return;
    observer.disconnect();
    try { mount(); } catch (error) {
      document.getElementById('doushu-host')?.remove();
      console.error('[DouShu]', error);
    }
  }
  const observer = new MutationObserver(start);
  observer.observe(document, { childList: true });
  start();

  function mount() {
    if (document.getElementById('doushu-host')) return;
    const host = document.createElement('div');
    host.id = 'doushu-host';
    const root = host.attachShadow({ mode: 'open' });
    document.documentElement.append(host);
    const $ = selector => root.querySelector(selector);
    const key = 'doushu:enabled';
    const activeSelector = '[data-e2e="feed-active-video"],[data-e2e="feed-video"][data-active="true"]';
    const commentSelector = '[data-e2e="comment-item"]';
    const triggerSelector = '[data-e2e="feed-comment-icon"],[data-e2e="video-comment-icon"],[aria-label="评论"]';

    root.innerHTML = `
      <style>
        :host{all:initial;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none;font:14px/1.55 "Segoe UI","Microsoft YaHei",sans-serif;color:#1f2329}
        :host([active]){background:white;pointer-events:auto}#enter{pointer-events:auto}
        *{box-sizing:border-box}
        [hidden]{display:none!important}
        button,a{color:inherit;font:inherit;border:0;background:none;cursor:pointer;text-decoration:none;
          border-radius:7px;padding:7px 11px;text-align:left}
        button:hover,a:hover{background:#edf1f8}
        button:disabled{opacity:.4;cursor:default}
        #enter,main{position:fixed;z-index:2147483647}
        #enter{right:18px;bottom:64px;background:#285ce4;color:white;box-shadow:0 3px 14px #132d6433}
        main{outline:none;inset:0;background:#fff;display:grid;grid-template-columns:clamp(176px,16vw,228px) clamp(275px,25vw,360px) minmax(0,1fr);overscroll-behavior:none;
          --line:#e6e8ec;--muted:#818793;--soft:#f1f2f5;--hover:#e9ebf0;--rail:#dce4f2;--paper:white;--ink:#20242b;color:var(--ink)}
        main.dark{--line:#383c46;--muted:#a1a8b5;--soft:#30343b;--hover:#393f48;--rail:#202b3b;--paper:#22252b;--ink:#e2e5ea;background:var(--paper)}
        main button:hover,main a:hover{background:var(--hover)}
        aside,nav,section{display:flex;flex-direction:column;min-height:0;min-width:0}
        aside{background:var(--rail);padding:16px 10px;overflow:auto;gap:4px}
        aside button,aside a,.profile{display:flex;align-items:center;gap:12px;padding:10px 14px}
        .profile{padding:4px 8px 12px;justify-content:space-between;font-size:20px}
        .profile i{background:#416cb4;position:relative;font-size:14px}
        .profile i:after{content:'';position:absolute;right:-1px;bottom:0;background:#36b87b;border:2px solid var(--rail);width:8px;height:8px;border-radius:100%}
        svg{height:17px;width:17px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linejoin:round;stroke-linecap:round;flex:none}
        #find{background:#69789124;margin:0 6px 8px;justify-content:space-between;font-size:13px}
        #inbox{background:var(--paper);font-weight:600}
        #inbox svg{color:#316ee8}
        #settings{margin-top:auto}
        #options{border:1px solid var(--line);border-radius:10px;background:var(--paper);color:inherit;padding:18px;width:min(320px,90vw)}
        #options::backdrop{background:#101a3044}
        #options label,#options button{display:flex;gap:10px;align-items:center;margin-top:12px}
        #options form{display:flex;justify-content:flex-end}
        #menu{display:none}
        #notice{color:var(--muted);padding:32px 12px;text-align:center}
        #notice button{display:block;margin:14px auto;color:#397bef;background:var(--soft)}
        .tabs{position:sticky;top:0;background:var(--paper);z-index:1}
        #categories{display:flex;flex-wrap:wrap;padding:6px 10px;gap:3px}
        #categories:empty{display:none}
        #categories button{font-size:12px;padding:4px 8px}
        #categories [aria-pressed=true]{background:var(--soft);color:#397bef}
        nav{border-right:1px solid var(--line);overflow:auto}
        header,.tabs{display:flex;align-items:center;gap:6px;height:56px;flex:none;border-bottom:1px solid var(--line);padding:0 18px}
        .tabs{padding:0 12px}
        .tabs button,header button{font-size:13px;padding:5px 9px}
        .tabs button[aria-pressed=true]{background:var(--soft);font-weight:600}
        #reload,header div{margin-left:auto}
        #query{margin:8px 12px;padding:8px;border:1px solid #699bfa;border-radius:6px;background:var(--paper);color:inherit}
        nav a,article{display:flex;gap:10px;padding:11px 15px;align-items:center;border-radius:0}
        nav a[aria-current]{background:var(--hover)}
        nav a div{flex:1;min-width:0}
        nav small{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
        i{font:normal 600 14px/1 "Segoe UI",sans-serif;display:grid;place-items:center;flex:none;width:34px;height:34px;background:#4b81ed;color:white;border-radius:50%;overflow:hidden}
        i img{width:100%;height:100%;object-fit:cover}
        nav i{width:40px;height:40px}
        small,#status{display:block;color:var(--muted);font-size:12px;line-height:1.6}
        header{gap:10px;padding:0 20px}
        header strong{font-size:16px}
        header span{font-size:11px;border:1px solid var(--line);padding:1px 5px;border-radius:4px;color:var(--muted)}
        #stream{flex:1;overflow:auto;overscroll-behavior:contain;padding:14px 20px;scrollbar-width:thin}
        article{align-items:flex-start;padding:5px 0}
        article>div{min-width:0;max-width:min(520px,85%)}
        .bubble,p,.card{display:block;margin:2px 0 0;padding:9px 13px;border-radius:3px 10px 10px 10px;
          background:var(--soft);white-space:pre-wrap;overflow-wrap:anywhere;width:fit-content;max-width:100%}
        .bubble{white-space:normal}.bubble p{margin:0;padding:0;background:none}
        .card img,#screen{display:block;width:132px;height:76px;object-fit:cover;background:#17191d;border-radius:7px;margin-top:7px}
        #screen{padding:0;overflow:hidden;position:relative}
        #screen.large{width:auto;height:auto;max-width:100%}
        canvas{display:block;width:100%;height:100%;object-fit:contain}
        .large canvas{width:auto;height:auto;max-width:100%;max-height:46vh}
        #screen:not(.large):after,.preview:after{content:"▶";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#0008;color:white;padding:6px 10px;border-radius:50%}
        .preview{position:relative;display:block;width:fit-content}
        #tools{display:flex;margin-top:5px;flex-wrap:wrap}
        #tools button{font-size:12px;padding:4px 7px;color:var(--muted)}
        footer{margin:8px 14px 14px;border:1px solid var(--line);border-radius:10px;padding:9px 12px;display:flex;align-items:end;gap:8px;min-height:76px}
        #status{align-self:flex-start;flex:1}
        #reply{font-size:13px;color:white;background:#3370ff;padding:5px 12px}
        @media(max-width:960px){main{grid-template-columns:64px 242px minmax(0,1fr)}aside button,aside a{font-size:0;padding:12px;gap:0}#find{font-size:0;margin:0}.profile{padding:4px}.profile span{display:none}}
        @media(max-width:680px){main{grid-template-columns:1fr}aside,nav{display:none}#stream{padding:10px}header{padding:0 9px}
          #menu{display:block}main.open nav,main.open aside{display:flex;position:absolute;top:56px;bottom:0;z-index:2}
          main.open aside{left:0;width:64px}main.open nav{left:64px;right:0;background:var(--paper)}}
      </style>
      <button id="enter" hidden>会话模式</button>
      <main hidden>
        <aside>
          <a class="profile" href="https://www.douyin.com/user/self" title="我的 · 个人中心"><i>我</i></a>
          <button id="find" title="搜索">搜索 <span>Ctrl K</span></button>
          <button id="inbox" title="消息">消息</button>
          <button id="settings" title="设置">设置</button>
          <button id="exit" title="返回抖音 (Esc)">切换外观</button>
        </aside>
        <dialog id="options">
          <strong>会话设置</strong>
          <button id="theme">深色</button>
          <label><input type="checkbox" id="auto" checked>滚动到底部时加载更多</label>
          <form method="dialog"><button>完成</button></form>
        </dialog>
        <nav><div class="tabs"><button id="all" aria-pressed="true">消息</button><button id="recent">最近浏览</button><button id="reload" title="刷新">↻</button></div>
        <input id="query" hidden placeholder="搜索会话、作者或作品" aria-label="搜索"></nav>
        <section>
          <header><button id="menu">频道</button><i></i><strong></strong><span>群聊</span><div></div><button id="back" title="返回原页面">退出 · Esc</button></header>
          <div id="stream">
            <div id="notice" hidden><span></span><button id="native">切换到抖音原页</button></div>
            <article id="now" hidden><i></i><div><small></small><div class="bubble"><p></p>
              <button id="screen" title="展开或收起"><canvas></canvas></button>
              <div id="tools">
                <button id="prev">上一条</button><button id="next">下一条</button>
                <button id="play">播放</button><button id="sound">静音</button>
                <button id="comments">查看评论</button>
              </div>
            </div></div></article>
            <div id="messages"></div>
          </div>
          <footer><div id="status" role="status"></div><button id="reply">去原页写评论</button></footer>
        </section>
      </main>`;

    const canvas = $('canvas');
    const ctx = canvas.getContext('2d');
    let player, frame, timer, signature, page, panel, openedAt, switchHint;
    const text = node => node?.textContent.trim() || '';
    const status = message => { $('#status').textContent = message; };

    // 最近浏览只保留在当前页面的内存中。
    let recent = false;
    const historyItems = new Map();
    const feed = new Map();
    const stream = $('#stream');
    let channel = channelKey();
    let pending, lastLoad = 0, stalled = false;

    function channelKey(url = location) {
      if (url.hostname === 'live.douyin.com') return '/live';
      if (url.pathname === '/') return '/recommend';
      return url.pathname;
    }

    function isGallery() {
      return ['/jingxuan', '/vs', '/series', '/user/self'].includes(channelKey()) && !new URLSearchParams(location.search).has('modal_id');
    }

    function isFeed() {
      return ['/jingxuan', '/follow', '/recommend', '/friend'].includes(channelKey());
    }

    function hasReader() {
      return isFeed() || isGallery() || /^\/(video|lvdetail|series)\/\d+/.test(channelKey());
    }

    function remember(item) {
      const id = item.href?.match(/\/(?:video|note|lvdetail|series)\/(\d+)/)?.[1] ||
        (item.author + '\n' + item.title);
      const old = feed.get(id);
      if (!old) {
        feed.set(id, item);
        stalled = false;
        if (feed.size > 180) feed.delete(feed.keys().next().value);
      } else {
        if (!old.cover && item.cover) old.cover = item.cover;
        if (old.author === '作品分享') old.author = item.author;
      }
    }

    // 只读取原页已请求的推荐批次，不自行构造请求或修改原响应。
    function feedRequest(url) {
      try {
        const u = new URL(url, location.href);
        return !$('main').hidden && !isGallery() && isFeed() && u.origin === location.origin &&
          /^\/aweme\/v1\/web\/(?:tab\/)?(?:feed|follow\/feed|familiar\/feed|jingxuan\/feed)\/?$/.test(u.pathname);
      } catch { return false; }
    }

    function collect(data, route) {
      if ($('main').hidden || isGallery() || route !== channelKey() || !Array.isArray(data?.aweme_list)) return;
      resetChannel();
      for (const work of data.aweme_list) {
        if (!work || work.is_ads || !/^\d+$/.test(work.aweme_id) || (!work.video && !work.images)) continue;
        const type = work.images?.length ? 'note' : 'video';
        remember({
          title: work.desc || '打开作品',
          author: work.author?.nickname || '作品分享',
          href: location.origin + '/' + type + '/' + work.aweme_id,
          cover: work.video?.cover?.url_list?.[0] || work.images?.[0]?.url_list?.[0],
        });
      }
    }

    const fetchOriginal = window.fetch;
    window.fetch = function (...args) {
      const result = fetchOriginal.apply(this, args);
      const route = channelKey();
      if (feedRequest(args[0]?.url || args[0])) {
        result.then(response => response.clone().json())
          .then(data => collect(data, route)).catch(() => {});
      }
      return result;
    };
    const openOriginal = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
      const result = openOriginal.call(this, method, url, ...rest);
      if (feedRequest(url)) {
        const route = channelKey();
        this.addEventListener('loadend', () => {
          if (!feedRequest(this.responseURL)) return;
          try {
            collect(this.responseType === 'json' ? this.response : JSON.parse(this.responseText), route);
          } catch { /* 非 JSON 响应仍由原页处理。 */ }
        }, { once: true });
      }
      return result;
    };

    function resetChannel() {
      if (channel === channelKey()) return;
      channel = channelKey();
      feed.clear();
      pending = null;
      stalled = false;
      lastLoad = 0;
      stream.scrollTop = 0;
    }
    const query = $('#query');
    function filter() {
      const value = query.value.trim().toLowerCase();
      for (const node of root.querySelectorAll('nav a, #messages article')) {
        node.hidden = !node.textContent.toLowerCase().includes(value);
      }
    }
    function search() {
      if (matchMedia('(max-width:680px)').matches) $('main').classList.add('open');
      $('nav').scrollTop = 0;
      query.hidden = false;
      query.focus();
    }
    query.oninput = filter;
    query.onkeydown = event => {
      event.stopPropagation();
      if (event.key === 'Escape') {
        query.hidden = true;
        query.value = '';
        filter();
      }
    };
    window.addEventListener('keydown', event => {
      if (!$('main').hidden && event.ctrlKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        search();
      }
    }, true);
    $('#find').onclick = search;
    $('#reload').onclick = () => location.reload();
    function tab(value) {
      $('main').classList.remove('open');
      recent = value;
      panel = false;
      $('#all').setAttribute('aria-pressed', !recent);
      $('#recent').setAttribute('aria-pressed', recent);
      $('#stream').scrollTop = 0;
      refresh();
    }
    $('#recent').onclick = () => tab(true);
    $('#all').onclick = $('#inbox').onclick = () => tab(false);
    $('#menu').onclick = () => $('main').classList.toggle('open');
    $('#settings').onclick = () => $('#options').showModal();
    try { $('#auto').checked = sessionStorage.getItem('doushu:auto') !== '0'; } catch {}
    $('#auto').onchange = () => {
      try { sessionStorage.setItem('doushu:auto', $('#auto').checked ? '1' : '0'); } catch {}
    };
    $('#theme').onclick = () => {
      const dark = $('main').classList.toggle('dark');
      $('#theme').lastChild.textContent = dark ? '浅色' : '深色';
      try { sessionStorage.setItem('doushu:dark', String(dark)); } catch {}
    };

    function icon(path) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      const line = document.createElementNS(svg.namespaceURI, 'path');
      line.setAttribute('d', path);
      svg.append(line);
      return svg;
    }
    function channelList() {
      const channels = [
        ['精选', '/jingxuan', '抖音精选', '精选作品列表', '#229c85', 'M12 3l3 6 6 1-4.5 4.5 1 6L12 18l-5.5 2.5 1-6L3 10l6-1z'],
        ['推荐', '/', '推荐流', '推荐信息同步中', '#3478e8', 'M4 5h16v12H9l-5 4z'],
        ['AI抖音', '/aisearch', 'AI 抖音', '智能搜索', '#7165d8', 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'],
        ['关注', '/follow', '关注动态', '关注的创作者', '#da8654', 'M8 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M2 21q0-7 6-7t6 7M16 10h6m-3-3v6'],
        ['朋友', '/friend', '朋友', '朋友动态', '#427dbc', 'M8 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M2 21q0-7 6-7t6 7M16 5a4 4 0 0 1 0 7m0 2q6 0 6 7'],
        ['我的', '/user/self', '我的', '个人中心', '#5387a3', 'M12 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8M4 21q0-7 8-7t8 7'],
        ['直播', 'https://live.douyin.com/', '直播', '直播大厅', '#d45475', 'M2 6h14v12H2zM16 10l6-4v12l-6-4'],
        ['放映厅', '/vs', '放映厅', '电影、剧集与综艺', '#6558ad', 'M3 4h18v14H3zM8 21h8M10 8l5 3-5 3z'],
        ['短剧', '/series', '短剧', '短剧作品', '#bd724b', 'M4 3h16v18H4zM4 8h16M10 12l4 2-4 2z'],
        ['小游戏', '/microgame', '小游戏', '游戏中心', '#328c92', 'M7 6h10q4 0 5 11-1 4-6-2H8q-5 6-6 2Q3 6 7 6M6 10h4m-2-2v4m7-1h.1m2-2h.1'],
      ];
      for (const [name, path, title, note, color, shape] of channels) {
        const link = document.createElement('a');
        link.href = new URL(path, 'https://www.douyin.com/');
        link.dataset.name = name;
        link.innerHTML = '<i></i><div></div>';
        link.firstChild.style.background = color;
        link.firstChild.append(icon(shape));
        link.lastChild.textContent = title;
        link.lastChild.append(element('small', note));
        $('nav').append(link);
        if (name === '精选') {
          const categories = document.createElement('div');
          categories.id = 'categories';
          link.after(categories);
        }
        if (['我的', 'AI抖音'].includes(name)) {
          const shortcut = element('a', name === '我的' ? '个人中心' : title);
          shortcut.title = shortcut.textContent;
          shortcut.href = link.href;
          shortcut.dataset.name = name;
          shortcut.prepend(icon(shape));
          $('#settings').before(shortcut);
        }
      }
      $('#find').prepend(icon('M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14m5-2 6 6'));
      $('#inbox').prepend(icon(channels[1][5]));
      $('#settings').prepend(icon('M12 3v3m0 12v3M3 12h3m12 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 18a6 6 0 1 0 0-12 6 6 0 1 0 0 12M12 14a2 2 0 1 0 0-4 2 2 0 1 0 0 4'));
      $('#theme').prepend(icon('M20 15A9 9 0 0 1 9 3 9 9 0 1 0 20 15Z'));
      $('#exit').prepend(icon('M3 7h17l-4-4M21 17H4l4 4'));
      try { if (sessionStorage.getItem('doushu:dark') === 'true') $('#theme').click(); } catch {}
    }

    function syncLinks() {
      const links = [...document.querySelectorAll('a[href]')];
      for (const link of root.querySelectorAll('[data-name]')) {
        const native = links.find(a => a.origin === link.origin && text(a).replace(/\s/g, '') === link.dataset.name &&
          channelKey(a) === channelKey(link));
        if (native) link.href = native.href;
      }
      page = undefined;
    }

    function element(tag, value) {
      const el = document.createElement(tag);
      el.textContent = value;
      return el;
    }

    function currentPlayer() {
      const active = document.querySelector(activeSelector)?.querySelector('video');
      if (active instanceof HTMLVideoElement) return active;
      let best, score = 0;
      for (const video of document.querySelectorAll('video')) {
        const r = video.getBoundingClientRect();
        const width = Math.min(innerWidth, r.right) - Math.max(0, r.left);
        const height = Math.min(innerHeight, r.bottom) - Math.max(0, r.top);
        if (width < 120 || height < 120 || getComputedStyle(video).visibility === 'hidden') continue;
        const weight = width * height * (video.paused ? 1 : 2);
        if (weight > score) { best = video; score = weight; }
      }
      return best;
    }

    // 只绘制原播放器画面，声音、缓冲和播放状态均由原视频负责。
    function draw() {
      if (!player || $('main').hidden) return;
      if (player.readyState >= 2 && player.videoWidth) {
        const scale = Math.min(1, 960 / Math.max(player.videoWidth, player.videoHeight));
        const w = Math.round(player.videoWidth * scale);
        const h = Math.round(player.videoHeight * scale);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.drawImage(player, 0, 0, w, h);
      }
      if (!player.paused) frame = requestAnimationFrame(draw);
    }

    const cardSelector = 'li,[data-e2e*="card"],[data-e2e="video-item"],[data-aweme-id],[data-video-id]';
    let lastCard;
    let categoryKey;
    function syncCategories() {
      const bar = $('#categories');
      const nodes = channel === '/jingxuan' ? [...document.querySelectorAll(
        '[role="tablist"] [role="tab"],[data-e2e*="category"] button,[data-e2e*="category"] a'
      )].filter(node => node.getClientRects().length && text(node) && text(node).length <= 12 &&
        !node.closest('nav,aside,header,[data-e2e="comment-list"]')) : [];
      const next = JSON.stringify(nodes.map(node => [text(node), node.getAttribute('aria-selected')]));
      if (next === categoryKey) return;
      categoryKey = next;
      bar.replaceChildren(...nodes.map(node => {
        const button = element('button', text(node));
        button.setAttribute('aria-pressed', node.getAttribute('aria-selected') || 'false');
        button.onclick = () => {
          if (!node.isConnected) { categoryKey = undefined; syncCategories(); return; }
          feed.clear();
          pending = null;
          stalled = false;
          stream.scrollTop = 0;
          $('main').classList.remove('open');
          node.click();
          categoryKey = undefined;
        };
        return button;
      }));
    }

    function readGallery() {
      lastCard = null;
      const nodes = document.querySelectorAll(
        'a[href*="/video/"],a[href*="/note/"],a[href*="modal_id="],a[href*="/lvdetail/"],a[href*="/series/"],[data-aweme-id],[data-video-id]'
      );
      const seen = new Set();
      for (const node of nodes) {
        if (node.closest('aside,nav,[data-e2e="comment-list"]')) continue;
        const card = node.closest(cardSelector) || node;
        const link = node.matches('a[href]') ? node : node.querySelector('a[href*="/video/"],a[href*="/note/"],a[href*="modal_id="]');
        if (link && link.origin !== location.origin) continue;
        const path = link?.pathname.match(/^\/(video|note|lvdetail|series)\/(\d+)/);
        const id = path?.[2] || new URLSearchParams(link?.search).get('modal_id') ||
          card.dataset.awemeId || card.dataset.videoId;
        if (!/^\d+$/.test(id) || seen.has(id)) continue;
        const image = card.querySelector('img:not([class*="avatar"])');
        const description = card.querySelector('[data-e2e="video-desc"],[data-e2e="video-title"],[data-e2e="feed-desc"],h3');
        const title = text(description) || link?.title || image?.alt || text(link);
        if (!title && !image && !card.querySelector('video')) continue;
        const author = text(card.querySelector('[data-e2e="video-author"],a[href*="/user/"]')) ||
          (channel === '/vs' ? '放映厅' : channel === '/series' ? '短剧' : '');
        const cover = image?.dataset.src || image?.currentSrc || image?.src || card.querySelector('video')?.poster;
        const href = path ? link.href : location.origin + '/video/' + id;
        seen.add(id);
        lastCard = card;
        remember({ href, title: title || '打开作品', author: author || '作品分享', cover });
      }
      if (pending?.gallery && [...seen].some(id => !pending.ids.has(id))) pending = null;
      return [...feed.values()];
    }

    // 精选页由原生列表触发分页，不播放或切换卡片中的预览视频。
    function scrollGallery() {
      if (!lastCard?.isConnected) return;
      let container = lastCard.parentElement;
      while (container && container !== document.body) {
        if (/(auto|scroll|overlay)/.test(getComputedStyle(container).overflowY) &&
            container.scrollHeight > container.clientHeight) break;
        container = container.parentElement;
      }
      if (!container || container === document.body) container = document.scrollingElement;
      if (!container) return;
      pending = { gallery: true, ids: new Set(feed.keys()) };
      container.scrollTop = container.scrollHeight;
      if (container.scrollHeight <= container.clientHeight) pending = null;
    }

    function videos() {
      const items = new Map();
      // 滑动列表可能预挂相邻作品，没有独立的作品链接。
      for (const node of document.querySelectorAll('[data-e2e="feed-video"],[data-e2e="feed-active-video"]')) {
        const id = node.dataset.awemeId || node.dataset.videoId;
        if (!/^\d+$/.test(id)) continue;
        const title = text(node.querySelector('[data-e2e="video-desc"],[data-e2e="feed-desc"],h1'));
        if (!title) continue;
        items.set('/video/' + id, {
          title, href: location.origin + '/video/' + id,
          author: text(node.querySelector('[data-e2e="video-author"],[data-e2e="feed-author"],a[href*="/user/"]')) || '作品分享',
          cover: node.querySelector('video')?.poster || undefined,
        });
      }
      for (const a of document.querySelectorAll('a[href*="/video/"],a[href*="/note/"]')) {
        if (a.origin !== location.origin || !/^\/(video|note)\/\d+/.test(a.pathname)) continue;
        const img = a.querySelector('img');
        const title = a.title || img?.alt || text(a);
        if (!title && !img) continue;
        if (items.has(a.pathname)) continue;
        const author = text(a.closest('li,[data-e2e*="card"]')?.querySelector('a[href*="/user/"]'));
        items.set(a.pathname, { author: author || '作品分享', title: title || '打开作品',
          href: a.href, cover: img?.currentSrc || img?.src });
        if (items.size >= 60) break;
      }
      return [...items.values()];
    }

    function syncAuthors(items) {
      root.querySelectorAll('nav .author').forEach(node => node.remove());
      const seen = new Set();
      for (const { author, title, href } of items) {
        if (!href || ['作品分享', '放映厅', '短剧'].includes(author) || seen.has(author)) continue;
        seen.add(author);
        const link = document.createElement('a');
        link.href = href;
        link.className = 'author';
        const avatar = element('i', Array.from(author)[0]);
        avatar.style.background = ['#996dc7', '#459e91', '#7387d5', '#e48b55'][seen.size % 4];
        const label = element('div', author);
        label.append(element('small', title));
        link.append(avatar, label);
        $('nav').append(link);
        if (seen.size === 20) break;
      }
    }

    function render(items) {
      const next = JSON.stringify([panel, recent, items]);
      if (signature === next) return;
      signature = next;
      if (!panel && !recent) syncAuthors(items);
      $('#messages').replaceChildren(...items.map(({ author, title, href, cover }, index) => {
        const row = document.createElement('article');
        const icon = element('i', Array.from(author)[0]);
        icon.style.background = ['#7387d5', '#459e91', '#996dc7', '#e48b55'][index % 4];
        const body = document.createElement('div');
        body.append(element('small', author));
        const bubble = element(href ? 'a' : 'p', title);
        if (href) {
          bubble.href = href;
          bubble.className = 'card';
          if (cover && /^(https?:|blob:)/.test(cover)) {
            const img = document.createElement('img');
            img.loading = 'lazy';
            img.src = cover;
            img.alt = '';
            const preview = document.createElement('span');
            preview.className = 'preview';
            preview.append(img);
            bubble.append(preview);
          }
          else bubble.append(element('small', '打开作品 →'));
        }
        body.append(bubble);
        row.append(icon, body);
        return row;
      }));
    }

    function scope() {
      return player?.closest(activeSelector + ',[data-e2e="feed-video"],[data-e2e="video-detail"]') || document;
    }

    function readComments() {
      return [...document.querySelectorAll(commentSelector)].slice(0, 100).map(item => {
        const author = text(item.querySelector('a[href*="/user/"],[data-e2e="comment-user-name"]'));
        const content = item.querySelector('[data-e2e="comment-content"]');
        return { author: author || '群成员', title: text(content) || text(item).replace(author, '').trim() };
      }).filter(item => item.title);
    }

    function currentItem() {
      const area = scope();
      const local = area === document ? null : area;
      const id = local?.dataset.awemeId || local?.dataset.videoId ||
        local?.querySelector('a[href*="/video/"]')?.pathname.match(/^\/video\/(\d+)/)?.[1] ||
        new URLSearchParams(location.search).get('modal_id') || location.pathname.match(/^\/video\/(\d+)/)?.[1];
      const title = text($('#now p'));
      const author = text($('#now small'));
      const href = /^\d+$/.test(id) ? location.origin + '/video/' + id : undefined;
      return { title, author, href, cover: player.poster || undefined };
    }

    function loadMore() {
      if (!$('#auto').checked || (!isFeed() && !isGallery()) || pending || recent || panel || query.value ||
          $('main').hidden || $('#screen').classList.contains('large') ||
          Date.now() - lastLoad < 900 || stream.scrollHeight - stream.clientHeight - stream.scrollTop > 180) return;
      if (isGallery()) {
        lastLoad = Date.now();
        stalled = false;
        scrollGallery();
        return;
      }
      if (!player) return;
      lastLoad = Date.now();
      $('#messages').after($('#now'));
      pending = { player, src: player.currentSrc, title: text($('#now p')), url: location.href };
      stalled = false;
      switchVideo(false, true);
    }
    // 仅在用户主动向下浏览时推进，避免空列表或后台标签页连续切换视频。
    let top = 0;
    stream.addEventListener('scroll', () => {
      const down = stream.scrollTop > top;
      top = stream.scrollTop;
      if (down) loadMore();
    });
    stream.addEventListener('wheel', event => {
      if (event.deltaY > 0 && !event.ctrlKey) loadMore();
    }, { passive: true });
    let touchY;
    stream.addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
    stream.addEventListener('touchend', e => {
      if (touchY - e.changedTouches[0].clientY > 40) loadMore();
    });

    function refresh() {
      resetChannel();
      if (page !== location.href) openedAt = Date.now();
      const gallery = isGallery();
      const readable = hasReader();
      syncCategories();
      const next = gallery || !readable ? undefined : currentPlayer();
      if (next !== player || page !== location.href) {
        page = location.href;
        panel = false;
        cancelAnimationFrame(frame);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        player = next;
        draw();
        let name = hasReader() ? '作品讨论' : '抖音';
        for (const link of root.querySelectorAll('nav a[data-name]')) {
          const selected = channelKey(link) === channel;
          link.toggleAttribute('aria-current', selected);
          if (selected) name = link.lastChild.firstChild.textContent;
        }
        const selected = $('nav a[aria-current] i');
        $('header i').replaceWith(selected ? selected.cloneNode(true) : element('i', '群'));
        $('header strong').textContent = name;
        $('#screen').classList.remove('large');
      }
      $('#notice').hidden = true;
      $('#now').hidden = !player;
      for (const id of ['#play', '#sound', '#comments', '#reply', '#prev', '#next']) $(id).disabled = !player;
      if (player) {
        const area = scope();
        const author = text(area.querySelector('[data-e2e="video-author"],[data-e2e="feed-author"],a[href*="/user/"]')) || '视频分享';
        $('#now i').textContent = Array.from(author)[0];
        $('#now small').textContent = author;
        $('#now p').textContent = text(area.querySelector('[data-e2e="video-desc"],[data-e2e="feed-desc"],h1')) || '当前作品';
        $('#play').textContent = player.paused ? '播放' : '暂停';
        $('#sound').textContent = player.muted ? '取消静音' : '静音';
      }
      const current = player && currentItem();
      if (current) {
        const id = current.href || current.author + '\n' + current.title;
        if (!historyItems.has(id) && current.title !== '当前作品') {
          historyItems.set(id, current);
          if (historyItems.size > 30) historyItems.delete(historyItems.keys().next().value);
        }
        if (isFeed() && (current.href || current.title !== '当前作品')) {
          const match = !current.href && [...feed.values()].some(item => item.title === current.title);
          if (!match) remember(current);
        }
      }
      if (pending && player && (pending.gallery || pending.player !== player || pending.src !== player.currentSrc ||
          pending.url !== location.href || pending.title !== current.title)) pending = null;
      if (pending && Date.now() - lastLoad > 3500) {
        pending = null;
        stalled = true;
      }
      let items;
      if (recent) items = [...historyItems.values()].reverse();
      else if (!readable) items = [];
      else if (panel) items = readComments();
      else if (gallery) items = readGallery();
      else if (isFeed()) {
        for (const item of videos()) remember(item);
        items = [...feed.values()].filter(item => !current || (current.href && item.href
          ? new URL(item.href).pathname !== new URL(current.href).pathname
          : item.title !== current.title));
      } else items = videos();
      if ((gallery || !isFeed() || panel || recent) && $('#messages').previousElementSibling !== $('#now')) {
        $('#messages').before($('#now'));
      }
      render(items);
      filter();
      if (recent) {
        $('#now').hidden = true;
        $('#reply').disabled = true;
        status(items.length ? '当前页面的浏览记录' : '还没有浏览记录');
        return;
      }
      $('#comments').textContent = panel ? '返回作品' : '查看评论';
      $('#reply').hidden = gallery || !player;
      if (gallery && items.length) {
        const hint = !$('#auto').checked ? '已暂停自动加载' : pending ? '正在加载更多…' : stalled ? '暂无新增作品，可下滚重试' : '向下滚动加载更多';
        status(text($('header strong')) + ' · ' + items.length + ' 条作品 · ' + hint);
      } else if (panel) {
        status(items.length ? '已加载 ' + items.length + ' 条评论' : '尚未读取到评论，可返回抖音查看。');
      } else if (!items.length && !player) {
        const waiting = readable && Date.now() - openedAt < 6000;
        $('#notice').hidden = waiting;
        $('#notice span').textContent = readable
          ? '暂未读取到作品，将继续等待页面加载。'
          : text($('header strong')) + '暂不支持会话展示。';
        status(waiting ? '正在读取页面…' : '可切换频道或手动打开原页');
      } else if (pending || stalled) {
        status(stalled ? '原页未切换，可继续下滚重试或按 Esc 检查原页。' : '正在加载更多作品…');
      } else if (switchHint && switchHint.until > Date.now() && switchHint.player === player &&
        switchHint.url === location.href && switchHint.src === player?.currentSrc) {
        status('已请求切换。若画面未变，请尝试键盘 ↑ ↓ 或返回抖音切换。');
      } else {
        status(isFeed() && player && $('#auto').checked ? '已显示 ' + (items.length + 1) + ' 条作品 · 下滚继续浏览，展开视频时暂停加载' :
          player ? '点击画面展开或收起' : '点击作品进入讨论');
      }
    }

    let enabled = true;
    try { enabled = sessionStorage.getItem(key) !== '0'; } catch {}
    function setMode(on, save = true) {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      $('main').hidden = !on;
      $('#enter').hidden = on;
      host.toggleAttribute('active', on);
      if (save) {
        enabled = on;
        try { sessionStorage.setItem(key, on ? '1' : '0'); } catch {}
      }
      if (!on) {
        $('#options').close();
        $('main').classList.remove('open');
        pending = null;
        stalled = false;
        feed.clear();
        recent = false;
        $('#all').setAttribute('aria-pressed', 'true');
        $('#recent').setAttribute('aria-pressed', 'false');
        switchHint = undefined;
        player = page = signature = undefined;
        $('#messages').replaceChildren();
        canvas.width = 300;
        return;
      }
      openedAt = Date.now();
      refresh();
      timer = setInterval(refresh, 800);
      $('main').tabIndex = -1;
      $('main').focus({ preventScroll: true });
    }

    function showComments() {
      if (!document.querySelector(commentSelector)) {
        const trigger = scope().querySelector(triggerSelector) || document.querySelector(triggerSelector);
        if (trigger && trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
      }
    }

    function switchVideo(up, scrolling = false) {
      if (!player) return;
      panel = false;
      if (!scrolling) {
        $('#messages').before($('#now'));
        stream.scrollTop = 0;
      }
      switchHint = scrolling ? null : { player, url: location.href, src: player.currentSrc, until: Date.now() + 4000 };
      const button = document.querySelector(up
        ? '[data-e2e="video-switch-prev"],[aria-label="上一个视频"]'
        : '[data-e2e="video-switch-next"],[aria-label="下一个视频"]');
      if (button) button.click();
      else {
        const key = up ? 'ArrowUp' : 'ArrowDown';
        const keyCode = up ? 38 : 40;
        for (const type of ['keydown', 'keyup']) {
          player.dispatchEvent(new KeyboardEvent(type, {
            key, code: key, keyCode, which: keyCode, bubbles: true, cancelable: true,
          }));
        }
      }
      refresh();
    }
    $('#prev').onclick = () => switchVideo(true);
    $('#next').onclick = () => switchVideo(false);
    $('#comments').onclick = () => {
      panel = !panel;
      if (panel) showComments();
      refresh();
      if (panel) $('#messages').scrollIntoView({ block: 'start' });
      else $('#stream').scrollTop = 0;
    };
    $('#reply').onclick = () => {
      showComments();
      setMode(false);
    };
    $('#screen').onclick = () => {
      if ($('#screen').classList.toggle('large') && player?.paused) $('#play').click();
    };
    $('#play').onclick = async () => {
      if (!player) return;
      if (player.paused) {
        try { await player.play(); }
        catch { status('播放失败，请返回抖音检查播放器。'); return; }
      } else player.pause();
      if (!$('main').hidden) refresh();
    };
    $('#sound').onclick = () => {
      if (player) player.muted = !player.muted;
      refresh();
    };
    for (const event of ['playing', 'pause', 'seeked', 'loadeddata']) {
      document.addEventListener(event, e => {
        if (e.target === player) {
          cancelAnimationFrame(frame);
          draw();
        }
      }, true);
    }
    $('#native').onclick = $('#back').onclick = $('#exit').onclick = () => setMode(false);
    $('#enter').onclick = () => setMode(true);
    window.addEventListener('keydown', e => {
      if ($('#options').open) return;
      if (!$('main').hidden && e.key === 'Escape' && root.activeElement !== query) {
        e.stopImmediatePropagation();
        if ($('main').classList.contains('open')) {
          $('main').classList.remove('open');
          return;
        }
        setMode(false);
      }
    }, true);
    channelList();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncLinks, { once: true });
    else syncLinks();
    setMode(enabled, false);
    document.addEventListener('DOMContentLoaded', () => {
      if (!$('main').hidden) refresh();
    }, { once: true });
  }
})();
