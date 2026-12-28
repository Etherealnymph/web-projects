# 观澜门户维护说明

**简体中文** · [English](README_EN.md) · [概览](README.md) · [总说明](../../README_CN.md) · [分区索引](../docs/sections/README_CN.md)

[首页](../../index.html)、[游戏分区](../games.html)和[站内搜索](../search.html)各有自己的 HTML 文件。要让分区同步显示界面改动，请先检查这些页面实际引用的共享文件。[课程中心](https://etherealnymph.github.io/web-education/courses/index.html)在子目录中，通过 `data-root="../"` 解析仓库根目录下的入口。

## 文件分工

| 文件 | 职责 |
| --- | --- |
| [`catalog.js`](catalog.js) | 12 个分区、卡片、搜索词和入口地址 |
| [`frame.js`](frame.js) | 共享导航、页脚、对话框和项目卡片，按主入口合并项目 |
| [`site.js`](site.js) | 运行时长、主题、快捷搜索、收藏、最近访问和反馈 |
| [`home.js`](home.js) | 首页精选、分区筛选和分页 |
| [`sections.js`](sections.js) | 分区和站内搜索页，共用关键词与标签筛选 |
| [`site.css`](site.css) | 全站字体、配色、导航和组件 |
| [`home.css`](home.css) | 首页布局和各页复用的样式 |
| [`sections.css`](sections.css) | 分区、搜索和课程中心的页面布局 |
| [`guanlan.svg`](guanlan.svg) | 观澜图标 |
| [`covers/waves.md`](covers/waves.md) | 首页昼夜海浪图的制作记录 |

页面先加载 `catalog.js`、`frame.js` 和 `site.js`。首页再加载 `home.js`，分区和搜索页再加载 `sections.js`。当前入口没有引用旧的 `portal.mjs`、`hero.js` 或 `portal.css`。

## 入口迁移

分区和搜索页放在 `portal/`，用 `data-root="../"` 解析主目录。更改根目录旧页面的路径时，同步维护 [legacy.js](legacy.js)。首页收藏、[旧网址跳转](../../404.html) 和 [课程服务](https://github.com/Etherealnymph/web-education/blob/main/courses/serve.py) 共用这张表。用 `python ../web-education/courses/serve.py` 启动后可测试旧书签。

## 增删项目

1. 在 `window.PORTAL_DATA` 中找到目标分区，参照同类卡片填写标题、标签、描述、搜索词和 `entries`。分区页的 `data-section` 对应分区的 `id`。
2. `entries[0].href` 用于全站去重和收藏。一个项目在多个分区出现时，主路径的大小写、末尾斜杠和文件名应完全一致。站内地址相对仓库根目录。通过 `file://` 访问时，以斜杠结尾的本地路径会自动补上 `index.html`。
3. 外部链接沿用 `target="_blank"` 和 `rel="noopener noreferrer"`。需要更改首页精选时，检查 `home.js` 的 `curated` 和首页直接写入的链接。
4. 更新对应 HTML 的 `<noscript>` 链接及 `portal/docs/sections/<id>/` 的中英文说明。按实际卡片和主地址重新计数。目前 12 个分区合计 145 张卡片，去重后有 124 个项目。

## 保留页脚计时与最近收录

修改布局时保留共享页脚里的「本站已运行」。它按 `2026-11-20T00:00:00+08:00` 计算自然经过的时间，起点独立于浏览器时区和访问记录。这个数字不用于监控服务器在线率。

[首页](../../index.html) 的 `#recentAdditions` 链接也是「最近收录」的来源。每个项目的地址与卡片主入口保持一致，只列一次。需要 HTTP 的页面可在入口的 `fileHelp` 中填写[本地启动指南](../local-services.html)的目标 ID。双击首页会先打开说明，通过 HTTP 或 HTTPS 访问时沿用原项目地址。

## 本地检查

在仓库根目录运行以下命令。前五行使用 Node.js 检查语法，最后一行启动静态服务。

```bash
node --check portal/assets/catalog.js
node --check portal/assets/frame.js
node --check portal/assets/site.js
node --check portal/assets/home.js
node --check portal/assets/sections.js
python ../web-education/courses/serve.py
```

- 从[本地首页](http://127.0.0.1:8123/)进入[游戏分区](http://127.0.0.1:8123/portal/games.html)，检查桌面与手机宽度下的导航、主题和项目卡片。
- 按 **Ctrl + K** 或 **⌘ K** 搜索「逐潮」。在分区选择标签并输入关键词，刷新页面确认 `tag` 和 `q` 可恢复筛选条件。
- 收藏一个跨分区项目，回到首页查看「我的空间」。检查[课程中心](http://127.0.0.1:8123/courses/)的返回链接，再直接打开本地 `index.html` 测试目录跳转。

已安装 Chrome 和 Python Playwright 时，在根目录运行 `python portal/tests/portal.py`，用[回归测试](../tests/portal.py)检查跨天、刷新、项目链接与桌面及手机页脚。
