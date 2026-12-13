(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const {element, icon, buildCard} = window.PortalUI;
  const source = window.PORTAL_DATA;
  if (!Array.isArray(source)) {
    $("status").textContent = "项目目录未加载，请从顶栏的主题分区进入。";
    return;
  }
  const {norm, groups, all} = window.PortalUI;
  const curated = [
    "insight-space/index.html", "silicon-notes/", "https://bbs.eetop.cn/",
    "https://bbs.21ic.com/", "https://www.analog-life.com/message/",
    "https://lossnotes.cc/CourseNotes/", "https://rt2innocence.net/", "https://icdesign1.com/"
  ];
  const additions = $("recentAdditions");
  const latest = Array.from(additions.querySelectorAll("a"), link => all.get(link.getAttribute("href"))).filter(Boolean);
  const sections = new Map([
    ["all", {title:"全部项目", items:Array.from(all.values())}],
    ["latest", {title:"最近收录", items:latest}],
    ["featured", {title:"精选入口", items:curated.map(key => all.get(key)).filter(Boolean)}],
    ...groups
  ]);

  const results = $("entries");
  const filters = $("filters");
  const select = $("category");
  const input = $("filter");
  const paging = $("paging");
  const sectionLink = $("sectionLink");
  const size = 9;
  let active = "all";
  let page = 1;
  function changePage(next) {
    page = next;
    render();
    const head = $("projects");
    head.scrollIntoView({block:"start",behavior:"instant"});
    results.querySelector("a")?.focus({preventScroll:true});
  }
  function pageButton(num, label, arrow) {
    const button = element("button","","" + num);
    button.type = "button";
    button.setAttribute("aria-label", label);
    if (arrow) button.replaceChildren(icon("arrow"));
    else if (num === page) button.setAttribute("aria-current","page");
    button.addEventListener("click", () => changePage(num));
    paging.append(button);
    return button;
  }
  function render() {
    const group = sections.get(active);
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    const matches = group.items.filter(item => terms.every(part => item.terms.includes(part)));
    const pages = Math.ceil(matches.length / size);
    const offset = (page - 1) * size;
    $("status").textContent = group.title + " · " + matches.length + " 个项目";
    const section = groups.has(active);
    sectionLink.href = section ? "portal/" + active + ".html" : "portal/search.html?q=" + encodeURIComponent(input.value.trim());
    sectionLink.replaceChildren(section ? "进入分区" : "全站搜索",icon("open"));
    for (const button of filters.children) {
      button.setAttribute("aria-pressed", String(button.dataset.group === active));
    }
    select.value = active;
    results.replaceChildren(...matches.slice(offset,offset + size).map(buildCard));
    if (!matches.length) {
      const empty = element("div", "no-results", "这个范围内没有匹配的项目。");
      const clear = element("button", "", "清除筛选，查看全部");
      clear.addEventListener("click", () => { input.value = ""; choose("all"); input.focus(); });
      empty.append(clear);
      results.append(empty);
    }
    document.dispatchEvent(new Event("portal:cards-rendered"));
    paging.replaceChildren();
    if (pages <= 1) return;
    pageButton(page - 1, "上一页", true).disabled = page <= 1;
    const start = Math.max(1, Math.min(page - 2, pages - 4));
    for (let n=start; n<=Math.min(pages,start+4); n++) pageButton(n,"第 " + n + " 页");
    pageButton(page + 1, "下一页", true).disabled = page >= pages;
  }
  function choose(id) {
    active = id;
    page = 1;
    render();
  }
  for (const [id, group] of sections) {
    const button = element("button", "", group.title);
    button.type = "button";
    button.dataset.group = id;
    button.prepend(icon(id));
    button.append(element("small","",String(group.items.length)));
    button.addEventListener("click", () => choose(id));
    filters.append(button);
    select.add(new Option(group.title + " (" + group.items.length + ")",id));
  }
  select.addEventListener("change", () => choose(select.value));
  input.addEventListener("input", event => { if (!event.isComposing) choose(active); });
  input.addEventListener("compositionend", () => choose(active));
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) results.querySelector("a")?.focus();
  });
  for (const anchor of document.querySelectorAll('a[href="#projects"]')) {
    anchor.addEventListener("click", () => { input.value = ""; choose("all"); });
  }
  render();
  additions.hidden = true;
})();
