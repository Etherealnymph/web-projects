(() => {
  const root = new URL("../", document.currentScript.src);
  const key = "ethereal.course-progress.v1";
  const format = "ethereal-course-workspace";
  const sources = {
    math: ["大学生数学竞赛", "math-competition/web/index.html"],
    semiconductor: ["半导体物理与器件", "semiconductor-devices/index.html"],
    circuit: ["观澜电路", "circuit-lab/index.html"],
  };
  const grades = { wrong: "做错", unsure: "犹豫", known: "会做" };
  const blank = () => ({ resume: {}, reviews: {} });
  const text = (value, limit) => typeof value === "string" ? value.slice(0, limit) : "";
  const validDate = value => Number.isFinite(value) && value >= 0 && value < 8.64e15;
  const owns = (object, name) => Object.hasOwn(object, name);

  function normalize(input) {
    const data = blank();
    for (const [source, item] of Object.entries(input?.resume || {})) {
      if (!owns(sources, source) || !validDate(item?.at)) continue;
      const pid = item.pid;
      if (source !== "circuit" && (!Number.isInteger(pid) || pid < 1 || pid > 999999)) continue;
      const experiment = /^[a-z0-9-]{1,80}$/i.test(item.experiment || "") ? item.experiment : "";
      data.resume[source] = { pid, at: item.at, title: text(item.title, 140), experiment };
    }
    for (const [id, item] of Object.entries(input?.reviews || {})) {
      const match = /^(math|semiconductor):(\d{1,6})$/.exec(id);
      if (!match || !item || !owns(grades, item.grade) || !validDate(item.at) ||
          !validDate(item.due) || !Number.isInteger(item.streak) || item.streak < 0 || item.streak > 4) continue;
      data.reviews[id] = {
        source: match[1], pid: Number(match[2]), grade: item.grade, at: item.at,
        due: item.due, streak: item.streak, title: text(item.title, 140), topic: text(item.topic, 220),
      };
    }
    return data;
  }

  function read() {
    try { return normalize(JSON.parse(localStorage.getItem(key))); }
    catch { return blank(); }
  }

  function write(data) {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event("course-progress"));
  }

  function locationFor(source, item) {
    const url = new URL(sources[source][1], root);
    if (source === "circuit" && item.experiment) {
      url.searchParams.set("experiment", item.experiment);
    } else if (source !== "circuit") {
      url.hash = "p" + String(item.pid).padStart(3, "0");
    }
    return url.href;
  }

  function remember(source, item) {
    const data = read();
    data.resume[source] = { ...item, at: Date.now() };
    write(normalize(data));
  }

  function assess(source, problem, grade) {
    if (!owns(grades, grade)) throw new Error("复习结果无效");
    const data = read();
    const id = source + ":" + problem.pid;
    const previous = data.reviews[id];
    const streak = grade === "known" ? Math.min(4, (previous?.streak || 0) + 1) : 0;
    const at = Date.now();
    const days = grade === "known" ? [0, 3, 7, 14, 30][streak] : grade === "unsure" ? 1 : 0;
    const next = new Date(at);
    if (days) next.setDate(next.getDate() + days);
    else next.setMinutes(next.getMinutes() + 10);
    data.reviews[id] = { ...problem, grade, at, streak, due: +next };
    write(normalize(data));
    return data.reviews[id];
  }

  function todayEnd() {
    const date = new Date();
    return date.setHours(23, 59, 59, 999);
  }

  function preferences(value) {
    return Array.isArray(value) ? [...new Set(value.filter(item => typeof item === "string" && item.length < 2048))] : [];
  }

  function readPreference(name) {
    try { return preferences(JSON.parse(localStorage.getItem(name))); }
    catch { return []; }
  }

  function makeBackup(experiments) {
    return {
      format, version: 1, progress: read(), experiments,
      favorites: readPreference("portal:favorites"), recents: readPreference("portal:recent"),
    };
  }

  function validateBackup(value) {
    if (value?.format !== format || value.version !== 1 || typeof value.progress !== "object" ||
        !value.progress || typeof value.progress.resume !== "object" ||
        typeof value.progress.reviews !== "object" || Array.isArray(value.progress.reviews))
      throw new Error("请选择课程工作区导出的 JSON 备份");
    const progress = normalize(value.progress);
    if (Object.keys(value.progress.reviews || {}).length !== Object.keys(progress.reviews).length ||
        Object.keys(value.progress.resume || {}).length !== Object.keys(progress.resume).length)
      throw new Error("备份包含无效的学习记录");
    return { progress, favorites: preferences(value.favorites), recents: preferences(value.recents), experiments: value.experiments };
  }

  function mergeBackup(backup) {
    const data = read();
    for (const group of ["resume", "reviews"]) {
      for (const [id, item] of Object.entries(backup.progress[group])) {
        if (!data[group][id] || item.at > data[group][id].at) data[group][id] = item;
      }
    }
    const changes = new Map([[key, JSON.stringify(data)]]);
    for (const [name, imported, limit] of [["portal:favorites", backup.favorites, 500], ["portal:recent", backup.recents, 8]]) {
      changes.set(name, JSON.stringify([...new Set([...readPreference(name), ...imported])].slice(0, limit)));
    }
    const previous = new Map([...changes.keys()].map(id => [id, localStorage.getItem(id)]));
    function rollback() {
      for (const [id, value] of previous) {
        if (localStorage.getItem(id) !== changes.get(id)) continue;
        if (value === null) localStorage.removeItem(id);
        else localStorage.setItem(id, value);
      }
    }
    try {
      for (const [id, value] of changes) localStorage.setItem(id, value);
    } catch (error) {
      rollback();
      throw error;
    }
    return { rollback, commit: () => window.dispatchEvent(new Event("course-progress")) };
  }

  window.CourseProgress = { sources, grades, read, readPreference, locationFor, remember, assess, todayEnd, makeBackup, validateBackup, mergeBackup };
})();
