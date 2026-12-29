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

[行情接口](../stock-quote-api/README_CN.md) · [内置服务](backend/README_cn.md) · [原项目说明](#reference)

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
│  └─ README_CN.md
├─ docs/screenshot.png
└─ README_CN.md / README_EN.md / README_CN.md
```

原详细说明：[工程参考 · Implementation notes](#reference)。

## 边界与说明

- 行情来自 AKShare 封装的东方财富公开数据，非交易时段可能延迟或不可用。

</details>

<a name="reference"></a>

<details>
<summary>工程参考与历史实现 · Implementation notes</summary>

# 股市训练场

这是一个“前端页面 + FastAPI 后端 + AKShare 行情适配”的股票模拟训练项目。

## 目录结构

```text
stock-trading-simulator/
├─ stock-trading-simulator.html       # 模拟交易前端，可直接用浏览器打开
├─ README_CN.md             # 项目使用说明
└─ backend/
   ├─ main.py            # FastAPI 服务和 AKShare 行情接口
   ├─ requirements.txt   # Python 依赖
   └─ README_CN.md          # 后端接口说明
```

## 快速启动

### 1. 创建 Python 虚拟环境

在本目录打开 PowerShell：

```powershell
cd D:\Project\html\stock-trading-simulator
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

如果 PowerShell 禁止执行激活脚本，也可以不激活环境，直接使用：

```powershell
.\.venv\Scripts\python.exe -m pip install -r .\backend\requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 2. 安装依赖

```powershell
python -m pip install -r .\backend\requirements.txt
```

### 3. 启动后端

```powershell
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

看到下面的地址说明后端已启动：

```text
http://127.0.0.1:8000
```

### 4. 打开前端

保持后端窗口运行，然后双击打开：

```text
stock-trading-simulator.html
```

也可以在浏览器访问：

```text
file:///D:/Project/html/stock-trading-simulator/stock-trading-simulator.html
```

打开页面后点击“刷新行情”，前端会从本地 FastAPI 服务请求 AKShare 行情。

## API 地址

| 地址 | 作用 |
|---|---|
| `GET /api/health` | 检查服务是否正常 |
| `GET /api/stocks` | 获取支持的股票代码目录 |
| `GET /api/quotes?symbols=600519,000001` | 获取指定股票实时行情 |

例如：

```text
http://127.0.0.1:8000/api/health
http://127.0.0.1:8000/api/stocks
http://127.0.0.1:8000/api/quotes?symbols=600519,000001
```

## 功能

- 36 只常见 A 股行情目录
- AKShare 正式行情接口
- 30 秒内存缓存，降低上游请求频率
- 模拟买入、卖出和持仓成本计算
- A 股 100 股一手规则
- 模拟佣金计算
- T+1 卖出限制
- 交易记录和日常支出记录
- 浏览器本地保存训练数据
- 后端暂时不可用时使用内置快照继续练习
- 侧边栏支持总览、交易练习、我的持仓、财务管理、新手课程、交易记录和设置页面切换

## 数据说明

行情由 AKShare 的 `stock_zh_a_spot_em` 接口获取，底层数据来自东方财富公开行情。
行情受交易时间、网络、接口限流和上游服务状态影响。后端请求失败时会返回明确错误，
前端会提示后端不可用并回退到内置快照。

本项目仅用于学习和模拟训练，不构成任何投资建议。模拟交易不会连接真实券商，也不会产生真实订单。

## 常见问题

### 页面显示“后端未连接”

确认后端启动命令仍在运行，并检查：

```text
http://127.0.0.1:8000/api/health
```

如果返回：

```json
{"status":"ok","service":"a-share-quotes"}
```

说明后端正常，刷新前端页面即可。

### AKShare 返回 502

这通常表示上游行情源暂时不可用、网络连接中断、非交易时段数据源异常或请求频率过高。
稍后重新点击“刷新行情”即可。项目不会在后端伪造实时价格。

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
