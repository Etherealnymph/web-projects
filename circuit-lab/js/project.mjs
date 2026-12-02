import { validateFiles, safePath } from './spice.mjs';
import { parseSymbol, importTheme } from './schematic.mjs';

export function validateProject(input) {
  if (input?.version !== 1 || !input.files || !['op', 'tran', 'ac', 'dc'].includes(input.config?.type))
    throw Error('工程版本或分析类型不支持');
  const files = validateFiles(input.files),
    entry = safePath(input.entry);
  if (!files.some((f) => f.path === entry)) throw Error('主网表文件不存在');
  const symbols = {};
  for (const f of files.filter((f) => /\.asy$/i.test(f.path)))
    symbols[f.path.replace(/\.asy$/i, '').toLowerCase()] = parseSymbol(f.content, f.path);
  const layout = {};
  for (const [name, pos] of Object.entries(input.layout || {})) {
    if (
      Number.isFinite(pos?.x) &&
      Number.isFinite(pos.y) &&
      Math.abs(pos.x) < 100000 &&
      Math.abs(pos.y) < 100000
    )
      layout[name] = { x: pos.x, y: pos.y };
  }
  return {
    version: 1,
    title: String(input.title || '导入工程').slice(0, 120),
    files,
    entry,
    config: structuredClone(input.config),
    layout,
    symbols,
    theme: importTheme(JSON.stringify({ ...{ accent: '#70d7c6' }, ...input.theme })),
    example: input.example || null,
  };
}
