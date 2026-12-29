<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="../.github/readme/guanlan.svg" alt="Life Guide Reader" width="106"></a>
</p>

<h1 align="center">Life Guide Reader</h1>

<p align="center">
  <strong>Search the Chinese guide by topic and evidence grade, then follow its citations.</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="../.github/readme/open-en.svg" alt="Open website"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="https://img.shields.io/badge/Platform-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-CC%20BY%204.0%20%2B%20MIT-8653a4" alt="CC BY 4.0 + MIT"></a>
</p>

<div align="center">

[Site index](../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/life-guide) &nbsp;·&nbsp; [Subprojects](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="docs/screenshot.png" alt="Life Guide Reader · Preview" width="860"></a><br>
  <sub>Life Guide Reader · Preview</sub>
</p>

## Start here

Choose a topic and open an entry to inspect its sources and notes. This page describes the reader. The book itself is in Chinese.

[Original contents](README_CN.md#reference) · [Self-check](https://etherealnymph.github.io/web-projects/life-guide/selfcheck.html) · [Upstream book downloads](https://github.com/eternity4719/HowToLiveBetter/releases/tag/epub-latest) · [Project notes](README_CN.md#reference)

<details>
<summary>Detailed guide and project structure</summary>

## Overview

A searchable life guide built around cost-benefit: every entry states the money, time and willpower it costs, the payoff, an evidence grade and a journal or official source. It is a menu of options, not a checklist.

## Features

- Every entry states cost (money / time / willpower), payoff, evidence grade (A/B/C) and a journal or official source.
- Filter by cost dimensions and life situation; search all 767 entries.
- Eleven chapters, from 'don't die early' to law, money, insurance, relationships and emigration.
- Self-checks, a starter guide, long-form essays, an abbreviation glossary and update feeds.
- Skill files under `skills/` let an AI assistant answer from the book.

## Project structure

```text
life-guide/
├─ index.html              # searchable book
├─ book/                   # chapter content
├─ docs/                   # guides + screenshot
├─ ads/                    # advertising assets
├─ skills/                 # agent skill files
├─ tools/                  # build and check scripts
├─ selfcheck.html
├─ og.png / robots.txt / sitemap.xml / updates.json
└─ README_EN.md / README_EN.md / README_CN.md
```

Original detailed notes (Chinese): [README_EN.md](README_CN.md#reference).

## Boundaries and notes

- Content follows mainland-China regulations and institutions at the time of writing; policies differ by region and change over time. It is information, not medical, legal or financial advice.
- Derived from the upstream HowToLiveBetter project — see `LICENSE` and `LICENSE-CODE`.

</details>

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **Life Guide · Chapter Lookup** | Locate an entry by chapter and compare its notes with the cited source. | [中文](skills/life-decision-guide/README_cn.md) · [EN](skills/life-decision-guide/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/index.html) |
| **Life Guide · Chapter Lookup for Claude · Claude** | Locate an entry by chapter and compare its notes with the cited source. | [中文](.claude/skills/life-decision-guide/README_cn.md) · [EN](.claude/skills/life-decision-guide/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/index.html) |
| **Life Guide Self-Check** | Read the questionnaire by topic and follow each item back to its chapter. | [中文](guides/selfcheck/README_cn.md) · [EN](guides/selfcheck/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/selfcheck.html) |
| **Life Guide Reader · Project tools<br>`tools`** | Locate the scripts for resource preparation, builds and checks. Review input and output paths before running them. | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/life-guide/tools) |
| **Life Guide Chapters<br>`guides/chapters`** | Browse the Chinese chapters and follow references in the original entries. | [中文](guides/chapters/README_cn.md) · [EN](guides/chapters/README_en.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) |

<a name="stars"></a>

## ⭐ Star history & acknowledgements

If this bilingual guide helped you, [⭐ Star web-projects on GitHub](https://github.com/Etherealnymph/web-projects). See the original credits below.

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

The book uses [CC BY 4.0](LICENSE) and the code uses [MIT](LICENSE-CODE). Credit the original author when sharing.

[↑ Back to top](#top)
