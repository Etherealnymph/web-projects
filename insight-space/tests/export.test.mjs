import test from 'node:test';
import assert from 'node:assert/strict';
import { createContentsApi as localContents } from '../src/data/local-content.js';
import { createContentsApi as cloudContents } from '../src/data/supabase-content.js';
import { createContext } from '../src/data/sb-core.js';
import { loadSupabaseSdk } from '../src/data/supabase-sdk.js';
import { emptyDb } from '../src/data/local-core.js';
import { formatMarkdownArchive } from '../src/core/markdown-export.js';
import { exportButtonHtml } from '../src/components/content-export.js';

globalThis.document = { documentElement: { dataset: { lang: 'zh' } } };

function fixture() {
  const db = emptyDb();
  const me = { id: 'me', role: 'member', status: 'active', username: 'member', nickname: '小明', secret: 'hidden-password' };
  const admin = { id: 'admin', role: 'superadmin', status: 'active', nickname: '小雨', bio: 'hidden-bio' };
  db.users.push(me, admin);
  db.modules.push({ id: 'diary', nameZh: '日记', nameEn: 'Diary', sort: 2 }, { id: 'poems', nameZh: '诗歌', sort: 1 });
  db.grants.push({ userId: me.id, moduleId: 'diary', read: true, write: false, readDays: 7 });
  const now = Date.now();
  const add = (id, patch) => {
    db.contents.push({
      id, title: id, bodyMd: '正文 ' + id, authorId: admin.id, status: 'published', moduleId: 'diary',
      createdAt: new Date(now).toISOString(), visibility: 'public', ...patch,
    });
    db.comments.push({ id: 'comment-' + id, contentId: id, authorId: me.id, bodyMd: '评论 ' + id, createdAt: new Date(now).toISOString() });
  };
  add('public', { tags: ['中文', '🍵'] });
  add('shared', { visibility: 'selected', visibleUserIds: ['me', 'hidden-reader'] });
  add('mine', { authorId: me.id, visibility: 'private', status: 'draft' });
  add('hidden-private', { visibility: 'private' });
  add('hidden-selected', { visibility: 'selected', visibleUserIds: ['other'] });
  add('hidden-draft', { status: 'draft' });
  add('hidden-module', { moduleId: 'poems' });
  add('hidden-old', { createdAt: new Date(now - 10 * 86400000).toISOString() });
  db.messages.push({ bodyMd: 'hidden-message' });
  db.invites.push({ id: 'invite', code: 'hidden-invite', active: false });
  db.grants.push({ userId: me.id, moduleId: 'poems', read: true, inviteId: 'invite' });
  const api = (user) => localContents({ db: async () => db, user: () => user });
  return { db, me, admin, api };
}

test('read-only members export the full readable set, including their drafts, without unrelated comments or account data', async () => {
  const { me, api } = fixture();
  const archive = await api(me).exportAll();
  assert.deepEqual(archive.contents.map((item) => item.id), ['public', 'shared', 'mine']);
  assert.deepEqual(archive.comments.map((c) => c.contentId), ['public', 'shared', 'mine']);
  const text = formatMarkdownArchive(archive);
  assert.match(text, /3 篇文章 · 3 条评论/);
  assert.match(text, /小雨/);
  assert.match(text, /小明/);
  assert.match(text, /中文 \/ 🍵/);
  assert.match(text, /指定成员/);
  assert.match(text, /草稿 · 私密/);
  assert.doesNotMatch(text, /hidden-/);
});

