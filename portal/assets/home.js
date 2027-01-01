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
    "insight-space/index.html", "../web-education/silicon-notes/", "https://bbs.eetop.cn/",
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

  // Keep the first set as ordinary HTML so its links survive script-free use.
  const posters = document.querySelector(".promos");
  const nav = document.querySelector(".poster-nav");
  const pages = [
    [...posters.children],
    [
      ["FolioNest/index.html","FolioNest","阅读笔记","绿豆中文朗读、中英混读与手写批注","FolioNest/public/icon.svg","folio"],
      ["inkrun-online/index.html","InkRun","写作编程","Markdown 高亮、绿豆朗读和编程","portal/assets/covers/home/inkrun.webp","inkrun"],
      ["../web-education/hemt/index.html","晶圆工坊","第一人称实验","从更衣风淋到 GaN HEMT 测试","portal/assets/covers/home/hemt.webp","hemt"],
      ["humanbench/index.html","HumanBench","人脑算力测试","用 27 道大模型评测题考考自己","portal/assets/covers/home/humanbench.webp","humanbench"]
    ],
    [
      ["../web-education/field-drift/index.html","Field Drift","电磁场漫游","飞入 E、D、B、H 四种矢量场","portal/assets/covers/home/field-drift.webp"],
      ["OrbitPix/app/index.html","OrbitPix","影像工作室","从照片和视频提取文字","portal/assets/covers/home/orbitpix.webp","orbitpix"],
      ["ai-tools/index.html","AI 工具大全","智能助手","按用途找代码、创作和办公助手","portal/assets/covers/ai.webp","ai"]
    ],
    [
      ["../web-games/lunar-descent/index.html","近月点","登月救援","调整推力，驾驶登月舱着陆","portal/assets/covers/home/lunar-descent.webp"],
      ["../web-games/riftwing/index.html","Riftwing","星环空战","在行星环中追击敌机","portal/assets/covers/home/riftwing.webp"],
      ["../web-games/cellarium/index.html","Cellarium","生命游戏","并排比较两种细胞演化规则","portal/assets/covers/home/cellarium.webp"]
    ]
  ];
  function poster([key, name, label, detail, src, style]){
    const item = all.get(key);
    const node = pages[0][0].cloneNode(true);
    node.className = "card promo promo-" + (style || "photo");
    node.removeAttribute("data-rb-lit");
    node.removeAttribute("style");
    node.dataset.key = key;
    node.querySelector("a").href = key;
    node.querySelector("img").src = src;
    node.querySelector("h3").textContent = name;
    node.querySelector("p").textContent = detail;
    node.querySelector(".cover-tag").replaceChildren(icon(item.section.id)," "+label);
    node.querySelector(".pin-btn").setAttribute("aria-label","收藏 "+name);
    return node;
  }
  let current = 0;
  function flip(direction) {
    current = (current + direction + pages.length) % pages.length;
    const items = pages[current];
    if (Array.isArray(items[0])) pages[current] = items.map(poster);
    posters.classList.toggle("promos-five", pages[current].length === 5);
    posters.classList.toggle("promos-four", pages[current].length === 4);
    posters.replaceChildren(...pages[current]);
    nav.querySelector("span").textContent = (current+1)+" / "+pages.length;
    document.dispatchEvent(new Event("portal:cards-rendered"));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [...posters.children].forEach((card,index)=>card.animate([
        {opacity:.35,translate:(direction*30)+"px 0"},{opacity:1,translate:"0 0"}
      ],{duration:330,delay:index*45,fill:"backwards",easing:"cubic-bezier(.2,.7,.2,1)"}));
    }
  }
  nav.firstElementChild.addEventListener("click",()=>flip(-1));
  nav.lastElementChild.addEventListener("click",()=>flip(1));
  nav.hidden=false;
  let origin;
  posters.addEventListener("pointerdown",event=>{
    if (event.isPrimary && event.pointerType==="touch") origin = event.clientX;
  });
  posters.addEventListener("pointercancel",()=>{ origin=null; });
  posters.addEventListener("pointerup",event=>{
    if (origin == null || !event.isPrimary) return;
    const dx = event.clientX-origin;
    origin=null;
    if (Math.abs(dx)>56) {
      const suppress=event=>{event.preventDefault();event.stopPropagation()};
      posters.addEventListener("click",suppress,{capture:true,once:true});
      setTimeout(()=>posters.removeEventListener("click",suppress,true),350);
      flip(dx<0?1:-1);
    }
  });
})();
