(() => {
  const { catalog, render, base } = window.CourseCatalog;
  const progress = window.CourseProgress;
  const idPattern = /^[a-z][a-z0-9-]{0,47}$/;
  const chosen = document.body.dataset.section || new URLSearchParams(location.search).get("course");
  const sectionId = chosen && idPattern.test(chosen) ? chosen : "";
  const isDetail = document.body.hasAttribute("data-course-page");
  if (isDetail) document.querySelector("main").insertAdjacentHTML("beforeend", `
    <section class="course-block" id="course-tools-section" hidden>
      <h2>课程网页与实验</h2><ul class="course-links" id="course-tools"></ul>
    </section>
    <section class="course-block" id="course-ppt-section" hidden>
      <h2>课件 PPT</h2>
      <p>本地目录 <code id="ppt-path"></code></p>
      <ul class="course-links" id="course-ppt-list"></ul>
      <button type="button" id="material-refresh">刷新课件列表</button>
      <div id="course-management" hidden>
        <details>
          <summary>上传 PPT</summary>
          <form class="course-form" id="upload-ppt">
            <label>选择 .ppt 或 .pptx <input type="file" name="ppt" accept=".ppt,.pptx" required multiple></label>
            <button type="submit">上传到课程文件夹</button>
          </form>
        </details>
        <details>
          <summary>编辑补充词汇</summary>
          <form class="course-form" id="edit-terms">
            <label>每行一条，按「中文 | 英文或缩写 | 解释」填写
              <textarea name="terms" id="course-terms" rows="6"></textarea>
            </label>
            <button type="submit">保存词汇表</button>
          </form>
        </details>
      </div>
      <p id="material-status" role="status"></p>
      <p data-local-help hidden>新建课程、上传和编辑词汇可在本地课程服务中操作。运行 <code>python courses/serve.py</code> 后打开本地课程中心。</p>
    </section>
    <section class="course-block" id="all-terms"><h2>专业词汇查询表</h2><div id="glossary"></div></section>`);
  const status = document.querySelector("#material-status");
  const node = (tag, content) => {
    const element = document.createElement(tag);
    if (content !== undefined) element.textContent = content;
    return element;
  };
  const query = selector => document.querySelector(selector);
  const url = path => new URL(path, base);
  const pageUrl = id => url(Object.hasOwn(catalog, id) ? id + "/index.html" : "course.html?course=" + encodeURIComponent(id));
  const canTryLocal = location.protocol === "http:" && ["localhost", "127.0.0.1"].includes(location.hostname);
  let enabled = false;
  let busy = false;
  let refreshing = false;
  let stamp = "";
  let termsStamp = "";
  let materialEditorDirty = false;

  function row(title, summary, href) {
    const item = node("li");
    const link = node("a", title);
    link.href = href;
    item.append(link, node("p", summary));
    return item;
  }

  function showReviews() {
    const list = query("#today-review");
    if (!list) return;
    const records = Object.values(progress.read().reviews).filter(item => item.due <= progress.todayEnd())
      .sort((a, b) => a.due - b.due);
    list.replaceChildren(...records.map(item => row(item.title || "题目 " + item.pid,
      progress.sources[item.source][0] + " · " + item.topic + " · " + progress.grades[item.grade],
      progress.locationFor(item.source, item))));
    query("#today-count").textContent = records.length ? records.length + " 题" : "今天没有待复习的题目。";
  }

  function displayTerms(terms) {
    const signature = JSON.stringify(terms);
    if (signature === termsStamp) return;
    termsStamp = signature;
    render(query("#glossary"), terms);
  }

  function display(recordList) {
    const signature = JSON.stringify([enabled, recordList]);
    if (signature === stamp) return;
    stamp = signature;
    const local = new Map(recordList.filter(item => idPattern.test(item.id)).map(item => [item.id, item]));
    const management = query("#course-management");
    management.hidden = !enabled;
    query("[data-local-help]").hidden = enabled;
    if (!isDetail) {
      const cards = query("#course-sections");
      const collection = [...Object.keys(catalog), ...[...local.keys()].filter(id => !Object.hasOwn(catalog, id))];
      cards.replaceChildren(...collection.map(id => {
        const source = Object.hasOwn(catalog, id) ? catalog[id] : null;
        return row(source?.title || local.get(id).title, source?.summary || local.get(id).description, pageUrl(id));
      }));
      displayTerms([...Object.values(catalog).flatMap(course => course.terms), ...recordList.flatMap(item => item.terms)]);
      return;
    }

    const category = Object.hasOwn(catalog, sectionId) ? catalog[sectionId] : null;
    const info = local.get(sectionId);
    if (!category && !info) {
      query("h1").textContent = "找不到该课程";
      query("#course-summary").textContent = "可以返回课程中心查看已收录的课程。";
      query("#course-tools-section").hidden = true;
      query("#course-ppt-section").hidden = true;
      management.hidden = true;
      displayTerms([]);
      return;
    }
    query("#course-ppt-section").hidden = false;
    query("#course-tools-section").hidden = !category?.tools.length;
    query("h1").textContent = category?.title || info.title;
    document.title = query("h1").textContent + " · 课程中心";
    query("#course-summary").textContent = category?.summary || info.description;
    query("#course-tools").replaceChildren(...(category?.tools || []).map(([title, path, note]) =>
      row(title, note, url("../" + path))));
    const files = query("#course-ppt-list");
    files.replaceChildren();
    for (const file of info?.files || []) {
      if (!/^[^/\\]+\.pptx?$/i.test(file.name) || file.name.startsWith(".")) continue;
      const fileUrl = url("materials/" + sectionId + "/ppt/" + encodeURIComponent(file.name));
      const item = row(file.name, (file.bytes / 1024).toLocaleString("zh-CN", { maximumFractionDigits: 1 }) + " KB", fileUrl);
      item.firstElementChild.download = file.name;
      files.append(item);
    }
    if (!files.children.length) files.append(node("li", !info && location.protocol === "file:"
      ? "本地模式下，请打开课件文件夹查看 PPT。"
      : "这个课程还没有 PPT。"));
    query("#ppt-path").textContent = "courses/materials/" + sectionId + "/ppt/";
    const terms = info?.terms || [];
    displayTerms([...(category?.terms || []), ...terms]);
    if (!materialEditorDirty) query("#course-terms").value = terms.map(term => term.join(" | ")).join("\n");
    if (!info) management.hidden = true;
  }

  async function refreshCatalog() {
    if (refreshing) return;
    refreshing = true;
    try {
      if (canTryLocal) {
        try {
          const response = await fetch(url("api/catalog"), { cache: "no-store" });
          if (response.ok) {
            const data = await response.json();
            if (data.version === 1 && Array.isArray(data.courses)) {
              enabled = true;
              display(data.courses);
              return;
            }
          }
        } catch { /* Static publishing can still serve the file catalog. */ }
      }
      enabled = false;
      const response = await fetch(url("materials/catalog.json"), { cache: "no-cache" });
      display(response.ok ? (await response.json()).courses || [] : []);
    } catch {
      enabled = false;
      display([]);
      if (status) status.textContent = "未能读取课件目录。请通过课程服务打开，或查看本地文件夹。";
    } finally {
      refreshing = false;
    }
  }

  function termsFrom(field) {
    return field.value.split(/\r?\n/).filter(line => line.trim()).map(line => {
      const fields = line.split("|").map(value => value.trim());
      if (fields.length !== 3 || fields.some(value => !value))
        throw new Error("每行需要填写中文、英文或缩写、解释，并用竖线分隔。");
      return fields;
    });
  }

  async function post(path, body, contentType = "application/json") {
    const response = await fetch(url(path), { method: "POST", headers: {
      "Content-Type": contentType, "X-Course-Workspace": "1",
    }, body });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "保存失败。");
    return result;
  }

  function bindForm(form, handle) {
    form?.addEventListener("submit", async event => {
      event.preventDefault();
      if (!enabled || busy) return;
      busy = true;
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      status.textContent = "正在保存…";
      try { status.textContent = await handle(form); }
      catch (error) {
        status.textContent = error.message || "无法写入课程目录。";
        if (error.uploaded) await refreshCatalog();
      }
      finally {
        submit.disabled = false;
        busy = false;
      }
    });
  }

  bindForm(query("#new-course"), async form => {
    const values = new FormData(form);
    const course = { title: values.get("title"), id: values.get("id"), description: values.get("description"),
      terms: termsFrom(form.elements.terms) };
    await post("api/courses", JSON.stringify(course));
    form.reset();
    await refreshCatalog();
    return "已创建「" + course.title + "」和 PPT 文件夹。";
  });
  bindForm(query("#upload-ppt"), async form => {
    const picker = form.elements.ppt;
    const sent = [];
    for (const file of picker.files) {
      try {
        const params = new URLSearchParams({ course: sectionId, file: file.name });
        await post("api/ppt?" + params, file, "application/octet-stream");
        sent.push(file.name);
      } catch (error) {
        if (sent.length) {
          error.message = "已上传 " + sent.length + " 个。随后失败：" + error.message;
          error.uploaded = true;
        }
        throw error;
      }
    }
    form.reset();
    await refreshCatalog();
    return "已上传 " + sent.length + " 个课件。";
  });
  query("#course-terms")?.addEventListener("input", () => { materialEditorDirty = true; });
  bindForm(query("#edit-terms"), async form => {
    const terms = termsFrom(form.elements.terms);
    await post("api/glossary", JSON.stringify({ id: sectionId, terms }));
    materialEditorDirty = false;
    await refreshCatalog();
    return "专业词汇表已保存。";
  });

  const refreshButton = query("#material-refresh");
  if (refreshButton && location.protocol === "file:") {
    const folder = node("a", "打开课件文件夹 ↗");
    folder.id = "material-folder";
    folder.href = url("materials/" + sectionId + "/ppt/");
    folder.target = "_blank";
    folder.rel = "noopener";
    refreshButton.replaceWith(folder);
  } else {
    refreshButton?.addEventListener("click", refreshCatalog);
  }
  window.addEventListener("course-progress", showReviews);
  window.addEventListener("storage", showReviews);
  showReviews();
  if (!isDetail || location.protocol === "file:" || Object.hasOwn(catalog, sectionId)) display([]);
  // The offline hub already has its built-in courses and glossary. A file://
  // document cannot fetch the optional JSON catalog in Chrome or Edge.
  if (location.protocol !== "file:") refreshCatalog();
  if (canTryLocal) setInterval(() => { if (!document.hidden && enabled && !busy) refreshCatalog(); }, 4000);
})();

