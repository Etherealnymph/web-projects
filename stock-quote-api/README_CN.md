<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api"><img src="../.github/readme/guanlan.svg" alt="A 股行情接口" width="106"></a>
</p>

<h1 align="center">A 股行情接口</h1>

<p align="center">
  <strong>为行情界面提供股票目录、报价快照和健康检查。</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api"><img src="../.github/readme/setup-cn.svg" alt="启动说明"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-FastAPI-067998" alt="FastAPI"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/stock-quote-api) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

## 从这里开始

启动 FastAPI 后先看 /api/health，再查看 /api/stocks 的返回结构。报价来自外部数据源，服务会短暂缓存结果。

[原项目说明](#reference)

在工程目录中运行

```sh
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

<details>
<summary>详细说明、操作与工程结构</summary>

## 项目简介

基于 AKShare 东方财富快照的三个接口：健康检查、36 只常见 A 股目录，以及按逗号分隔代码取实时行情。结果在内存中缓存 30 秒。

## 功能

- `GET /api/health` 健康检查；`GET /api/stocks` 返回 36 只常见 A 股；`GET /api/quotes?symbols=600519,000001` 返回实时行情。
- 使用 AKShare 的 `stock_zh_a_spot_em`（东方财富公开数据），带 30 秒内存缓存。
- 为静态前端开启 CORS；主机与端口可配置。
- 依赖很少：FastAPI、uvicorn 与 AKShare。

## 项目结构

```text
stock-quote-api/
├─ main.py            # FastAPI app and AKShare adapter
├─ requirements.txt
└─ README_CN.md / README_EN.md / README_CN.md
```

原详细说明：[工程参考 · Implementation notes](#reference)。

## 边界与说明

- 上游行情受东方财富、交易时段与访问频率影响；AKShare 返回 502 属于上游故障，不是后端缺陷。

</details>

<a name="reference"></a>

<details>
<summary>工程参考与历史实现 · Implementation notes</summary>

# A 股行情 FastAPI 后端

## 安装与启动

在 `backend` 目录执行：

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

接口：

- `GET /api/health`：健康检查。
- `GET /api/stocks`：返回内置的 36 只常见 A 股代码和名称。
- `GET /api/quotes?symbols=600519,000001`：返回实时行情。

每条行情统一包含 `symbol`、`name`、`code`、`price`、`change`、`open`、
`high`、`low`、`turnover` 字段。代码支持 `600519`、`sh.600519` 等形式。

## 数据来源与限制

行情正式来源是 [AKShare](https://akshare.akfamily.xyz/) 的
`stock_zh_a_spot_em` 接口（底层为东方财富公开行情数据）。服务只在内存中
缓存完整快照，默认缓存 30 秒；缓存过期后才会再次请求 AKShare。首次请求、
接口超时或数据源不可用时，服务返回 HTTP 502 和明确错误，不会伪造价格。

AKShare/上游数据可能受交易时间、网络、访问频率、停牌状态和数据源变化影响；
本服务不构成投资建议。`/api/stocks` 是静态代码目录，价格字段为 `null`，
需要实时值请调用 `/api/quotes`。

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

[↑ 回到顶部](#top)
