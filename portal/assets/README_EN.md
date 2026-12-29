<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../../.github/readme/guanlan.svg" alt="Portal Assets &amp; Catalog" width="106"></a>
</p>

<h1 align="center">Portal Assets &amp; Catalog</h1>

<p align="center">
  <strong>One catalog entry supplies the homepage, search, sections and bookmarks.</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../../.github/readme/open-en.svg" alt="Open website"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="https://img.shields.io/badge/Platform-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Site index](../../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/portal/assets) &nbsp;·&nbsp; [Subprojects](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/search.html"><img src="../docs/voyage-workbench.jpg" alt="Portal Assets &amp; Catalog · Preview" width="860"></a><br>
  <sub>Portal Assets &amp; Catalog · Preview</sub>
</p>

## Start here

Find a project in catalog.js and check the first link and section label. Search the same name on the homepage to confirm its destination.

[Project notes](README_CN.md#reference)

[Guanlan homepage](https://etherealnymph.github.io/web-projects/)

<details>
<summary>Detailed guide and project structure</summary>

[Home](../../index.html), [Games](../games.html) and [Search](../search.html) have separate HTML entry points. When updating the shared interface, check the styles and scripts loaded by each page. The [Course Center](https://etherealnymph.github.io/web-education/courses/index.html) sits one level deeper and uses `data-root="../"` to resolve links from the repository root.

## Entry paths

Keep section pages under `portal/`. The [legacy URL map](legacy.js) is shared by saved bookmarks, the [Pages fallback](../../404.html) and the [course server](https://github.com/Etherealnymph/web-education/blob/main/courses/serve.py). Test previous links with `python ../web-education/courses/serve.py`.

## Files

| File | Purpose |
| --- | --- |
| [`catalog.js`](catalog.js) | Sections, cards, search terms and entry URLs |
| [`frame.js`](frame.js) | Shared navigation, footer, dialogs, cards and deduplication by primary URL |
| [`site.js`](site.js) | Uptime, theme, command palette, bookmarks, recent visits and feedback |
| [`home.js`](home.js) | Homepage picks, filters and pagination |
| [`sections.js`](sections.js) | Section and search pages, including query and tag filters |
| [`site.css`](site.css) | Typography, colors, navigation and shared components |
| [`home.css`](home.css) | Homepage layout and styles reused across pages |
| [`sections.css`](sections.css) | Layouts for sections, search and the course center |
| [`guanlan.svg`](guanlan.svg) | Portal mark |
| [`covers/waves.md`](covers/waves.md) | Notes on the day and night wave artwork |

The portal loads `catalog.js`, `frame.js` and `site.js` in order. Home then loads `home.js`. Section and search pages load `sections.js`. The current pages do not load the older `portal.mjs`, `hero.js` or `portal.css`.

## Update project listings

1. Find the section in `window.PORTAL_DATA`. Follow an adjacent card for its title, tag, description, search terms and `entries`. Match the page’s `data-section` attribute to the section `id`.
2. The portal uses `entries[0].href` to merge duplicate projects and store bookmarks. Use exactly the same case, trailing slash and filename wherever a project appears. Local paths start at the repository root. Under `file://`, the portal appends `index.html` to local directory links ending with a slash.
3. Keep `target="_blank"` and `rel="noopener noreferrer"` on external links. For homepage picks, check the `curated` list in `home.js` and any links written directly in the homepage HTML.
4. Update the section’s `<noscript>` links and both guides in `portal/docs/sections/<id>/`. Recount cards and unique primary URLs. The current 12 sections have 145 cards representing 124 projects.

## Footer and recent projects

Keep the shared footer timer when changing layouts. It measures elapsed calendar time from `2026-11-20T00:00:00+08:00`, independent of browser time zone or browsing history. It does not monitor service availability.

The links under `#recentAdditions` in [index.html](../../index.html) also supply the recent filter. Use each card’s primary URL exactly once. For an entry that needs HTTP, `fileHelp` selects a target in the [local guide](../local-services.html) when the portal opens via `file://`. HTTP and HTTPS links keep their original destination.

## Local checks

Run these commands from the repository root. The first five check JavaScript syntax with Node.js. The final command starts the static server.

```bash
node --check portal/assets/catalog.js
node --check portal/assets/frame.js
node --check portal/assets/site.js
node --check portal/assets/home.js
node --check portal/assets/sections.js
python ../web-education/courses/serve.py
```

- Navigate from [Home](http://127.0.0.1:8123/) to [Games](http://127.0.0.1:8123/portal/games.html). Check navigation, theme and cards at desktop and phone widths.
- Press **Ctrl + K** or **⌘ K** and search for **逐潮**. Choose a tag and type a query on a section page. Reload to confirm that `tag` and `q` restore the filters.
- Bookmark a project listed in several sections. Check **我的空间** on the homepage, follow the return link from [Courses](http://127.0.0.1:8123/web-education/courses/) and open the local `index.html` directly to test directory links.

Run `python portal/tests/portal.py` with Chrome and Python Playwright installed to [verify](../tests/portal.py) midnight rollover, reloads, local entries and mobile and desktop footers.

</details>

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **Guanlan Portal · Offline presentation assets<br>`assets/offline`** | Inspect the local charts, fonts and page scripts. Review their bundled license files before redistribution. | [中文](offline/README_cn.md) · [EN](offline/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/) |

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

[React-Bits-LICENSE.md](React-Bits-LICENSE.md)

[↑ Back to top](#top)
