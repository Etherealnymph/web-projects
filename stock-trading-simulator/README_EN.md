<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="../.github/readme/guanlan.svg" alt="Stock Market Simulator" width="106"></a>
</p>

<h1 align="center">Stock Market Simulator</h1>

<p align="center">
  <strong>Trace how a simulated portfolio connects charts, holdings and an activity log.</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="../.github/readme/open-en.svg" alt="Open website"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="https://img.shields.io/badge/Platform-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Site index](../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/stock-trading-simulator) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="docs/screenshot.png" alt="Stock Market Simulator · Preview" width="860"></a><br>
  <sub>Stock Market Simulator · Preview</sub>
</p>

## Start here

Compare the intraday and monthly chart views, then match portfolio fields to the activity log. This is a simulation. External quotes require a separate API.

[Quote API](../stock-quote-api/README_EN.md) · [Bundled server](backend/README_en.md) · [Project notes](README_CN.md#reference)

<details>
<summary>Detailed guide and project structure</summary>

## Overview

A practice terminal for A-share investing: quotes, watchlist, simulated orders, positions, trade history and personal cash-flow. It runs offline on built-in snapshots and can connect to a local FastAPI service for live quotes.

## Features

- Dashboard with total assets, cash, position value and cumulative return; intraday / 5-day / monthly quote charts.
- Watchlist, simulated order ticket, positions, trade history and profit/loss accounting.
- Personal finance: daily expense tracking alongside the trading account.
- Beginner course and training hints such as position sizing and a 2 % single-trade risk cap.
- Works offline with built-in snapshots; the FastAPI backend adds live AKShare quotes with a 30-second cache.
- Explicitly educational: no broker connection, no real orders, not investment advice.

## Project structure

```text
stock-trading-simulator/
├─ stock-trading-simulator.html   # front end, open directly
├─ backend/                       # FastAPI + AKShare quote service
│  ├─ main.py
│  ├─ requirements.txt
│  └─ README_EN.md
├─ docs/screenshot.png
└─ README_EN.md / README_EN.md / README_CN.md
```

Original detailed notes (Chinese): [工程参考 · Implementation notes](README_CN.md#reference).

## Boundaries and notes

- Quotes come from public Eastmoney data via AKShare and may be delayed or unavailable outside trading hours.

</details>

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