// React Bits #226 DotGrid, rendered as a small signal trace in Canvas 2D.
// Copyright (c) 2026 David Haz. See ../portal/assets/React-Bits-LICENSE.md.
(() => {
  const hero = document.querySelector('[data-course-page] .course-hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  hero.append(canvas);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const smootherstep = t => t*t*t*(t*(t*6-15)+10);
  const phase = (document.body.dataset.section || '').length * .45;
  let frame = 0, cursor;
  function draw() {
    frame = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2,devicePixelRatio);
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = getComputedStyle(hero).getPropertyValue('--tone').trim();
    for (let x = 4; x < w; x+=8) {
      const u = x/w;
      for (let y = 3; y < h; y+=7) {
        const d = cursor ? Math.hypot(cursor.x-x,cursor.y-y) : Infinity;
        const energy = smootherstep(Math.max(0,1-d/94));
        const wave = Math.sin(u*10 + phase + energy*.9) * Math.sin(u*2.9) * h*.27;
        const trace = Math.exp(-(((y-h/2-wave)/13)**2));
        const radius = (.78 + 1.64*trace) * (1+.65*energy);
        ctx.globalAlpha = Math.min(1,(.13 + .72*trace + .35*energy)*Math.min(1, u*3));
        ctx.beginPath();
        ctx.arc(x,y,radius,0,2*Math.PI);
        ctx.fill();
      }
    }
  }
  function refresh() { if (!frame) frame=requestAnimationFrame(draw); }
  function reset() { cursor=null; refresh(); }
  hero.addEventListener('pointermove',event => {
    if (!motion.matches || event.pointerType==='touch') return;
    const rect=canvas.getBoundingClientRect();
    cursor = {x:event.clientX-rect.left,y:event.clientY-rect.top};
    refresh();
  });
  hero.addEventListener('pointerleave',reset);
  motion.addEventListener('change',reset);
  dark.addEventListener('change',refresh);
  new ResizeObserver(refresh).observe(canvas);
})();
