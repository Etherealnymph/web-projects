<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="../.github/readme/guanlan.svg" alt="股市训练场" width="106"></a>
</p>

<h1 align="center">股市训练场</h1>

<p align="center">
  <strong>用模拟数据读懂行情图、持仓表和交易记录之间的关系。</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/stock-trading-simulator) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html"><img src="docs/screenshot.png" alt="股市训练场 · 界面预览" width="860"></a><br>
  <sub>股市训练场 · 界面预览</sub>
</p>

## 从这里开始

先看本地演示界面，切换分时与月线，再对照持仓和流水字段。页面用于模拟，外部报价依赖单独的行情服务。

[行情接口](../stock-quote-api/README_CN.md) · [内置服务](backend/README_cn.md) · [原项目说明](README.md)

<details>
<summary>详细说明、操作与工程结构</summary>

## 项目简介

面向 A 股投资的练习终端：行情、自选、模拟下单、持仓、交易记录与个人收支。内置行情快照可直接离线使用，也可以接本地 FastAPI 服务获取真实行情。

## 功能

- 总资产、可用资金、持仓市值与累计收益总览；分时 / 5 日 / 月线行情图。
- 自选行情、模拟下单、持仓、交易记录与盈亏核算。
- 财务管理：在交易账户之外记录日常支出。
- 新手课程与训练提示，例如仓位计算与单笔 2% 风险上限。
- 内置快照可离线运行；FastAPI 后端通过 AKShare 提供实时行情，带 30 秒缓存。
- 明确仅用于学习：不连接券商、不产生真实订单，也不构成投资建议。

## 项目结构

```text
stock-trading-simulator/
├─ stock-trading-simulator.html   # front end, open directly
├─ backend/                       # FastAPI + AKShare quote service
│  ├─ main.py
│  ├─ requirements.txt
│  └─ README.md
├─ docs/screenshot.png
└─ README.md / README_EN.md / README_CN.md
```

原详细说明：[工程参考 · Implementation notes](README.md#reference)。

## 边界与说明

- 行情来自 AKShare 封装的东方财富公开数据，非交易时段可能延迟或不可用。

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
