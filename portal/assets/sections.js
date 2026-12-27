// Section and search pages both use the same catalog, link keys and cards as the homepage.
(() => {
  "use strict";
  const {element, buildCard, groups, all, norm} = window.PortalUI;
  const $ = id => document.getElementById(id);
  const page = document.body.dataset.portal;
  const search = page === "search";
  const input = $(search ? "searchInput" : "sectionSearch");
  const grid = $(search ? "searchResults" : "cardsGrid");
  const filters = $("tagFilters");
  if (page === "modules") {
    document.addEventListener("DOMContentLoaded",()=>{
      const glossary = document.querySelector(".course-glossary-launch");
      if (glossary) document.querySelector(".collection-head").append(glossary);
    });
  }
  const tags = new Map();
  const items = search ? Array.from(all.values()) : groups.get(page)?.items;
  if (!items) {
    $("searchMeta").textContent = "项目目录加载失败，请刷新页面。";
    return;
  }
  if (search) {
    for (const [id, group] of groups) tags.set(id, group.title);
  } else {
    for (const {card} of items) tags.set(card.tag, card.tag);
  }
  const covers = new Map([
    ["railvista/index.html", "../railvista/assets/cover.jpg"],
    ["breakwater/index.html", "../breakwater/assets/cover.webp"],
    ["skyarc/index.html", "../skyarc/assets/cover.webp"],
    ["signal-journey/index.html", "../signal-journey/assets/cover.jpg"],
    ["simquest/index.html", "../simquest/assets/cover.jpg"],
    ["starbloom/index.html", "../starbloom/preview.png"],
    ["field-drift/index.html", "assets/covers/field-drift-864.jpg"],
    ["lunar-descent/index.html", "../lunar-descent/media/preview.png"],
    ["riftwing/index.html", "../riftwing/media/battle.jpg"],
    ["emberfall/index.html", "assets/covers/emberfall-760.jpg"],
    ["island-command/index.html", "assets/covers/island-command-760.webp"],
    ["tide-rush/index.html", "assets/covers/tide-rush-760.webp"],
    ["neon-rush-3d/index.html", "assets/covers/neon-rush.jpg"]
  ]);
  if (page === "games") {
    items.sort((a,b) => Number(covers.has(b.key)) - Number(covers.has(a.key)));
  }
  const query = new URLSearchParams(location.search);
  let active = tags.has(query.get("tag")) ? query.get("tag") : "all";
  input.value = query.get("q") || "";
  function choose(tag) {
    active = tag;
    render(true);
  }
  for (const [key, title] of [["all","全部"], ...tags]) {
    const button = element("button","chip-filter",title);
    button.type = "button";
    button.dataset.tag = key;
    button.append(element("span","count"));
    button.addEventListener("click",()=>choose(key));
    filters.append(button);
  }
  const cards = new Map();
  function cardFor(item) {
    if (cards.has(item.key)) return cards.get(item.key);
    const node = buildCard(item);
    if (page === "games" && covers.has(item.key)) {
      const photo = element("div","game-shot");
      const img = element("img");
      img.src = covers.get(item.key);
      img.alt = "";
      img.decoding = "async";
      photo.append(img);
      node.prepend(photo);
    }
    cards.set(item.key,node);
    return node;
  }
  function render(updateURL) {
    const q = input.value.trim();
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const match = item => terms.every(s => item.terms.includes(s));
    const matches = items.filter(match);
    const buckets = new Map([["all",matches]]);
    for (const id of tags.keys()) {
      buckets.set(id,search ? groups.get(id).items.filter(match) : matches.filter(i=>i.card.tag===id));
    }
    for (const button of filters.children) {
      const key = button.dataset.tag;
      const count = buckets.get(key).length;
      button.querySelector(".count").textContent = count;
      button.classList.toggle("active",active===key);
      button.setAttribute("aria-pressed",String(active===key));
      button.disabled = !count && active!==key && key!=="all";
    }
    const visible = buckets.get(active);
    $("searchMeta").textContent = visible.length + " 个项目";
    $("emptyState").hidden = visible.length !== 0;
    grid.replaceChildren(...visible.map(cardFor));
    document.dispatchEvent(new Event("portal:cards-rendered"));
    if (updateURL) {
      const url = new URL(location.href);
      if (q) url.searchParams.set("q",q);
      else url.searchParams.delete("q");
      if (active !== "all") url.searchParams.set("tag",active);
      else url.searchParams.delete("tag");
      // file:// history rules differ by browser. Filtering also works without a URL update.
      try { history.replaceState(null,"",url); } catch {}
    }
  }
  input.addEventListener("input",event=>{ if (!event.isComposing) render(true); });
  input.addEventListener("compositionend",()=>render(true));
  input.addEventListener("keydown",event=>{
    if (event.key === "Enter" && !event.isComposing) grid.querySelector(".entry")?.focus();
  });
  $("resetFilter").addEventListener("click",()=>{
    input.value = "";
    choose("all");
    input.focus();
  });
  render(false);
  if (search && !matchMedia("(pointer:coarse)").matches) input.focus({preventScroll:true});
})();
