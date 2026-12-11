(() => {
  const root = document.documentElement;
  const siteRoot = new URL(".", document.currentScript.src);
  const key = "ciciec-theme";
  const modes = new Set(["system", "light", "dark"]);
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const page = new URL(window.location.href);
  const queryMode = page.searchParams.get(key);
  let storedMode;
  try { storedMode = localStorage.getItem(key); } catch {}
  let mode = modes.has(queryMode) ? queryMode : modes.has(storedMode) ? storedMode : "system";

  const apply = () => {
    root.dataset.ciciecTheme = mode === "system" ? (system.matches ? "dark" : "light") : mode;
  };
  apply();
  system.addEventListener("change", apply);

  document.addEventListener("DOMContentLoaded", () => {
    const control = document.createElement("label");
    const select = document.createElement("select");
    control.className = "ciciec-theme-control";
    control.append("主题", select);
    for (const [value, title] of [["system", "跟随系统"], ["light", "浅色"], ["dark", "深色"]]) {
      select.append(new Option(title, value));
    }
    select.value = mode;

    const pageLinks = [];
    if (siteRoot.protocol === "file:") {
      for (const link of document.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href");
        if (!href || href.startsWith("#")) continue;
        const url = new URL(href, page);
        if (url.protocol === "file:" && url.pathname.startsWith(siteRoot.pathname) &&
            url.pathname.toLowerCase().endsWith(".html")) {
          pageLinks.push([link, url]);
        }
      }
    }

    function applyToLinks() {
      for (const [link, url] of pageLinks) {
        url.searchParams.set(key, mode);
        link.href = url.href;
      }
    }

    select.addEventListener("change", () => {
      mode = select.value;
      try { localStorage.setItem(key, mode); } catch {}
      page.searchParams.set(key, mode);
      try { history.replaceState(null, "", page.href); } catch {}
      apply();
      applyToLinks();
    });
    window.addEventListener("storage", (event) => {
      if (siteRoot.protocol === "file:" || event.key !== key || !modes.has(event.newValue)) return;
      mode = event.newValue;
      select.value = mode;
      apply();
    });
    if (modes.has(queryMode) || modes.has(storedMode)) applyToLinks();
    document.body.append(control);
  }, { once: true });
})();
