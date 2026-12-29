<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api"><img src="../.github/readme/guanlan.svg" alt="Stock Quote API" width="106"></a>
</p>

<h1 align="center">Stock Quote API</h1>

<p align="center">
  <strong>Serve a symbol list, quote snapshots and a health check to a local dashboard.</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api"><img src="../.github/readme/setup-en.svg" alt="Setup guide"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api"><img src="https://img.shields.io/badge/Platform-FastAPI-067998" alt="FastAPI"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-See%20notes-8653a4" alt="See notes"></a>
</p>

<div align="center">

[Site index](../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/stock-quote-api) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

## Start here

Start FastAPI and check /api/health before inspecting the schema returned by /api/stocks. The service briefly caches snapshots from an external data source.

[Project notes](README_CN.md#reference)

Run from this project directory

```sh
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

<details>
<summary>Detailed guide and project structure</summary>

## Overview

Three endpoints over AKShare's Eastmoney snapshot: a health probe, a catalogue of 36 common A-share symbols, and live quotes for a comma-separated symbol list. Responses are cached in memory for 30 seconds.

## Features

- `GET /api/health` health probe; `GET /api/stocks` returns 36 common A-share symbols; `GET /api/quotes?symbols=600519,000001` returns live quotes.
- AKShare `stock_zh_a_spot_em` (public Eastmoney data) with a 30-second in-memory cache.
- CORS enabled for the static front end; host and port are configurable.
- Small dependency surface: FastAPI, uvicorn and AKShare.

## Project structure

```text
stock-quote-api/
├─ main.py            # FastAPI app and AKShare adapter
├─ requirements.txt
└─ README_EN.md / README_EN.md / README_CN.md
```

Original detailed notes (Chinese): [工程参考 · Implementation notes](README_CN.md#reference).

## Boundaries and notes

- Upstream quote availability depends on Eastmoney, trading hours and request rate; a 502 from AKShare is an upstream failure, not a backend bug.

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
