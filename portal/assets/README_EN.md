# Maintaining the Guanlan portal

[简体中文](README_CN.md) · **English** · [Overview](README.md) · [Repository](../../README_EN.md) · [Section index](../docs/sections/README_EN.md)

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
- Bookmark a project listed in several sections. Check **我的空间** on the homepage, follow the return link from [Courses](http://127.0.0.1:8123/courses/) and open the local `index.html` directly to test directory links.

Run `python portal/tests/portal.py` with Chrome and Python Playwright installed to [verify](../tests/portal.py) midnight rollover, reloads, local entries and mobile and desktop footers.
