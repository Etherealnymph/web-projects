import { validateProject } from '../circuit-lab/js/project.mjs';

const format = 'ethereal-circuit-experiment';
const storeName = 'experiments';
const backupId = 'restored-workspace';
export const experimentId = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/i.test(value);

function openDatabase(name, store) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(store);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function transaction(name, store, mode, action) {
  const db = await openDatabase(name, store);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      tx.oncomplete = () => resolve(request?.result);
      tx.onabort = () => reject(tx.error || new Error('保存实验失败'));
      const request = action(tx.objectStore(store));
    });
  } finally {
    db.close();
  }
}

function experiments(mode, action) {
  return transaction('ethereal.course-experiments', storeName, mode, action);
}

function baseline(value) {
  if (!value) return null;
  const { points, variables } = value;
  if (!Number.isInteger(points) || points < 1 || points > 100000 ||
      !Array.isArray(variables) || !variables.length || variables.length > 1000)
    throw new Error('实验的波形尺寸无效');
  const signal = values => {
    if (!(Array.isArray(values) || values instanceof Float64Array) ||
        values.length !== points || !values.every(Number.isFinite))
      throw new Error('实验的波形数据无效');
    return values instanceof Float64Array ? values : Float64Array.from(values);
  };
  return {
    plot: String(value.plot || '').slice(0, 100),
    complex: value.complex === true,
    points,
    variables: variables.map(variable => ({
      name: String(variable.name).slice(0, 240), unit: String(variable.unit).slice(0, 80),
      real: signal(variable.real), imag: signal(variable.imag),
    })),
  };
}

export function validateExperiment(input) {
  if (input?.format !== format || input.version !== 1 || !experimentId(input.id) ||
      !Number.isFinite(input.at)) throw new Error('无法识别实验快照');
  const project = validateProject(input.project);
  return { format, version: 1, id: input.id, at: input.at, project,
    engine: String(input.engine || '').slice(0, 60),
    referenceId: experimentId(input.referenceId) ? input.referenceId : '',
    baseline: baseline(input.baseline),
    traces: Array.isArray(input.traces) ? input.traces.slice(0, 1000).map(name => String(name).slice(0, 240)) : [],
    mode: ['real', 'magnitude', 'mag', 'db', 'phase'].includes(input.mode) ? input.mode : 'real',
  };
}

export async function saveExperiment(project, result, traces, mode) {
  const snapshot = validateExperiment({
    format, version: 1, id: crypto.randomUUID(), at: Date.now(), engine: 'ngspice 46',
    project, baseline: result, traces: [...traces], mode,
  });
  await experiments('readwrite', store => store.add(snapshot, snapshot.id));
  return snapshot;
}

export async function readExperiment(id) {
  if (!experimentId(id)) throw new Error('实验编号无效');
  const snapshot = await experiments('readonly', store => store.get(id));
  if (!snapshot) throw new Error('当前浏览器中找不到该实验快照，请导入课程工作区备份');
  return validateExperiment(snapshot);
}

export function cutoffAtMinus3dB(result, name) {
  if (!result?.complex || !/AC Analysis/i.test(result.plot) || result.points < 2) return null;
  const frequency = result.variables[0].real;
  const variable = result.variables.find((trace, index) => index > 0 && trace.name === name);
  if (!variable) return null;
  const magnitude = i => Math.hypot(variable.real[i], variable.imag[i]);
  const reference = magnitude(0);
  if (!(reference > 0)) return null;
  const target = reference / Math.SQRT2;
  let previous = reference;
  for (let i = 1; i < result.points; i++) {
    const value = magnitude(i);
    if (value <= target && previous > target && frequency[i - 1] > 0 && frequency[i] > frequency[i - 1]) {
      const ratio = value > 0 ? Math.log(previous / target) / Math.log(previous / value) : 1;
      return frequency[i - 1] * (frequency[i] / frequency[i - 1]) ** ratio;
    }
    previous = value;
  }
  return null;
}

export async function exportExperiments() {
  const [stored, current] = await Promise.all([
    experiments('readonly', store => store.getAll()),
    transaction('ethereal.circuit-lab', 'workspace', 'readonly', store => store.get('current')),
  ]);
  const staged = stored.find(item => item.id === backupId);
  return {
    records: stored.filter(item => item.id !== backupId).map(item => ({
      ...item, baseline: item.baseline && { ...item.baseline, variables: item.baseline.variables.map(variable => ({
        ...variable, real: Array.from(variable.real), imag: Array.from(variable.imag),
      })) },
    })),
    current: current || (staged ? { ...staged.project, baselineId: staged.referenceId } : null),
  };
}

export function prepareExperimentImport(input) {
  if (!input) return { records: [], current: null };
  if (!Array.isArray(input.records) || input.records.some(item => item?.id === backupId))
    throw new Error('实验备份的记录无效');
  const records = input.records.map(validateExperiment);
  if (new Set(records.map(item => item.id)).size !== records.length) throw new Error('实验备份包含重复编号');
  const current = input.current ? validateProject(input.current) : null;
  const reference = records.find(item => item.id === input.current?.baselineId);
  return { records, current, reference, restoreId: current ? backupId : '' };
}

export async function importExperiments({ records, current, reference }) {
  if (!records.length && !current) return;
  await experiments('readwrite', store => {
    for (const record of records) store.put(record, record.id);
    if (current) {
      const restored = {
        format, version: 1, id: backupId, at: Date.now(), engine: 'ngspice 46',
        project: current, referenceId: reference?.id || '',
        baseline: reference?.baseline || null, traces: reference?.traces || [], mode: reference?.mode || 'real',
      };
      store.put(restored, restored.id);
    }
  });
}
