// Shared navigation, dialogs and cards. No network requests, also works on file://.
(() => {
  "use strict";
  const page = document.body.dataset.portal;
  const prefix = document.body.dataset.root || "";
  const home = page === "home";
  const $ = id => document.getElementById(id);
  function entryURL(entry) {
    const key = entry.href;
    if (/^(?:[a-z]+:|\/)/i.test(key)) return key;
    if (location.protocol === "file:" && entry.fileHelp) return prefix + "portal/local-services.html#" + entry.fileHelp;
    const file = location.protocol === "file:" && key.endsWith("/");
    return prefix + key + (file ? "index.html" : "");
  }
  function element(tag, cls, label) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label) node.textContent = label;
    return node;
  }
  function icon(id) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns,"svg");
    svg.setAttribute("class", "ico " + id);
    svg.setAttribute("aria-hidden","true");
    const use = document.createElementNS(ns,"use");
    use.setAttribute("href", "#i-" + id);
    svg.append(use);
    return svg;
  }
  function linkFor(entry, label, cls) {
    const a = element("a", cls, label);
    a.href = entryURL(entry);
    if (entry.target === "_blank") {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.append(icon("open"));
    }
    return a;
  }
  // Match the entry URL so the same project keeps its mark in every section.
  const marks = new Map([
    ["../web-assets/uestc-campus/index.html", "../web-assets/campus-ride/mark.svg"],
    ["../web-assets/zhuhai-no1/index.html", "../web-assets/campus-ride/mark.svg"],
    ["../web-assets/hust-coaster/index.html", "../web-assets/campus-ride/mark.svg"],
    ["../web-assets/uestc-shahe/index.html", "../web-assets/campus-ride/mark.svg"],
    ["../web-assets/zju-zijingang/index.html", "../web-assets/campus-ride/mark.svg"],
    ["../web-assets/zju-yuquan/index.html", "../web-assets/campus-ride/mark.svg"],
    ["../web-assets/virworld/paintings.html","../web-assets/virworld/handscroll.svg"],
    ["../web-assets/virworld/paintings.html?scroll=jiangshan", "../web-assets/virworld/handscroll.svg"],
    ["../web-assets/virworld/paintings.html?scroll=fuchun", "../web-assets/virworld/handscroll.svg"],
    ["../web-assets/virworld/paintings.html?scroll=luoshen", "../web-assets/virworld/handscroll.svg"],
    ["../web-assets/virworld/paintings.html?scroll=qingming", "../web-assets/virworld/handscroll.svg"],
    ["../web-games/railvista/index.html", "../web-games/railvista/assets/icon.svg"],
    ["../web-games/breakwater/index.html", "../web-games/breakwater/assets/icon.svg"],
    ["../web-games/skyarc/index.html", "../web-games/skyarc/assets/icon.svg"],
    ["../web-games/signal-journey/index.html", "../web-games/signal-journey/assets/icon.svg"],
    ["../web-games/simquest/index.html", "../web-games/simquest/assets/icon.svg"],
    ["insight-space/index.html", "insight-space/assets/icon.svg?v=book1"],
    ["OrbitPix/app/index.html", "OrbitPix/app/assets/icon-256.png"],
    ["FolioNest/index.html", "FolioNest/public/icon.svg"],
    ["inkrun-online/index.html", "inkrun-online/inkrun.svg"],
    ["portal/downloads.html#clipnest", "tools/ClipNest/web/mark.svg"],
    ["portal/downloads.html#layerpin", "portal/assets/downloads/layers.png"],
    ["../web-games/starbloom/index.html", "../web-games/starbloom/art/icon.svg"],
    ["../web-education/field-drift/index.html", "../web-education/field-drift/art/icon.svg"]
  ]);
  function projectMark(card, size) {
    const mark = marks.get(card.entries[0]?.href);
    if (!mark) return null;
    const image = element("img", "project-mark");
    image.src = prefix + mark;
    image.alt = "";
    image.width = image.height = size;
    return image;
  }
  function buildCard({card, section, key}) {
    const node = element("article", "card");
    node.dataset.key = key;
    node.dataset.tag = card.tag;
    node.dataset.section = section.id;
    const meta = element("div", "tile-meta", card.tag);
    meta.prepend(projectMark(card, 19) || icon(section.id));
    const pin = element("button", "pin-btn");
    pin.type = "button";
    pin.setAttribute("aria-label", "收藏" + card.title);
    pin.title = "收藏或取消收藏";
    pin.append(icon("save"));
    const title = element("h3");
    title.append(linkFor(card.entries[0], card.title, "entry"));
    node.append(meta, title, element("p", "", card.desc), pin);
    if (section.id === "sights") {
      const doors = element("nav", "campus-links");
      doors.setAttribute("aria-label", card.title + "的游览方式");
      for (const more of card.entries.slice(1)) doors.append(linkFor(more, more.label, "alt-entry"));
      node.append(doors);
    } else {
      for (const more of card.entries.slice(1)) node.append(linkFor(more, more.label, "alt-entry"));
    }
    return node;
  }

  const header = `<svg aria-hidden="true" class="symbols" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="portalInk" gradientUnits="userSpaceOnUse" x2="26.14" y2="21.39"><stop stop-color="#009AE4"/><stop offset=".5" stop-color="#6C78D2"/><stop offset="1" stop-color="#9F50A3"/></linearGradient></defs>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol>
  <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20.8 14A9.2 9.2 0 0 1 10 3.2 9.1 9.1 0 1 0 20.8 14Z"/></symbol>
  <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5m0-15.6-1.5 1.5M5.7 18.3l-1.5 1.5"/></symbol>
  <symbol id="i-message" viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 1-13 8l-5 1 1.2-5A9 9 0 1 1 21 12Z"/><path d="M8 12h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6"/></symbol>
  <symbol id="i-open" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></symbol>
  <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
  <symbol id="i-save" viewBox="0 0 24 24"><path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4-7 4Z"/></symbol>
  <symbol id="i-history" viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l4 2"/></symbol>
  <symbol id="i-all" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></symbol>
  <symbol id="i-latest" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></symbol>
  <symbol id="i-featured" viewBox="0 0 24 24"><path d="m12 2 3.1 6.4 7 .9-5.1 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5.1-5 7-.9Z"/></symbol>
  <symbol id="i-workbench" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/></symbol>
  <symbol id="i-personal-projects" viewBox="0 0 24 24"><path d="M4 4h9M4 9h5m-5 5h3m-3 6h15m1-16-2-2-8 9-1 4 4-1 8-9Z"/></symbol>
  <symbol id="i-learning-quiz" viewBox="0 0 24 24"><path d="m1 9 11-6 11 6-11 6ZM5 12v5q7 6 14 0v-5m3-2v7"/></symbol>
  <symbol id="i-checkin" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M9 15l2 2 4-4"/></symbol>
  <symbol id="i-forum" viewBox="0 0 24 24"><path d="M3 3h14v12H8l-5 4ZM17 9h4v13l-5-4h-5M7 7h6m-6 4h3"/></symbol>
  <symbol id="i-projects" viewBox="0 0 24 24"><path d="M9 3h6m-5 0v7L3.8 19A1.3 1.3 0 0 0 5 21h14q2 0 1-2l-6-9V3m-7 12h10"/></symbol>
  <symbol id="i-sights" viewBox="0 0 24 24"><path d="M12 22C9 18 4 14 4 9a8 8 0 1 1 16 0c0 5-5 9-8 13Z"/><circle cx="12" cy="9" r="3"/></symbol>
  <symbol id="i-games" viewBox="0 0 24 24"><path d="M8 5h8q4 0 5 6l1 6q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-6q1-6 5-6Z"/><path d="M6 10.5h4M8 8.5v4m7-1h.1M18 9h.1" stroke-width="2"/></symbol>
  <symbol id="i-books" viewBox="0 0 24 24"><path d="M12 6C9 4 6 4 2 4v15q6 0 10 2 4-2 10-2V4q-6 0-10 2Zm0 0v15"/></symbol>
  <symbol id="i-ai" viewBox="0 0 24 24"><path d="M10 4q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9Zm9-2v6m-3-3h6"/></symbol>
  <symbol id="i-eda" viewBox="0 0 24 24"><path d="M2 12h5l3-9 4 18 3-9h5"/></symbol>
  <symbol id="i-modules" viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12m9-5-9 5-9-5m4.5-2.5 9 5"/></symbol>
  <symbol id="i-download" viewBox="0 0 24 24"><path d="M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5"/></symbol>
  <symbol id="i-waves" viewBox="0 0 36 20"><path d="M1 7Q6 2 12 7t11 0T35 7M1 14q5-5 11 0t11 0t12 0" stroke-width="2.4"/></symbol>
</svg>
<a class="skip" href="#projects">跳到项目目录</a>
<header class="mast">
  <div class="wrap mast-inner">
    <a class="identity" href="#top" aria-label="观澜首页"><img src="portal/assets/guanlan.svg?v=sail" width="39" height="39" alt="">观澜</a>
    <nav class="main-nav" id="mainNav" aria-label="主导航">
      <a href="#top">首页</a>
      <details class="directory-menu">
        <summary>主题分区 <svg class="ico chevron" aria-hidden="true"><use href="#i-chevron"/></svg></summary>
        <div class="directory-links">
          <a class="whole" href="#projects"><svg class="ico all" aria-hidden="true"><use href="#i-all"/></svg> 全部项目 <svg class="ico arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
      </details>
      <a href="portal/games.html">游戏分区</a>
      <a href="../web-education/courses/index.html">课程中心</a>
      <a href="portal/downloads.html">下载中心</a>
      <a href="#desk">我的空间</a>
      <a class="subsite" href="https://etherealnymph.github.io/analogic/index.html" target="_blank" rel="noopener noreferrer" title="观澜模拟集成电路（新标签页）">AnalogIC<svg class="ico open" aria-hidden="true"><use href="#i-open"/></svg></a>
    </nav>
    <div class="utilities">
      <button type="button" id="paletteButton" aria-label="搜索全部项目" aria-haspopup="dialog"><svg class="ico search" aria-hidden="true"><use href="#i-search"/></svg> <span>搜索项目、课程、工具</span><kbd>Ctrl K</kbd></button>
      <button type="button" class="round" id="themeToggle" aria-label="切换明暗主题" title="切换明暗主题"><svg class="ico moon" aria-hidden="true"><use href="#i-moon"/></svg> <svg class="ico sun" aria-hidden="true"><use href="#i-sun"/></svg></button>
      <button type="button" class="round" id="messageFab" aria-label="给我留言" title="给我留言"><svg class="ico message" aria-hidden="true"><use href="#i-message"/></svg></button>
      <button type="button" class="round" id="openNav" aria-controls="mainNav" aria-expanded="false" aria-label="展开导航"><svg class="ico menu" aria-hidden="true"><use href="#i-menu"/></svg></button>
    </div>
  </div>
</header>`;
  const footer = `<footer>
  <div class="wrap bottom">
    <div class="footer-brand">
      <a class="identity" href="#top"><img src="portal/assets/guanlan.svg?v=sail" width="32" height="32" alt="">观澜</a>
      <span>实验与造物</span>
    </div>
    <span class="footer-uptime" id="footerUptime" role="timer" aria-live="off" title="自 2026-11-20 00:00:00（北京时间）起持续运行">
      <span>本站已运行</span>
      <span class="uptime-num" id="uptime-days">0</span> 天
      <span class="uptime-num" id="uptime-hours">00</span> 时
      <span class="uptime-num" id="uptime-mins">00</span> 分
      <span class="uptime-num" id="uptime-secs">00</span> 秒
    </span>
    <a href="portal/search.html">全站搜索</a>
    <button type="button" id="footerMessage">留言反馈</button>
    <a href="#top">回到顶部 <svg class="ico arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a>
  </div>
</footer>

<div class="modal-overlay" id="messageModal" role="dialog" aria-modal="true" aria-labelledby="msgTitle">
  <div class="modal">
    <div class="modal-head">
      <div>
        <h2 id="msgTitle">留言</h2>
        <div class="sub">欢迎写下你的想法、问题或合作意向。</div>
      </div>
      <button class="modal-close" id="messageClose" aria-label="关闭">×</button>
    </div>
    <div class="modal-body">
      <form id="messageForm" novalidate>
        <div class="form-row">
          <div class="form-field">
            <label for="messageName">称呼（选填）</label>
            <input id="messageName" type="text" name="name" maxlength="40" placeholder="如何称呼你">
          </div>
          <div class="form-field">
            <label for="messageContact">联系方式（选填）</label>
            <input id="messageContact" type="text" name="contact" maxlength="160" placeholder="邮箱、微信或 QQ 等">
          </div>
        </div>
        <div class="form-field">
          <label for="messageBody">留言内容<span class="req">*</span></label>
          <textarea id="messageBody" name="message" required minlength="5" maxlength="2000" placeholder="写下你想说的…"></textarea>
        </div>
        <p class="form-meta">如需回复，请留下联系方式。你填写的信息将通过 FormSubmit 转交站点管理员，不会在页面公开。</p>
        <button type="submit" class="btn-submit" id="messageSubmit"><span class="btn-label">发送留言</span></button>
        <p class="form-status" id="formStatus" role="status" aria-live="polite"></p>
      </form>
    </div>
  </div>
</div>


<div class="modal-overlay modal-palette-wrap" id="paletteModal" aria-label="快速搜索" role="dialog" aria-modal="true">
  <div class="modal modal-palette">
    <div class="palette-input-wrap">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <input type="text" id="paletteSearch" class="palette-input" aria-label="搜索项目" placeholder="搜索项目、课程、工具…" autocomplete="off">
    </div>
    <div class="palette-list" id="paletteList"></div>
    <div class="palette-foot">
      <span><kbd>↑</kbd> <kbd>↓</kbd> 选择 · <kbd>↵</kbd> 打开</span>
      <a href="portal/search.html">全站搜索 →</a><button id="exitSearch" type="button">关闭 <kbd>Esc</kbd></button>
    </div>
  </div>
</div>

<div class="toast" id="toast"><span class="toast-dot"></span><span class="toast-text"></span></div>`;

  const before = document.createElement("template");
  before.innerHTML = header;
  const after = document.createElement("template");
  after.innerHTML = footer;
  const links = before.content.querySelector(".directory-links");
  for (const group of window.PORTAL_DATA || []) {
    const link = element("a", "", group.title);
    link.href = "portal/" + group.id + ".html";
    link.prepend(icon(group.id));
    if (page === group.id) link.setAttribute("aria-current","page");
    links.insertBefore(link,links.lastElementChild);
  }
  for (const part of [before.content, after.content]) {
    for (const image of part.querySelectorAll("img")) image.src = prefix + image.getAttribute("src");
    for (const link of part.querySelectorAll("a[href]")) {
      const href = link.getAttribute("href");
      if (!home && link.classList.contains("skip")) {
        link.href = "#content";
        link.textContent = "跳到正文";
      } else if (href === "#top") {
        if (!home && link.closest(".mast, .identity")) link.href = prefix + "index.html";
      } else if (href.startsWith("#")) {
        if (!home) link.href = prefix + "index.html" + href;
      } else if (!href.startsWith("https://")) {
        link.href = prefix + href;
      }
    }
  }
  document.getElementById("portalStart").replaceWith(before.content);
  document.getElementById("portalEnd").replaceWith(after.content);
  const primary = $("mainNav").querySelectorAll(":scope > a");
  if (home) primary[0].setAttribute("aria-current","page");
  else if (page === "games") primary[1].setAttribute("aria-current","page");
  else if (page === "courses") primary[2].setAttribute("aria-current","page");
  else if (page === "downloads") primary[3].setAttribute("aria-current","page");
  else if (page !== "search") $("mainNav").querySelector("summary").classList.add("current");

  const source = window.PORTAL_DATA || [];
  const norm = value => value.normalize("NFKC").toLowerCase().trim();
  const all = new Map();
  const groups = new Map();
  for (const section of source) {
    const items = [];
    for (const card of section.cards) {
      const key = card.entries[0].href;
      const terms = norm([section.title, card.title, card.search, card.desc, card.tag,
        ...card.entries.flatMap(entry => [entry.href, entry.label])].join(" "));
      const item = {key, card, section, terms};
      items.push(item);
      const existing = all.get(key);
      if (existing) existing.terms += " " + terms;
      else all.set(key, {...item});
    }
    groups.set(section.id, {title:section.title, items});
  }
  window.PortalUI = {element, icon, projectMark, buildCard, entryURL, norm, groups, all};
  const nav = $("mainNav");
  const menu = nav.querySelector("details");
  const toggle = $("openNav");
  const mobile = matchMedia("(max-width:860px)");
  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "展开导航");
    menu.open = false;
  };
  toggle.addEventListener("click", () => {
    if (nav.classList.contains("is-open")) return closeNav();
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "收起导航");
  });
  mobile.addEventListener("change", closeNav);
  document.addEventListener("click", event => {
    if (toggle.contains(event.target)) return;
    if (!nav.contains(event.target) || event.target.closest("a")) closeNav();
  });
  document.addEventListener("focusin", event => {
    if (!nav.contains(event.target) && event.target !== toggle) closeNav();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    } else if (nav.classList.contains("is-open")) {
      closeNav();
      toggle.focus();
    }
  });
  $("footerMessage").addEventListener("click", () => $("messageFab").click());
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $("paletteButton").querySelector("kbd").textContent = "⌘ K";

  // Keep focus inside an open dialog, including when opened from Ctrl + K.
  let previous;
  const overlays = document.querySelectorAll(".modal-overlay");
  const dialogObserver = new MutationObserver(() => {
    const dialog = document.querySelector(".modal-overlay.open");
    if (dialog && !previous) {
      previous = document.activeElement;
      closeNav();
    }
    for (const el of document.querySelectorAll(".mast, main, footer")) el.inert = Boolean(dialog);
    if (!dialog && previous) {
      previous.focus({preventScroll:true});
      previous = null;
    }
  });
  for (const el of overlays) dialogObserver.observe(el, {attributes:true, attributeFilter:["class"]});

})();
