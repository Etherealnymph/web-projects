<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/insight-space/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-Supabase%20%7C%20JavaScript-3ecf8e?style=flat-square)

# Insight Space

**A private, invite-only insight journal that ships as a static site, with an optional Supabase backend for real multi-user accounts.**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="Insight Space screenshot" width="880"></a>

</div>

## Overview

Insight Space is a small private community site: recommendations, diaries, poetry, copy writing and comments, with invite-code onboarding and a superadmin console. It runs with zero configuration on IndexedDB, or against Supabase for real accounts and cross-device sync.

## Features

- Modules for recommendations (ranked by combined heat), diaries, poetry, copy writing and comments; the superadmin can add, edit and remove any module.
- Invite-code registration: the superadmin manages codes and accounts; disabling or expiring a code cuts access immediately.
- Rich content: images, video, documents, Markdown, voice notes and stickers.
- Likes, dislikes, favourites and multi-level threaded comments; profile with nickname/password, English/Chinese switch and light/dark themes.
- Two modes: local IndexedDB (open and go) or Supabase (real accounts, permissions, cross-device sync).
- No build step: native ES modules with a pinned local Supabase SDK.

## Export a Markdown archive

After signing in, select **Export all visible posts (.md)** on Home or your profile. The browser downloads a single Markdown file grouped by module. Members get readable posts, their saved drafts in accessible modules, and the associated comments and replies. Module access, reading windows and audience restrictions apply across all pages, regardless of active searches or filters.

Superadmins can also use **Export all posts (.md)** in Admin to include private posts and saved drafts from every author. The existing admin JSON export and single-post Markdown download remain available.

On Android, [GuanlanInsight Next 1.4.3](../portal/downloads.html#insight) saves bulk Markdown exports directly to Downloads. Filenames include `all` for a site-wide archive or `visible` for the current member’s archive. Repeating an export on the same day keeps earlier copies.

The file includes titles, authors, timestamps, tags, links to the original posts and attachment references. Open private attachments while signed in to the site. Local attachments require the original browser and device. The archive excludes attachment binaries, private messages, passwords, invite codes and unsaved editor drafts.

## Live entry

| Entry | Link |
| --- | --- |
| Project portal | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Direct page | [https://etherealnymph.github.io/web-projects/insight-space/](https://etherealnymph.github.io/web-projects/insight-space/) |
| Local | Open `insight-space/index.html`, or serve the root and open `http://127.0.0.1:8123/insight-space/`. |

## Project structure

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

Original detailed notes (Chinese): [README_ORIGINAL.md](README_ORIGINAL.md).

## Boundaries and notes

- Local mode is one person on one browser: there is no server-side permission check and clearing storage loses the data. Use Supabase for multi-user deployments.

## Other projects

| Project | README | Live page |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README.md) | [Open](https://etherealnymph.github.io/web-education/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README.md) | [Open](https://etherealnymph.github.io/web-education/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(server-side)* |
| **Circuit Lab** / 观澜电路 | [README](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README.md) | [Open](https://etherealnymph.github.io/web-education/circuit-lab/) |
| **Field Drift** / 场海 | [README](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) | [Open](https://etherealnymph.github.io/web-education/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README.md) | [Open](https://etherealnymph.github.io/web-education/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README.md) | [Open](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README.md) | [Open](https://etherealnymph.github.io/web-education/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README.md) | [Open](https://etherealnymph.github.io/web-education/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README.md) | [Open](https://etherealnymph.github.io/web-games/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README.md) | [Open](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README.md) | [Open](https://etherealnymph.github.io/web-education/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README.md) | [Open](https://etherealnymph.github.io/web-education/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [Open](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README.md) | [Open](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [Open](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(server-side)* |


More single-page labs, games and tools are listed in the [repository README](../README.md).

## Author

**Etherealnymph**

More projects: [web-projects](https://github.com/Etherealnymph/web-projects) · [portal](https://etherealnymph.github.io/web-projects/index.html#projects)