test('superadmin exports all modules and authors’ drafts, even beyond the list limit', async () => {
  const { db, api, admin } = fixture();
  for (let n = 0; n < 1100; n++) db.contents.push({ ...db.contents[0], id: 'id-' + n, title: 'Post ' + n });
  const archive = await api(admin).exportAll();
  const text = formatMarkdownArchive(archive);
  assert.equal(archive.contents.length, 1108);
  assert.equal((text.match(/^### /gm) || []).length, 1108);
  assert.ok(text.indexOf('## 诗歌') < text.indexOf('## 日记'));
  assert.match(text, /Post 1099/);
  assert.match(text, /评论 hidden-private/);
  assert.match(text, /正文 hidden-draft/);
  assert.doesNotMatch(text, /hidden-(message|password|bio|invite|reader)/);
});

test('no export for guests or disabled accounts, and expired invitations do not grant access', async () => {
  const { db, me, api } = fixture();
  assert.equal(exportButtonHtml(null), '');
  await assert.rejects(api(null).exportAll(), /common.loginRequired/);
  await assert.rejects(api({ ...me, status: 'disabled' }).exportAll(), /common.noPermission/);
  db.grants[0].inviteId = 'invite';
  Object.assign(db.invites[0], { active: true, expiresAt: '2000-01-01T00:00:00Z' });
  assert.deepEqual(await api(me).exportAll(), { contents: [], comments: [] });
});

test('Markdown keeps code, discussion order and attachment references, with safe single-line metadata', async () => {
  const { db, me, api } = fixture();
  const post = db.contents[0];
  post.title = '标题 [一]\n## 新行';
  post.bodyMd = '**粗体**\n\n```js\nconst a = 1;';
  post.media = [{ name: '资料.pdf', url: 'https://example.test/a(1).pdf' },
    { name: '截图.png', id: 'media/path.png', displayUrl: 'blob:temporary', url: '' }];
  db.comments.unshift({
    id: 'reply', contentId: 'public', parentId: 'comment-public', authorId: 'admin',
    bodyMd: '回复第一行\n第二行', createdAt: new Date(Date.now() + 1000).toISOString(),
    media: [{ name: '录音', url: 'idb://recording' }, { name: '文件', url: 'https://example.test/storage/v1/object/sign/media/a?token=temporary' }],
  });
  const archive = await api(me).exportAll();
  const text = formatMarkdownArchive(archive, { baseUrl: 'https://example.test/insight/' });
  assert.ok(text.includes('### 标题 \\[一\\] \\#\\# 新行'));
  assert.ok(text.includes(post.bodyMd + '\n```\n'));
  assert.ok(text.includes('https://example.test/insight/#/c/public'));
  assert.ok(text.includes('资料.pdf](<https://example.test/a(1).pdf>)'));
  assert.ok(text.includes('截图.png · media/path.png'));
  assert.ok(text.includes('录音 · idb://recording'));
  assert.ok(text.indexOf('评论 public') < text.indexOf('回复第一行'));
  assert.match(text, /回复 #1/);
  assert.match(text, /> 回复第一行\n> 第二行/);
  assert.doesNotMatch(text, /temporary/);
  assert.equal(db.contents[0].bodyMd, '**粗体**\n\n```js\nconst a = 1;');
});

test('article and reply headings stay under their own section without changing fenced code', async () => {
  const { db, me, api } = fixture();
  db.contents[0].bodyMd = '## 一\r\n### 二\r\n\r\n```md\r\n# 代码内标题\r\n```';
  db.comments[0].bodyMd = '# 评论标题\r\n文字';
  const text = formatMarkdownArchive(await api(me).exportAll());
  assert.ok(text.includes('#### 一\n##### 二\n\n```md\n# 代码内标题\n```'));
  assert.ok(text.includes('> ##### 评论标题\n> 文字'));
});

test('English interface also uses English archive headings and module names', async () => {
  const { api, me } = fixture();
  document.documentElement.dataset.lang = 'en';
  try {
    assert.match(exportButtonHtml(me), /Export all visible posts/);
    const text = formatMarkdownArchive(await api(me).exportAll());
    assert.match(text, /# Insight · Content archive/);
    assert.match(text, /## Diary/);
    assert.match(text, /Draft · Private/);
    const { contents, comments } = await api(me).exportAll();
    assert.match(formatMarkdownArchive({ contents: [contents[0]], comments: [comments[0]] }), /1 post · 1 comment/);
  } finally { document.documentElement.dataset.lang = 'zh'; }
});

async function cloudFixture(fetch) {
  const { createClient } = await loadSupabaseSdk();
  const client = createClient('https://offline.example.test', 'synthetic', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url) => fetch(new URL(url)) },
  });
  const sb = createContext(client);
  sb.profile = { id: 'me', role: 'member', status: 'active' };
  const modules = { list: async () => [{ id: 'diary', nameZh: '日记', access: { visible: true } }] };
  return { sb, api: cloudContents(sb, modules) };
}

test('cloud export follows real SDK cursors through short pages for posts and comments, ignoring inaccessible modules', async () => {
  const tables = {
    contents: [
      { id: 'a', module_id: 'diary', title: 'A', body_md: '正文', author: { nickname: '作者' } },
      { id: 'b', module_id: 'revoked', title: 'B', author_id: 'me' },
      { id: 'c', module_id: 'diary', title: 'C', author_id: 'me', status: 'draft' },
    ],
    comments: Array.from({ length: 1105 }, (_, n) => ({
      id: String(n).padStart(4, '0'), content_id: n === 0 ? 'b' : 'a', body_md: 'comment ' + n, author: { username: 'writer' },
    })),
  };
  const { api } = await cloudFixture((url) => {
    const table = url.pathname.split('/').pop();
    const query = url.searchParams;
    assert.equal(query.get('order'), 'id.asc');
    assert.ok(query.get('select').includes('author:profiles(nickname,username)'));
    assert.doesNotMatch(query.get('select'), /\*|visible_user_ids|avatar|bio/);
    const last = query.get('id')?.slice(3);
    const page = tables[table].filter((r) => !last || r.id > last).slice(0, table === 'contents' ? 2 : 147);
    return Response.json(page);
  });
  const archive = await api.exportAll({ signal: new AbortController().signal });
  assert.deepEqual(archive.contents.map((c) => c.id), ['a', 'c']);
  assert.equal(archive.comments.length, 1104);
  assert.equal(new Set(archive.comments.map((c) => c.id)).size, 1104);
  assert.equal(archive.comments.at(-1).bodyMd, 'comment 1104');
  assert.equal(archive.contents[0].author.nickname, '作者');
  assert.equal(archive.comments[0].author.username, 'writer');
});

test('only the superadmin archive includes another author’s saved draft and its discussion', async () => {
  const { api, sb } = await cloudFixture(({ pathname, searchParams }) => {
    if (searchParams.has('id')) return Response.json([]);
    return Response.json(pathname.endsWith('/contents')
      ? [{ id: 'draft', module_id: 'diary', author_id: 'other', status: 'draft', title: 'Private notes' }]
      : [{ id: 'reply', content_id: 'draft', body_md: 'Notes on the draft' }]);
  });
  sb.profile.role = 'owner';
  assert.deepEqual(await api.exportAll(), { contents: [], comments: [] });
  sb.profile.role = 'superadmin';
  const archive = await api.exportAll();
  assert.equal(archive.contents[0].title, 'Private notes');
  assert.equal(archive.comments[0].bodyMd, 'Notes on the draft');
});

test('cloud errors, cancelled requests and account changes never return a partial archive', async () => {
  const { api, sb } = await cloudFixture((url) => url.searchParams.has('id')
    ? Response.json({ message: 'forbidden', code: '42501' }, { status: 403 })
    : Response.json([{ id: 'a', module_id: 'diary' }]));
  await assert.rejects(api.exportAll(), /common.noPermission/);
  await assert.rejects(api.exportAll({ signal: AbortSignal.abort() }), { name: 'AbortError' });
  sb.clearSession();
  await assert.rejects(api.exportAll(), /common.loginRequired/);
  const changed = await cloudFixture(() => {
    changed.sb.profile = { id: 'other', role: 'member' };
    return Response.json([]);
  });
  await assert.rejects(changed.api.exportAll(), /common.noPermission/);
});
