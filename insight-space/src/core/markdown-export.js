/** Combine readable posts and their discussion into one UTF-8 Markdown document. */
import { CONFIG } from '../config.js';
import { t, tl, currentLang } from './i18n.js';
import { formatDate } from './util.js';

// Titles, names and labels are plain text. Only the saved bodies are Markdown.
function inline(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
    .replace(/([\\`*_[\]~|<>#])/g, '\\$1');
}

function authorOf(item) {
  return inline(item.author?.nickname || item.author?.username) || t('common.anonymous');
}

function byDate(a, b) {
  return new Date(a.createdAt) - new Date(b.createdAt) || String(a.id).localeCompare(String(b.id));
}

function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row[key])) groups.set(row[key], []);
    groups.get(row[key]).push(row);
  }
  return groups;
}

function attachment(ref) {
  const url = typeof ref === 'string' ? ref : String(ref.url || '');
  const name = inline(ref.name || url.split(/[?#]/)[0].split('/').pop() || ref.id) || t('content.file');
  // Never persist a temporary blob URL or a signed download token.
  const signed = url.includes('/storage/v1/object/sign/');
  if (/^https?:\/\//i.test(url) && !signed && !/[\s<>]/.test(url)) return `- [${name}](<${url}>)`;
  const path = url.startsWith('idb://') ? url : ref.id || (signed ? url.split('?')[0] : '');
  return path && inline(path) !== name ? `- ${name} · ${inline(path)}` : `- ${name}`;
}

function bodyOf(item, parentLevel = 3) {
  const lines = String(item.bodyMd || '').split(/\r\n?|\n/);
  // Keep the body's headings under its post or discussion, without changing code.
  let fence = '';
  let top = 6;
  const headings = [];
  for (const [index, line] of lines.entries()) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1].startsWith(fence) && !line.slice(marker[0].length).trim()) fence = '';
      continue;
    }
    if (fence) continue;
    const heading = /^ {0,3}(#{1,6})(?=\s|$)/.exec(line);
    if (!heading) continue;
    const level = heading[1].length;
    top = Math.min(top, level);
    headings.push({ index, level, text: line.slice(heading[0].length) });
  }
  for (const { index, level, text } of headings) {
    lines[index] = '#'.repeat(Math.min(6, parentLevel + 1 + level - top)) + text;
  }
  // An unfinished code block in one post must not swallow later posts.
  if (fence) lines.push(fence);
  const refs = Array.isArray(item.media) ? item.media.filter(Boolean) : [];
  if (refs.length) lines.push('', `**${t('content.attachments')}**`, '', ...refs.map(attachment));
  return lines.join('\n');
}

function discussion(rows) {
  const sorted = rows.slice().sort(byDate);
  const numbers = new Map(sorted.map((row, i) => [row.id, i + 1]));
  const blocks = [`#### ${t('comment.title')} (${sorted.length})`];
  sorted.forEach((comment, i) => {
    const parent = numbers.get(comment.parentId);
    const reply = parent ? ` · ${t('common.reply')} #${parent}` : '';
    const heading = `**#${i + 1} ${authorOf(comment)}**${reply} · ${formatDate(comment.createdAt)}`;
    blocks.push(`${heading}\n\n${bodyOf(comment, 4).replace(/^/gm, '> ')}`);
  });
  return blocks.join('\n\n');
}

export function archiveCounts({ contents, comments }) {
  const posts = contents.length;
  const replies = comments.length;
  return tl(`${posts} 篇文章 · ${replies} 条评论`,
    `${posts} ${posts === 1 ? 'post' : 'posts'} · ${replies} ${replies === 1 ? 'comment' : 'comments'}`);
}

export function formatMarkdownArchive({ contents, comments }, { exportedAt = new Date(), baseUrl = '' } = {}) {
  const lang = currentLang();
  const threads = groupBy(comments, 'contentId');
  const sections = [...groupBy(contents, 'moduleId').values()].map((items) => {
    const module = items[0].module;
    const name = lang === 'en' ? module?.nameEn || module?.nameZh : module?.nameZh || module?.nameEn;
    return { items, name: inline(name) || t('common.unknown'), sort: module?.sort ?? 99 };
  }).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, lang));

  const blocks = [
    `# ${inline(CONFIG.site.name[lang])} · ${tl('内容合集', 'Content archive')}`,
    `${tl('导出于', 'Exported')} ${formatDate(exportedAt)} · ${archiveCounts({ contents, comments })}`,
    `## ${tl('目录', 'Contents')}`,
    sections.map(({ name, items }, i) => `- [${name}](#module-${i + 1}) (${items.length})`).join('\n'),
  ];
  sections.forEach(({ name, items }, i) => {
    blocks.push(`<a id="module-${i + 1}"></a>\n\n## ${name}`);
    items.sort((a, b) => byDate(b, a)).forEach((item, index) => {
      if (index) blocks.push('---');
      blocks.push(`### ${inline(item.title) || tl('无标题', 'Untitled')}`);
      const visibility = item.visibility === 'private' ? tl('私密', 'Private')
        : item.visibility === 'selected' ? t('content.visibilitySelected') : t('content.visibilityPublic');
      const info = [authorOf(item), formatDate(item.createdAt), item.status === 'draft' ? t('common.draft') : t('common.published'), visibility];
      if (item.updatedAt && item.updatedAt !== item.createdAt) info.push(`${t('content.updatedAt')} ${formatDate(item.updatedAt)}`);
      if (baseUrl) info.push(`[${tl('查看原文', 'Open post')}](<${baseUrl}#/c/${encodeURIComponent(item.id)}>)`);
      if (Array.isArray(item.tags) && item.tags.length) info.push(`${t('common.tags')} · ${item.tags.map(inline).join(' / ')}`);
      blocks.push(`> ${info.filter(Boolean).join(' · ')}`, bodyOf(item));
      const replies = threads.get(item.id);
      if (replies?.length) blocks.push(discussion(replies));
    });
  });
  return blocks.join('\n\n') + '\n';
}
