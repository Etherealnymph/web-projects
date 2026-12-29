<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="assets/icon.svg" alt="Insight Space" width="106"></a>
</p>

<h1 align="center">Insight Space</h1>

<p align="center">
  <strong>Keep journals, poems and short posts together and export the writing you can access.</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="../.github/readme/open-en.svg" alt="Open website"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="All main repository release downloads"></a>
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="https://img.shields.io/badge/Platform-Web%20%2B%20Android-067998" alt="Web + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Site index](../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/insight-space) &nbsp;·&nbsp; [Get files](#packages) &nbsp;·&nbsp; [Subprojects](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## Downloads

**GuanlanInsight · Android**　[APK](https://etherealnymph.github.io/web-projects/portal/assets/downloads/GuanlanInsight-1.4.5.apk) · [ZIP](https://etherealnymph.github.io/web-projects/tools/GuanlanInsight-1.4.5.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/insight-space/"><img src="docs/screenshot.png" alt="Insight Space · Preview" width="860"></a><br>
  <sub>Insight Space · Preview</sub>
</p>

## Start here

Open a section you have access to and compare the Markdown source with the preview. Review the entries before exporting. GuanlanInsight is the companion Android app.

[Android reader](../tools/guides/insight/README_en.md) · [Project notes](README_CN.md#reference)

<details>
<summary>Detailed guide and project structure</summary>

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

Original detailed notes (Chinese): [工程参考 · Implementation notes](README_CN.md#reference).

## Boundaries and notes

- Local mode is one person on one browser: there is no server-side permission check and clearing storage loses the data. Use Supabase for multi-user deployments.

</details>

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **Insight Space · Project tools<br>`tools`** | Locate the scripts for resource preparation, builds and checks. Review input and output paths before running them. | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/insight-space/tools) |
| **Insight Space · Checks and regressions<br>`tests`** | Use the file list to locate interface, interaction and data checks. The parent guide describes the required environment. | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/insight-space/tests) |
| **Insight Space · Database schema** | Review the definitions of tables, access policies and data maintenance scripts. | [中文](supabase/README_cn.md) · [EN](supabase/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/insight-space/supabase) |
| **Insight Space · Web client** | Follow startup through routing, data source selection and view rendering. | [中文](src/README_cn.md) · [EN](src/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/insight-space/) |

<a name="stars"></a>

## ⭐ Star history & acknowledgements

If this project helped you, [⭐ Star web-projects on GitHub](https://github.com/Etherealnymph/web-projects).

The chart and portraits below cover the main web-projects repository.

<p align="center">
  <a href="https://www.star-history.com/#Etherealnymph/web-projects&amp;Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date&amp;theme=dark">
      <img src="https://api.star-history.com/svg?repos=Etherealnymph/web-projects&amp;type=Date" width="660" alt="Star history of the main repository">
    </picture>
  </a>
</p>

### Thanks to the contributors

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/graphs/contributors"><img src="https://contrib.rocks/image?repo=Etherealnymph/web-projects" alt="Guanlan contributors"></a>
</p>

[Contributors](https://github.com/Etherealnymph/web-projects/graphs/contributors) · [Report an issue](https://github.com/Etherealnymph/web-projects/issues) · [Maintainer](https://github.com/Etherealnymph)

<a name="license"></a>

## 📄 License

This directory has no blanket open-source license. Check individual file notices and ask the author before reusing material without stated terms.

[↑ Back to top](#top)
