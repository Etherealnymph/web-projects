<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../../.github/readme/guanlan.svg" alt="门户资源与目录" width="106"></a>
</p>

<h1 align="center">门户资源与目录</h1>

<p align="center">
  <strong>一条卡片记录连接首页、分区、搜索和收藏。</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/portal/assets) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../docs/voyage-workbench.jpg" alt="门户资源与目录 · 界面预览" width="860"></a><br>
  <sub>门户资源与目录 · 界面预览</sub>
</p>

## 从这里开始

在 catalog.js 找到一个项目，核对第一条链接与分区标签。再在首页搜索同一名称，确认结果指向正确的入口。

[原项目说明](#reference)

[返回观澜首页](https://etherealnymph.github.io/web-projects/)

<details>
<summary>详细说明、操作与工程结构</summary>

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
- 收藏一个跨分区项目，回到首页查看「我的空间」。检查[课程中心](http://127.0.0.1:8123/web-education/courses/)的返回链接，再直接打开本地 `index.html` 测试目录跳转。

已安装 Chrome 和 Python Playwright 时，在根目录运行 `python portal/tests/portal.py`，用[回归测试](../tests/portal.py)检查跨天、刷新、项目链接与桌面及手机页脚。

</details>

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **观澜门户 · 离线展示资源<br>`assets/offline`** | 检查图表、字体与页面脚本的本地依赖，分发前请核对随附的许可文件。 | [中文](offline/README_cn.md) · [EN](offline/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

维护首页、分区、站内搜索和课程中心的共享界面。增删项目请从 [catalog.js](catalog.js) 开始，同时更新分区说明和页面的无脚本链接。

This directory powers the homepage, sections, search and shared course navigation. When changing project listings, update [catalog.js](catalog.js), the relevant section guides and the fallback links in the HTML.

[首页 / Home](../../index.html) · [游戏分区 / Games](../games.html) · [站内搜索 / Search](../search.html) · [课程中心 / Courses](https://etherealnymph.github.io/web-education/courses/index.html)

[本地启动 / Local setup](../local-services.html) · [页脚与目录测试 / Footer and catalog tests](../tests/portal.py)

</details>

<a name="stars"></a>

## ⭐ Star 趋势与认可

如果这个项目对你有用，欢迎[⭐ 给 web-projects 点 Star](https://github.com/Etherealnymph/web-projects)。

下图和头像来自主站 web-projects，统计范围为整个仓库。

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="主站仓库 Star 历史">
    </picture>
  </a>
</p>

### 感谢贡献者

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="观澜主站贡献者"></a>
</p>

[贡献记录](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [提交反馈](https://github.com/Etherealnymph/web-projects/issues) · [项目维护者](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 许可证

本目录未声明统一的开源许可证。复用前请核对各文件的授权，未注明的部分请先联系作者。

[React-Bits-LICENSE.md](React-Bits-LICENSE.md)

[↑ 回到顶部](#top)
