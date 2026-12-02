/* ============ Shared portal behavior: nav, theme, palette, message, search ============ */
(function(){
  const catalogUrl = new URL("catalog.js", document.currentScript.src).href;
  const RECIPIENT_EMAIL = "2115487769@qq.com";
  let allCards;
  let catalogRequest;

  function loadCatalog() {
    if (!catalogRequest) {
      catalogRequest = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = catalogUrl;
        const fail = () => {
          script.remove();
          reject(new Error("Could not load portal catalog"));
        };
        script.onload = () => {
          if (Array.isArray(window.PORTAL_DATA)) resolve(window.PORTAL_DATA);
          else fail();
        };
        script.onerror = fail;
        document.head.appendChild(script);
      }).then(sections => {
        allCards = sections.flatMap(section => (section.cards || []).map(card => ({
          ...card,
          section: section.id,
          sectionTitle: section.title,
          paletteText: (card.search + " " + card.title).toLowerCase(),
          searchText: (card.search + " " + card.title + " " + card.desc + " " + card.tag).toLowerCase(),
        })));
        return allCards;
      }).catch(error => {
        catalogRequest = undefined;
        throw error;
      });
    }
    return catalogRequest;
  }

  /* ============ THEME ============ */
  (function(){
    const saved = localStorage.getItem("portal:theme");
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = saved || (sysDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  })();
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("portal:theme", next);
    });
  }

  /* ============ MOBILE DRAWER ============ */
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileOverlay = document.getElementById("mobileOverlay");
  function openDrawer() {
    mobileDrawer && mobileDrawer.classList.add("open");
    mobileOverlay && mobileOverlay.classList.add("open");
  }
  function closeDrawer() {
    mobileDrawer && mobileDrawer.classList.remove("open");
    mobileOverlay && mobileOverlay.classList.remove("open");
  }
  if (navToggle) navToggle.addEventListener("click", openDrawer);
  if (mobileOverlay) mobileOverlay.addEventListener("click", closeDrawer);

  /* ============ NAV SEARCH → search.html ============ */
  const navSearch = document.getElementById("navSearch");
  if (navSearch) {
    navSearch.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        const q = navSearch.value.trim();
        if (q) location.href = "search.html?q=" + encodeURIComponent(q);
      }
    });
  }

  /* ============ PIN / FAVORITES (cross-page via localStorage) ============ */
  const FAV_KEY = "portal:favorites";
  const RECENT_KEY = "portal:recent";
  function readEntryList(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value.filter(item => typeof item === "string") : [];
    } catch {
      return [];
    }
  }
  let favorites = readEntryList(FAV_KEY);
  let recents = readEntryList(RECENT_KEY);

  function cardKey(card) {
    const e = card.entries && card.entries[0];
    return e ? e.href : card.title;
  }
  function findCardByKey(key) {
    return allCards.find(c => cardKey(c) === key);
  }
  function syncPinState() {
    document.querySelectorAll(".card").forEach(el => {
      const key = el.dataset.key;
      if (!key) return;
      el.dataset.pinned = favorites.includes(key) ? "true" : "false";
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
      localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
      syncPinState();
      renderShelves();
    }
  });

  // Track entry clicks for "recent" - delegated
  document.addEventListener("click", e => {
    const entry = e.target.closest(".entry");
    if (!entry) return;
    const card = entry.closest(".card");
    if (!card) return;
    const key = card.dataset.key;
    if (!key) return;
    recents = [key, ...recents.filter(x => x !== key)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recents));
  });

  syncPinState();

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
    if (allCards) {
      renderPalette("");
    } else {
      paletteList.textContent = "正在加载项目目录…";
      loadCatalog().then(() => {
        if (paletteModal.classList.contains("open")) renderPalette(paletteSearch.value);
      }).catch(() => {
        paletteList.textContent = "项目目录加载失败，请重新打开搜索。";
      });
    }
    setTimeout(() => paletteSearch && paletteSearch.focus(), 30);
  }
  function closePalette() {
    paletteModal && paletteModal.classList.remove("open");
  }
  function renderPalette(query) {
    if (!allCards) return;
    const q = query.trim().toLowerCase();
    const list = q ? allCards.filter(c => c.paletteText.includes(q)) : allCards;
    paletteItems = list.slice(0, 30);
    paletteActiveIdx = 0;
    if (paletteItems.length === 0) {
      paletteList.innerHTML = '<div class="palette-empty">没有匹配的入口</div>';
      return;
    }
    paletteList.innerHTML = paletteItems.map((c, i) => `
      <div class="palette-item${i === 0 ? " active" : ""}" data-idx="${i}">
        <div class="pi-icon">${escapeHtml(c.icon || "•")}</div>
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
    if (e.target === "_blank") window.open(e.href, "_blank", "noopener,noreferrer");
    else location.href = e.href;
  }
  if (paletteSearch) {
    paletteSearch.addEventListener("input", () => renderPalette(paletteSearch.value));
    paletteSearch.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); setPaletteActive(Math.min(paletteActiveIdx + 1, paletteItems.length - 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setPaletteActive(Math.max(paletteActiveIdx - 1, 0)); }
      else if (e.key === "Enter") { e.preventDefault(); activatePaletteItem(paletteActiveIdx); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    });
  }
  const paletteBtn = document.getElementById("paletteButton");
  if (paletteBtn) paletteBtn.addEventListener("click", openPalette);

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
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

  function openMessage() {
    if (!msgModal) return;
    msgModal.classList.add("open");
    setTimeout(() => msgForm && msgForm.querySelector("input[name=name]").focus(), 30);
  }
  function closeMessage() { msgModal && msgModal.classList.remove("open"); }
  if (msgFab) msgFab.addEventListener("click", openMessage);
  if (msgClose) msgClose.addEventListener("click", closeMessage);
  if (msgModal) msgModal.addEventListener("click", e => { if (e.target === msgModal) closeMessage(); });

  if (msgForm) {
    msgForm.addEventListener("submit", async e => {
      e.preventDefault();
      const fd = new FormData(msgForm);
      const name = (fd.get("name") || "").toString().trim();
      const email = (fd.get("email") || "").toString().trim();
      const message = (fd.get("message") || "").toString().trim();
      if (!name || !message || message.length < 5) {
        formStatus.textContent = "请填写称呼，并写至少 5 个字的留言。";
        formStatus.className = "form-status error";
        return;
      }
      msgSubmit.disabled = true;
      msgSubmit.querySelector(".btn-label").textContent = "发送中…";
      formStatus.textContent = "正在发送…";
      formStatus.className = "form-status loading";
      try {
        const resp = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(RECIPIENT_EMAIL), {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            _subject: "[观澜·留言] 来自 " + name,
            name: name,
            email: email || "(未填写)",
            message: message,
            _template: "table",
            _captcha: "false",
          }),
        });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const json = await resp.json().catch(() => ({}));
        if (json.success === "false" || json.success === false) throw new Error(json.message || "发送失败");
        msgForm.reset();
        formStatus.textContent = "留言已发送，我会尽快查看。";
        formStatus.className = "form-status success";
        showToast("留言已发送至邮箱", "success");
        setTimeout(closeMessage, 1800);
      } catch (err) {
        console.error(err);
        formStatus.textContent = "发送失败：" + (err.message || "网络异常") + "。可换种网络再试，或直接邮件联系。";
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
      const card = findCardByKey(key);
      const entry = card?.entries?.[0];
      if (!entry) return "";
      const target = entry.target === "_blank" ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a class="chip" href="${escapeHtml(entry.href)}"${target}><span class="chip-icon">${escapeHtml(card.icon || "•")}</span>${escapeHtml(card.title)}</a>`;
    }).join("");
    el.innerHTML = links || `<span class="shelf-empty">${emptyMessage}</span>`;
  }

  async function renderShelves() {
    if (!favoriteShelf && !recentShelf) return;
    if (!allCards && (favorites.length || recents.length)) {
      try {
        await loadCatalog();
      } catch {
        const loadError = "项目目录加载失败，请刷新页面。";
        if (favorites.length) renderShelf(favoriteShelf, [], loadError);
        if (recents.length) renderShelf(recentShelf, [], loadError);
        return;
      }
    }
    renderShelf(favoriteShelf, favorites, "悬停卡片点 ★ 收藏");
    renderShelf(recentShelf, recents, "点开任意入口后将出现在这里");
  }

  renderShelves();
  function restoreShelves() {
    favorites = readEntryList(FAV_KEY);
    recents = readEntryList(RECENT_KEY);
    syncPinState();
    renderShelves();
  }
  window.addEventListener("course-progress", restoreShelves);
  window.addEventListener("storage", event => {
    if (event.key === FAV_KEY || event.key === RECENT_KEY || event.key === null) restoreShelves();
  });

  const input = document.getElementById("searchInput");
  if (!input) return;
  const params = new URLSearchParams(location.search);
  const results = document.getElementById("searchResults");
  const meta = document.getElementById("searchMeta");
  
  async function renderSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q){
      results.innerHTML = '<div class="search-empty">输入关键词开始搜索</div>';
      meta.textContent = "";
      return;
    }
    if (!allCards) {
      results.innerHTML = '<div class="search-empty">正在加载项目目录…</div>';
      meta.textContent = "";
      try {
        await loadCatalog();
      } catch {
        if (input.value.trim().toLowerCase() === q) {
          results.innerHTML = '<div class="search-empty">项目目录加载失败，请重新输入关键词。</div>';
        }
        return;
      }
      if (input.value.trim().toLowerCase() !== q) return;
    }
    const cards = allCards.filter(c => c.searchText.includes(q));
    meta.textContent = `找到 ${cards.length} 个匹配的入口`;
    if (cards.length === 0){
      results.innerHTML = '<div class="search-empty">没有找到匹配的入口，换个关键词试试。</div>';
      return;
    }
    results.innerHTML = cards.map(c => {
      const e = c.entries && c.entries[0];
      if (!e) return "";
      const extAttrs = e.target === "_blank" ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a class="feat-card" href="${escapeHtml(e.href)}"${extAttrs} style="text-decoration:none">
        <div class="fc-top"><div class="fc-icon">${escapeHtml(c.icon || "•")}</div><span class="fc-tag">${escapeHtml(c.sectionTitle)}</span></div>
        <div class="fc-title">${escapeHtml(c.title)}</div>
        <div class="fc-desc">${escapeHtml(c.desc)}</div>
        <div class="fc-link">${escapeHtml(e.span || e.href)} →</div>
      </a>`;
    }).join("");
  }
  
  const initial = params.get("q") || "";
  input.value = initial;
  renderSearch(initial);
  
  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const v = input.value;
      const url = new URL(location);
      if (v) url.searchParams.set("q", v);
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
      renderSearch(v);
    }, 120);
  });
})();
