<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="assets/icon.svg" alt="体悟集 · 私人空间" width="106"></a>
</p>

<h1 align="center">体悟集 · 私人空间</h1>

<p align="center">
  <strong>把日记、诗歌与短文分栏收藏，按权限导出自己的文稿。</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web%20%2B%20Android-067998" alt="Web + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/insight-space) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

**GuanlanInsight · Android**　[APK](https://etherealnymph.github.io/web-projects/portal/assets/downloads/GuanlanInsight-1.4.5.apk) · [ZIP](https://etherealnymph.github.io/web-projects/tools/GuanlanInsight-1.4.5.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="docs/screenshot.png" alt="体悟集 · 私人空间 · 界面预览" width="860"></a><br>
  <sub>体悟集 · 私人空间 · 界面预览</sub>
</p>

## 从这里开始

用已有权限打开一个栏目，切换 Markdown 预览与正文。导出前先核对可访问的条目，移动端另有 GuanlanInsight。

[安卓阅读器](../tools/guides/insight/README_cn.md) · [原项目说明](README.md)

<details>
<summary>详细说明、操作与工程结构</summary>

## 项目简介

体悟集是一个小型私人社区站点：推荐、日记、诗歌、文案与评论，配合邀请码注册和超管后台。不配置任何后端时使用浏览器 IndexedDB 直接运行；接入 Supabase 后则有真实账号与跨设备同步。

## 功能

- 推荐（按综合热度排序）、日记、诗歌、文案、评论等模块，超管可在后台自由增删改。
- 邀请码注册：超管管理邀请码与账号；邀请码停用或过期后对应访问立即失效。
- 内容支持图片、视频、文档、Markdown 正文、语音与表情包。
- 点赞、踩、收藏与多级评论；个人主页可改昵称与密码，支持中英文切换与日夜主题。
- 两种模式：本地 IndexedDB（打开即用）或 Supabase（真实账号、权限与跨设备同步）。
- 无需构建：原生 ES Module，Supabase SDK 固定在本地。

## 导出 Markdown 合集

登录后，在首页或「我的」点击 **导出全部可见内容 (.md)**，浏览器会下载一份按模块分组的 Markdown 文件。普通成员可导出有权阅读的文章、自己在可读模块中保存的草稿和相关评论、回复。模块授权、可读天数和指定成员限制仍然生效。导出范围不受当前分页、搜索或筛选影响。

超管也可以在「后台管理」点击 **导出全部内容 (.md)**，保存全站文章、私密内容、已保存的草稿和评论。原有的后台 JSON 导出和阅读页单篇 Markdown 下载仍可使用。

在 Android 版[观澜 · 体悟集 Next 1.4.3](../portal/downloads.html#insight) 中，批量导出的文件会直接保存到系统「下载」目录。文件名中的 `all` 表示全站合集，`visible` 表示当前账号可见的合集。同日重复导出会保留之前的文件。

文档保留标题、作者、时间、标签、原文链接和附件引用。查看私有附件需登录原站，浏览器本地附件需在原设备的原浏览器中打开。合集不打包附件文件，也不包含私信、密码、邀请码或编辑器尚未提交的临时草稿。

## 项目结构

```text
insight-space/
├─ index.html
├─ src/                    # modules, router, data layer
├─ assets/
├─ supabase/               # schema, migrations and operations
├─ proxy/                  # optional local API proxy
├─ tests/                  # UI fixture + frontend/data tests
├─ tools/
├─ vendor/
└─ docs/                   # upgrade and deployment guides + screenshot
```

原详细说明：[工程参考 · Implementation notes](README.md#reference)。

## 边界与说明

- 本地模式只是“一个人一台浏览器”：没有服务端权限校验，清缓存会丢数据。需要多人使用时请配置 Supabase。

</details>

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **Insight Space · 工程工具<br>`tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/insight-space/tools) |
| **Insight Space · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/insight-space/tests) |
| **Insight Space · 数据结构** | 查阅数据表、访问策略和数据维护脚本的定义。 | [中文](supabase/README_cn.md) · [EN](supabase/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/insight-space/supabase) |
| **体悟集 · 私人空间 · 前端入口** | 从应用初始化跟踪路由、数据源选择和页面显示。 | [中文](src/README_cn.md) · [EN](src/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) |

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

[↑ 回到顶部](#top)
