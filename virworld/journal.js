const key='virworld-langgang-journal';

export function readJournal() {
  try {
    const stored=JSON.parse(localStorage.getItem(key));
    return stored&&typeof stored==='object'&&!Array.isArray(stored)?stored:{};
  } catch {
    return {};
  }
}

export function saveJournal(patch) {
  try {
    localStorage.setItem(key,JSON.stringify({...readJournal(),...patch}));
  } catch {}
}
