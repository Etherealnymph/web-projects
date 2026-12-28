/* ============ Shared portal behavior: nav, theme, palette, message, search ============ */
(function(){
  const FORM_ID = "7fd10ed1b226ce28de8b72ec224c1932";
  const {all, entryURL, projectMark = () => null, norm} = window.PortalUI;
  const allCards = Array.from(all.values(), ({card, section, terms}) => ({
    ...card, section:section.id, sectionTitle:section.title, paletteText:terms
  }));

  /* ============ THEME ============ */
  (function(){
    let saved;
    try { saved = localStorage.getItem("portal:theme"); } catch {}
    const theme = document.documentElement.dataset.guanlan || saved || "dark";
    document.documentElement.setAttribute("data-theme", theme);
  })();
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      if (!document.documentElement.dataset.guanlan) try { localStorage.setItem("portal:theme", next); } catch {}
    });
  }

  // Keep the original launch instant across refreshes, time zones and suspended tabs.
  const uptime = document.getElementById("footerUptime");
  if (uptime) {
    const launched = Date.parse("2026-11-20T00:00:00+08:00");
    const fields = uptime.querySelectorAll(".uptime-num");
    let timer;
    function refreshUptime() {
      clearTimeout(timer);
      if (document.hidden) return;
      const now = Date.now();
      const seconds = Math.max(0, Math.floor((now - launched) / 1000));
      const values = [
        Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
        Math.floor(seconds / 60) % 60, seconds % 60
      ];
      fields.forEach((field, i) => {
        const value = String(values[i]).padStart(i === 0 ? 1 : 2, "0");
        if (field.textContent !== value) field.textContent = value;
      });
      timer = setTimeout(refreshUptime, 1000 - now % 1000);
    }
    refreshUptime();
    document.addEventListener("visibilitychange", refreshUptime);
    window.addEventListener("pageshow", refreshUptime);
  }

  /* ============ PIN / FAVORITES (cross-page via localStorage) ============ */
  const FAV_KEY = "portal:favorites";
  const RECENT_KEY = "portal:recent";
  // Resolve saved pre-split favorites against the current catalogue.
  const moved = new Map();
  for (const key of all.keys()) {
    if (/^\.\.\/web-(games|education|assets)\//.test(key)) {
      const oldKey = key.split("/").slice(2).join("/");
      moved.set(oldKey, key);
      moved.set("./" + oldKey, key);
    }
  }
  function readEntryList(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (!Array.isArray(value)) return [];
      const keys = value.filter(item => typeof item === "string").map(item => {
        if (item === "portal/downloads.html#inkrun") return "inkrun-online/index.html";
        const [file, hash] = item.split("#", 2);
        if (!Object.hasOwn(window.PORTAL_ROUTES, file)) return moved.get(item) || item;
        return window.PORTAL_ROUTES[file] + (hash ? "#" + hash : "");
      });
      return [...new Set(keys)];
    } catch {
      return [];
    }
  }
  let favorites = readEntryList(FAV_KEY);
  let recents = readEntryList(RECENT_KEY);

  function syncPinState() {
    document.querySelectorAll(".card").forEach(el => {
      const key = el.dataset.key;
      if (!key) return;
      el.dataset.pinned = favorites.includes(key) ? "true" : "false";
      el.querySelector(".pin-btn")?.setAttribute("aria-pressed", el.dataset.pinned);
    });
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
  }

  document.addEventListener("click", e => {
    const pinBtn = e.target.closest(".pin-btn");
    if (pinBtn) {
      e.preventDefault();
      e.stopPropagation();
      const card = pinBtn.closest(".card");
      const key = card.dataset.key;
      if (favorites.includes(key)) {
        favorites = favorites.filter(x => x !== key);
        showToast("已取消收藏", "info");
      } else {
        favorites.unshift(key);
        showToast("已加入收藏", "success");
      }
      try { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); }
      catch { showToast("浏览器禁止存储，收藏仅在当前页面有效", "error"); }
      syncPinState();
      renderShelves();
    }
  });

  function rememberEntry(key) {
    if (!key) return;
    recents = [key, ...recents.filter(x => x !== key)].slice(0, 8);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recents)); } catch {}
    renderShelves();
  }
  document.addEventListener("click", e => {
    const entry = e.target.closest(".entry");
    if (entry) rememberEntry(entry.closest(".card")?.dataset.key);
  });

  syncPinState();
  document.addEventListener("portal:cards-rendered", syncPinState);

  /* ============ ⌘K COMMAND PALETTE ============ */
  const paletteModal = document.getElementById("paletteModal");
  const paletteSearch = document.getElementById("paletteSearch");
  const paletteList = document.getElementById("paletteList");
  let paletteItems = [];
  let paletteActiveIdx = 0;

  function openPalette() {
    if (!paletteModal) return;
    paletteModal.classList.add("open");
    paletteSearch.value = "";
    renderPalette("");
    setTimeout(() => paletteSearch && paletteSearch.focus(), 30);
  }
  function closePalette() {
    paletteModal && paletteModal.classList.remove("open");
  }
  function renderPalette(query) {
    const terms = norm(query).split(/\s+/).filter(Boolean);
    paletteItems = allCards.filter(c => terms.every(s => c.paletteText.includes(s))).slice(0,30);
    paletteActiveIdx = 0;
    if (paletteItems.length === 0) {
      paletteList.innerHTML = '<div class="palette-empty">没有匹配的入口</div>';
      return;
    }
    paletteList.innerHTML = paletteItems.map((c, i) => `
      <div class="palette-item${i === 0 ? " active" : ""}" data-idx="${i}">
        ${projectMark(c, 28)?.outerHTML || `<div class="pi-icon">${escapeHtml(c.icon || "•")}</div>`}
        <div class="pi-text">
          <div class="pi-title">${escapeHtml(c.title)}</div>
          <div class="pi-meta">${escapeHtml(c.sectionTitle)} · ${escapeHtml(c.tag)}</div>
        </div>
        <div class="pi-arrow">↵</div>
      </div>
    `).join("");
    paletteList.querySelectorAll(".palette-item").forEach(el => {
      el.addEventListener("click", () => activatePaletteItem(parseInt(el.dataset.idx)));
      el.addEventListener("mouseenter", () => setPaletteActive(parseInt(el.dataset.idx)));
    });
  }
  function setPaletteActive(idx) {
    paletteActiveIdx = idx;
    paletteList && paletteList.querySelectorAll(".palette-item").forEach((el, i) => {
      el.classList.toggle("active", i === idx);
    });
    const active = paletteList && paletteList.querySelector(".palette-item.active");
    if (active) active.scrollIntoView({ block: "nearest" });
  }
  function activatePaletteItem(idx) {
    const c = paletteItems[idx];
    if (!c) return;
    closePalette();
    // Navigate. If external, open in new tab. Else if local, navigate within site.
    const e = c.entries && c.entries[0];
    if (!e) return;
    rememberEntry(e.href);
    if (e.target === "_blank") window.open(e.href, "_blank", "noopener,noreferrer");
    else location.href = entryURL(e);
  }
  if (paletteSearch) {
    paletteSearch.addEventListener("input", () => renderPalette(paletteSearch.value));
    paletteSearch.addEventListener("keydown", e => {
      if (e.isComposing) return;
      if (e.key === "ArrowDown") { e.preventDefault(); setPaletteActive(Math.min(paletteActiveIdx + 1, paletteItems.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setPaletteActive(Math.max(paletteActiveIdx - 1, 0)); }
      else if (e.key === "Enter") { e.preventDefault(); activatePaletteItem(paletteActiveIdx); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    });
  }
  const paletteBtn = document.getElementById("paletteButton");
  if (paletteBtn) paletteBtn.addEventListener("click", openPalette);
  document.getElementById("exitSearch")?.addEventListener("click", closePalette);
  paletteModal?.addEventListener("click", e => { if (e.target === paletteModal) closePalette(); });

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (msgModal?.classList.contains("open")) return;
      if (paletteModal && paletteModal.classList.contains("open")) closePalette();
      else openPalette();
    }
    if (e.key === "Escape") {
      paletteModal && paletteModal.classList.remove("open");
      const msgModal = document.getElementById("messageModal");
      msgModal && msgModal.classList.remove("open");
    }
  });

  /* ============ MESSAGE MODAL + FORMSUBMIT ============ */
  const msgModal = document.getElementById("messageModal");
  const msgFab = document.getElementById("messageFab");
  const msgClose = document.getElementById("messageClose");
  const msgForm = document.getElementById("messageForm");
  const formStatus = document.getElementById("formStatus");
  const msgSubmit = document.getElementById("messageSubmit");

  function messageSource() {
    const page = document.body.dataset.portal;
    const title = document.title.replace(/\s*·\s*观澜$/, "").trim();
    const section = page === "home" ? "首页" : page === "downloads" ? "下载中心"
      : page === "courses" && title.endsWith(" · 课程中心")
        ? "课程中心 / " + title.replace(/ · 课程中心$/, "") : title;
    // Read the active filter at submission, excluding icons, counters and search text.
    const active = document.querySelector('#filters [data-group][aria-pressed="true"], #tagFilters [data-tag][aria-pressed="true"]');
    const category = active && (active.dataset.group || active.dataset.tag) !== "all"
      ? Array.from(active.childNodes).find(node => node.nodeType === Node.TEXT_NODE)?.textContent.trim() : "";
    return ["观澜", section, category].filter(Boolean).join(" / ");
  }

  function openMessage() {
    if (!msgModal) return;
    msgModal.classList.add("open");
    setTimeout(() => msgForm?.elements.namedItem("name")?.focus(), 30);
  }
  function closeMessage() { msgModal && msgModal.classList.remove("open"); }
  if (msgFab) msgFab.addEventListener("click", openMessage);
  if (msgClose) msgClose.addEventListener("click", closeMessage);
  if (msgModal) msgModal.addEventListener("click", e => { if (e.target === msgModal) closeMessage(); });

  if (msgForm) {
    msgForm.addEventListener("submit", async e => {
      e.preventDefault();
      const fd = new FormData(msgForm);
      const name = fd.get("name").trim();
      const contact = fd.get("contact").trim();
      const message = (fd.get("message") || "").toString().trim();
      if (message.length < 5) {
        formStatus.textContent = "请写至少 5 个字的留言。";
        formStatus.className = "form-status error";
        return;
      }
      msgSubmit.disabled = true;
      msgSubmit.querySelector(".btn-label").textContent = "发送中…";
      formStatus.textContent = "正在发送…";
      formStatus.className = "form-status loading";
      try {
        const source = messageSource();
        const resp = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(FORM_ID), {
          method: "POST",
          referrerPolicy: "strict-origin",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            _subject: "[留言] " + source,
            "留言来源": source,
            ...(name && { name }),
            ...(contact && { contact }),
            message,
            _template: "table",
            _captcha: "false",
          }),
        });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const json = await resp.json().catch(() => ({}));
        if (String(json.success) !== "true") throw new Error("发送失败");
        msgForm.reset();
        formStatus.textContent = "留言已发送，我会尽快查看。";
        formStatus.className = "form-status success";
        showToast("留言已发送", "success");
        setTimeout(closeMessage, 1800);
      } catch {
        formStatus.textContent = "发送失败，请稍后重试。";
        formStatus.className = "form-status error";
        showToast("发送失败，请稍后重试", "error");
      } finally {
        msgSubmit.disabled = false;
        msgSubmit.querySelector(".btn-label").textContent = "发送留言";
      }
    });
  }

  /* ============ TOAST ============ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(text, kind) {
    if (!toastEl) return;
    toastEl.querySelector(".toast-text").textContent = text;
    toastEl.className = "toast" + (kind === "error" ? " error" : "");
    void toastEl.offsetWidth;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  const favoriteShelf = document.getElementById("favorite-shelf");
  const recentShelf = document.getElementById("recent-shelf");

  function renderShelf(el, keys, emptyMessage) {
    if (!el) return;
    const links = keys.map(key => {
      const card = all.get(key)?.card;
      const entry = card?.entries?.[0];
      if (!entry) return "";
      const target = entry.target === "_blank" ? ' target="_blank" rel="noopener noreferrer"' : "";
      const mark = projectMark(card, 16)?.outerHTML || `<span class="chip-icon">${escapeHtml(card.icon || "•")}</span>`;
      return `<a class="chip" href="${escapeHtml(entryURL(entry))}"${target}>${mark}${escapeHtml(card.title)}</a>`;
    }).join("");
    el.innerHTML = links || `<span class="shelf-empty">${emptyMessage}</span>`;
  }

  function renderShelves() {
    if (!favoriteShelf && !recentShelf) return;
    renderShelf(favoriteShelf, favorites, favoriteShelf?.dataset.empty || "悬停卡片点 ★ 收藏");
    renderShelf(recentShelf, recents, recentShelf?.dataset.empty || "点开任意入口后将出现在这里");
  }

  renderShelves();
  function restoreShelves() {
    favorites = readEntryList(FAV_KEY);
    recents = readEntryList(RECENT_KEY);
    syncPinState();
    renderShelves();
  }
  window.addEventListener("course-progress", restoreShelves);
  window.addEventListener("pageshow", event => { if (event.persisted) restoreShelves(); });
  window.addEventListener("storage", event => {
    if (event.key === FAV_KEY || event.key === RECENT_KEY || event.key === null) restoreShelves();
  });
})();
