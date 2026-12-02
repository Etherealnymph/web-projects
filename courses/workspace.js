(() => {
  const script = document.currentScript;
  const progress = window.CourseProgress;
  const experimentUrl = new URL("experiments.mjs", script.src).href;
  const backupLimit = 150 * 1024 * 1024;

  function text(tag, label) {
    const node = document.createElement(tag);
    node.textContent = label;
    return node;
  }

  function mount(host) {
    if (!host || !progress) return;
    const heading = text("h2", "继续上次");
    const resume = document.createElement("ul");
    const actions = document.createElement("div");
    actions.className = "course-actions";
    const exportButton = text("button", "导出课程进度");
    const importButton = text("button", "导入课程进度");
    exportButton.type = importButton.type = "button";
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".json,application/json";
    fileInput.hidden = true;
    const status = text("p", "");
    status.setAttribute("role", "status");
    const description = text("p", "备份包含收藏、最近打开、错题和电路工程。可在另一台设备导入。");
    actions.append(exportButton, importButton, fileInput);
    host.append(heading, resume, actions, description, status);
    let restoreLink;

    function refresh() {
      resume.replaceChildren();
      const records = Object.entries(progress.read().resume).sort((a, b) => b[1].at - a[1].at);
      for (const [source, item] of records) {
        const li = document.createElement("li");
        const link = text("a", progress.sources[source][0] + " · " + item.title);
        link.href = progress.locationFor(source, item);
        li.append(link);
        resume.append(li);
      }
      if (restoreLink && !records.some(([, item]) => item.experiment === restoreLink.id)) {
        const li = document.createElement("li");
        const link = text("a", "恢复备份中的工程 · " + restoreLink.title);
        link.href = progress.locationFor("circuit", { experiment: restoreLink.id });
        li.append(link);
        resume.append(li);
      }
      if (!resume.children.length) resume.append(text("li", "打开题库或保存一次电路工程后，就能从这里继续。"));
    }

    async function action(work) {
      exportButton.disabled = importButton.disabled = true;
      status.textContent = "处理中…";
      try { status.textContent = await work(); }
      catch (error) { status.textContent = error.message || "课程备份操作失败。"; }
      finally { exportButton.disabled = importButton.disabled = false; }
    }

    exportButton.addEventListener("click", () => action(async () => {
      const experiments = location.protocol === "file:" ? null : await (await import(experimentUrl)).exportExperiments();
      const backup = new Blob([JSON.stringify(progress.makeBackup(experiments))], { type: "application/json" });
      if (backup.size > backupLimit) throw new Error("工作区超过 150 MB，请在观澜电路中单独导出大型工程。");
      const url = URL.createObjectURL(backup);
      const link = document.createElement("a");
      link.href = url;
      link.download = "course-workspace-" + new Date().toISOString().slice(0, 10) + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return "课程备份已导出。";
    }));
    importButton.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      fileInput.value = "";
      if (!file) return;
      action(async () => {
        if (file.size > backupLimit) throw new Error("备份文件超过 150 MB。");
        const backup = progress.validateBackup(JSON.parse(await file.text()));
        let storage, pending, restored;
        if (backup.experiments) {
          if (location.protocol === "file:") throw new Error("请通过本地课程服务打开网页，再恢复电路工程。");
          storage = await import(experimentUrl);
          pending = storage.prepareExperimentImport(backup.experiments);
          if (pending.restoreId) {
            restored = { id: pending.restoreId, title: pending.current.title };
            if (backup.progress.resume.circuit && !backup.progress.resume.circuit.experiment)
              backup.progress.resume.circuit.experiment = restored.id;
          }
        }
        const changes = progress.mergeBackup(backup);
        try {
          if (storage) await storage.importExperiments(pending);
        } catch (error) {
          changes.rollback();
          throw error;
        }
        restoreLink = restored || restoreLink;
        changes.commit();
        return "课程记录已合并，保留每条记录的最新进度。";
      });
    });
    window.addEventListener("course-progress", refresh);
    window.addEventListener("storage", refresh);
    refresh();
  }

  for (const host of document.querySelectorAll("[data-course-workspace]")) mount(host);
})();
