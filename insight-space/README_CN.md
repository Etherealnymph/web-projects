<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/insight-space/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-Supabase%20%7C%20JavaScript-3ecf8e?style=flat-square)

# 体悟集

**可部署为静态站点的私人「体悟」空间，可选 Supabase 后端支持真实多人账号。**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

[English](README_EN.md) · **简体中文** · [README 索引](README.md) · [全部项目](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="体悟集 截图" width="880"></a>

</div>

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

## 网页入口

| 入口 | 链接 |
| --- | --- |
| 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| 直接页面 | [https://etherealnymph.github.io/web-projects/insight-space/](https://etherealnymph.github.io/web-projects/insight-space/) |
| 本地 | 直接打开 `insight-space/index.html`，或在根目录起服务后打开 `http://127.0.0.1:8123/insight-space/`。 |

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

原详细说明：[README_ORIGINAL.md](README_ORIGINAL.md)。

## 边界与说明

- 本地模式只是“一个人一台浏览器”：没有服务端权限校验，清缓存会丢数据。需要多人使用时请配置 Supabase。

## 其他项目

| 项目 | README | 网页 |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README.md) | [打开](https://etherealnymph.github.io/web-education/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README.md) | [打开](https://etherealnymph.github.io/web-education/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(需服务端)* |
| **Circuit Lab** / 观澜电路 | [README](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README.md) | [打开](https://etherealnymph.github.io/web-education/circuit-lab/) |
| **Field Drift** / 场海 | [README](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) | [打开](https://etherealnymph.github.io/web-education/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README.md) | [打开](https://etherealnymph.github.io/web-education/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README.md) | [打开](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README.md) | [打开](https://etherealnymph.github.io/web-education/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README.md) | [打开](https://etherealnymph.github.io/web-education/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README.md) | [打开](https://etherealnymph.github.io/web-games/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README.md) | [打开](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README.md) | [打开](https://etherealnymph.github.io/web-education/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README.md) | [打开](https://etherealnymph.github.io/web-education/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [打开](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README.md) | [打开](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(需服务端)* |


更多单页实验、游戏与工具见[仓库根 README](../README.md)。

## 作者

**Etherealnymph**

更多项目：[web-projects](https://github.com/Etherealnymph/web-projects) · [项目总入口](https://etherealnymph.github.io/web-projects/index.html#projects)
