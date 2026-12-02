(() => {
  function attach(source, data, showProblem) {
    const progress = window.CourseProgress;
    const button = document.getElementById("course-review");
    const toggleAnswer = document.getElementById("course-answer");
    const dialog = document.createElement("dialog");
    dialog.className = "course-dialog";
    dialog.setAttribute("aria-labelledby", "course-review-title");
    dialog.innerHTML = `
      <form method="dialog" class="course-dialog-head">
        <h2 id="course-review-title">错题与复习</h2><button>关闭</button>
      </form>
      <div class="course-dialog-body">
        <p data-current></p>
        <div class="course-actions" data-grades>
          <button type="button" data-grade="wrong">做错</button>
          <button type="button" data-grade="unsure">犹豫</button>
          <button type="button" data-grade="known">会做</button>
        </div>
        <p aria-live="polite" data-status></p>
        <div class="course-actions">
          <label>范围 <select data-scope><option value="due">今天待复习</option><option value="wrong">错题</option><option value="all">全部标记</option></select></label>
          <label>知识点／分区 <select data-topic></select></label>
        </div>
        <ul class="course-review-list" data-list></ul>
      </div>`;
    document.body.append(dialog);
    const find = selector => dialog.querySelector(selector);
    const topicSelect = find("[data-topic]");
    const section = it => String(it.secTitle || "未分区");
    const keywords = it => (Array.isArray(it.kp) ? it.kp : [])
      .map(term => String(term).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()).filter(Boolean);
    const topics = new Set(data.flatMap(it => [section(it), ...keywords(it)]));
    topicSelect.append(new Option("全部", ""));
    for (const topic of topics) topicSelect.append(new Option(topic, topic));
    const positions = new Map(data.map((item, index) => [item.pid, index]));
    const label = item => "P" + String(item.pid).padStart(3, "0");
    const title = item => item.title || item.label || section(item);
    let current = 0;
    let answerHidden = false;

    function conceal(value) {
      answerHidden = value;
      document.body.classList.toggle("course-answer-hidden", value);
      toggleAnswer.textContent = value ? "显示解答" : "隐藏解答";
      toggleAnswer.setAttribute("aria-pressed", String(value));
    }

    function draw() {
      const item = data[current];
      const store = progress.read();
      const status = store.reviews[source + ":" + item.pid];
      find("[data-current]").textContent = label(item) + " · " + title(item);
      for (const grade of find("[data-grades]").children) {
        grade.setAttribute("aria-pressed", String(status?.grade === grade.dataset.grade));
      }
      const scope = find("[data-scope]").value;
      const all = Object.values(store.reviews).filter(record => record.source === source && positions.has(record.pid));
      const today = progress.todayEnd();
      const due = all.filter(record => record.due <= today).length;
      find("[data-status]").textContent = "今天待复习 " + due + " 题 · 已标记 " + all.length + " 题";
      const list = find("[data-list]");
      list.replaceChildren();
      const topic = topicSelect.value;
      const entries = all.filter(record => {
        const problem = data[positions.get(record.pid)];
        const matchesTopic = !topic || section(problem) === topic || keywords(problem).includes(topic);
        return matchesTopic && (scope === "all" || (scope === "wrong" ? record.grade === "wrong" : record.due <= today));
      }).sort((a, b) => a.due - b.due || a.pid - b.pid);
      for (const record of entries) {
        const problem = data[positions.get(record.pid)];
        const li = document.createElement("li");
        const visit = document.createElement("button");
        visit.type = "button";
        visit.textContent = label(problem) + " · " + title(problem);
        visit.addEventListener("click", () => {
          conceal(true);
          dialog.close();
          showProblem(positions.get(record.pid));
        });
        const tag = document.createElement("small");
        tag.textContent = progress.grades[record.grade] + " · " + new Date(record.due).toLocaleDateString("zh-CN");
        li.append(visit, tag);
        list.append(li);
      }
      if (!list.children.length) {
        const li = document.createElement("li");
        li.textContent = "这个范围暂时没有记录。";
        list.append(li);
      }
    }

    button.addEventListener("click", () => { draw(); dialog.showModal(); });
    toggleAnswer.addEventListener("click", () => conceal(!answerHidden));
    dialog.addEventListener("keydown", event => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
      }
    });
    dialog.addEventListener("change", draw);
    find("[data-grades]").addEventListener("click", event => {
      const grade = event.target.closest("[data-grade]")?.dataset.grade;
      if (!grade) return;
      const item = data[current];
      try {
        progress.assess(source, { pid: item.pid, topic: section(item), title: title(item) }, grade);
        draw();
      } catch {
        find("[data-status]").textContent = "当前浏览器无法保存学习记录。";
      }
    });
    return {
      display(index) {
        current = index;
        const item = data[current];
        try { progress.remember(source, { pid: item.pid, title: label(item) + " · " + title(item) }); }
        catch { /* The built-in reading position remains available when possible. */ }
      },
    };
  }

  window.CourseReview = { attach };
})();
