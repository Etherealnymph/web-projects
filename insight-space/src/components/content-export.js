import { t, tl } from '../core/i18n.js';
import { icon, toast, toastOk, toastErr } from '../core/ui.js';
import { downloadText, esc, formatDay } from '../core/util.js';
import { errText } from '../data/index.js';

export function exportButtonHtml(user, size = '') {
  if (!user) return '';
  const all = user.role === 'superadmin';
  const label = all ? tl('导出全部内容', 'Export all posts') : tl('导出全部可见内容', 'Export all visible posts');
  const hint = all
    ? tl('下载全站文章、草稿、评论和附件引用', 'Download all posts, drafts, comments and attachment references')
    : tl('下载所有可见文章、自己的草稿及相关评论和附件引用', 'Download readable posts, your drafts, comments and attachment references');
  return `<button type="button" class="btn ${size}" data-export-markdown title="${esc(hint)}">
    ${icon('download', 16)} <span>${esc(label)} (.md)</span>
  </button>`;
}

export function bindContentExport(ctx) {
  const { api, user, container, signal } = ctx;
  const button = container.querySelector('[data-export-markdown]');
  if (!button) return;
  button.addEventListener('click', async () => {
    if (button.disabled || signal?.aborted) return;
    const label = button.querySelector('span');
    const original = label.textContent;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = tl('正在导出…', 'Exporting…');
    try {
      const [{ formatMarkdownArchive, archiveCounts }, archive] = await Promise.all([
        import('../core/markdown-export.js'),
        api.contents.exportAll({ signal }),
      ]);
      if (signal?.aborted) return;
      // A long export may outlive the session or the user's administrative role.
      const current = await api.auth.refresh();
      if (signal?.aborted) return;
      if (!current || current.id !== user.id || current.role !== user.role || current.status === 'disabled') {
        toastErr(t('common.noPermission'));
        return;
      }
      if (!archive.contents.length) {
        toast(tl('暂无可导出的内容', 'No posts to export'));
        return;
      }
      const exportedAt = new Date();
      const baseUrl = location.origin + location.pathname;
      const markdown = formatMarkdownArchive(archive, { exportedAt, baseUrl });
      const scope = user.role === 'superadmin' ? 'all' : 'visible';
      downloadText(`insight-space-${scope}-${formatDay(exportedAt)}.md`, markdown, 'text/markdown;charset=utf-8');
      toastOk(`${tl('已开始下载', 'Download started')} · ${archiveCounts(archive)}`);
    } catch (error) {
      if (!signal?.aborted) toastErr(errText(error));
    } finally {
      label.textContent = original;
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  });
}
