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
    ["../web-assets/uestc-campus/index.html", "../../web-assets/uestc-campus/assets/cover.jpg"],
    ["../web-assets/zhuhai-no1/index.html", "../../web-assets/zhuhai-no1/assets/cover.jpg"],
    ["../web-assets/hust-coaster/index.html", "../../web-assets/hust-coaster/assets/cover.jpg"],
    ["../web-assets/uestc-shahe/index.html", "../../web-assets/uestc-shahe/assets/cover.jpg"],
    ["../web-assets/zju-zijingang/index.html", "../../web-assets/zju-zijingang/assets/cover.jpg"],
    ["../web-assets/zju-yuquan/index.html", "../../web-assets/zju-yuquan/assets/cover.jpg"],
    ["../web-assets/virworld/paintings.html?scroll=jiangshan", "../../web-assets/virworld/art/views/jiangshan.jpg"],
    ["../web-assets/virworld/paintings.html?scroll=fuchun", "../../web-assets/virworld/art/views/fuchun.jpg"],
    ["../web-assets/virworld/paintings.html?scroll=luoshen", "../../web-assets/virworld/art/views/luoshen.jpg"],
    ["../web-assets/virworld/paintings.html?scroll=qingming", "../../web-assets/virworld/art/views/qingming.jpg"],
    ["../web-games/mistport/index.html", "../../web-games/mistport/keyart.webp"],
    ["../web-games/frostblade/index.html", "../../web-games/frostblade/keyart.webp"],
    ["../web-games/cloudbanner/index.html", "../../web-games/cloudbanner/keyart.webp"],
    ["../web-games/railvista/index.html", "../../web-games/railvista/assets/cover.jpg"],
    ["../web-games/breakwater/index.html", "../../web-games/breakwater/assets/cover.webp"],
    ["../web-games/skyarc/index.html", "../../web-games/skyarc/assets/cover.webp"],
    ["../web-games/signal-journey/index.html", "../../web-games/signal-journey/assets/cover.jpg"],
    ["../web-games/simquest/index.html", "../../web-games/simquest/assets/cover.jpg"],
    ["../web-games/starbloom/index.html", "../../web-games/starbloom/preview.png"],
    ["../web-education/field-drift/index.html", "assets/covers/field-drift-864.jpg"],
    ["../web-games/lunar-descent/index.html", "../../web-games/lunar-descent/media/preview.png"],
    ["../web-games/riftwing/index.html", "../../web-games/riftwing/media/battle.jpg"],
    ["../web-games/emberfall/index.html", "assets/covers/emberfall-760.jpg"],
    ["../web-games/island-command/index.html", "assets/covers/island-command-760.webp"],
    ["../web-games/tide-rush/index.html", "assets/covers/tide-rush-760.webp"],
    ["../web-games/neon-rush-3d/index.html", "assets/covers/neon-rush.jpg"]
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
    if ((page === "games" || page === "sights") && covers.has(item.key)) {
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
    const walks = $("seasonWalks");
    if (walks) walks.hidden = terms.length > 0 || active !== "all";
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
