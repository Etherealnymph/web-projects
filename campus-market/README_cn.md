<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market"><img src="../.github/readme/guanlan.svg" alt="知集 · 校园经验库" width="106"></a>
</p>

<h1 align="center">知集 · 校园经验库</h1>

<p align="center">
  <strong>把一个校园问题写成悬赏，也可以先查已有的经验帖。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market"><img src="../.github/readme/setup-cn.svg" alt="启动说明"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Node.js-067998" alt="Node.js"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/campus-market) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market"><img src="docs/desktop.png" alt="知集 · 校园经验库 · 界面预览" width="860"></a><br>
  <sub>知集 · 校园经验库 · 界面预览</sub>
</p>

## 从这里开始

先从本机演示搜索一篇经验帖，再比较同类条目。请使用虚构资料，演示账号共享数据。站内信息币仅用于模拟。

[原项目说明](#reference)

在工程目录中运行

```sh
npm ci --ignore-scripts
npm start
```

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **知集网页客户端** | 依据本地启动说明运行服务，再用演示数据检查搜索和帖子详情。 | [中文](public/README_cn.md) · [EN](public/README_en.md) | [启动](https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market) |
| **Zhiji Campus Exchange · 数据结构** | 查阅数据表、访问策略和数据维护脚本的定义。 | [中文](supabase/README_cn.md) · [EN](supabase/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/campus-market/supabase) |
| **Zhiji Campus Exchange · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/campus-market/tests) |
| **知集 · 校园经验库 · 集市服务** | 查看商品信息、用户身份和数据库操作怎样衔接。本地启动步骤见上级说明。 | [中文](src/README_cn.md) · [EN](src/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

知集面向单校试点。学生可以检索和比价、购买一份已有的经验，也可以把具体问题写成悬赏，请一位同学交付。站内只接受文字。信息币用于消费和奖励，不对应人民币，不支持提现、兑换和用户间转账。

![知集商城桌面截图](docs/desktop.png)

[手机端截图](docs/mobile.png) · [接入 Supabase](supabase/SETUP.md) · [数据库脚本](supabase/schema.sql)

## 在 Windows 体验

安装 Node.js 24 后双击 [start.cmd](start.cmd)。启动器在缺少依赖时安装生产依赖，然后运行本地服务并打开网页。首次安装需要能访问 npm。已经启动时直接访问 [本机商城](http://127.0.0.1:8317/)，同一数据目录请只运行一个实例。

也可在本目录使用命令行。

```powershell
npm ci --ignore-scripts
npm start
```

使用 Ctrl+C 停止服务。仓库首页、GitHub Pages 和直接双击 HTML 都无法提供认证与交易接口。演示只监听本机回环地址。在手机上体验可使用浏览器的设备模拟，实机访问应搭建带 HTTPS 的正式站点。

## 五分钟走完核心流程

1. 首次进入使用「林小满」。选「比价」并点两到三份经验，查看价格、预览和作者。退出比价后，选一份 8 币的经验，付款解锁。点击顶部币数看余额与流水。
2. 在「个人中心」打开订单。24 小时内可以说明描述不符等问题并申请仲裁。点击头像切换到「知集小管家」，再次点击头像进入管理后台，核对原订单和正文快照，可裁定退款或付款。
3. 切回「林小满」，在悬赏大厅接下「舟舟」的跨专业保研任务，提交至少 8 字的交付内容。切到「舟舟」，在个人中心查看交付并确认验收。25 币订单按默认费率销毁 1.25 币，接单人到账 23.75 币。
4. 发布一篇实验室阅读经验，检查「我的发布」里的待审核状态。点头像切换管理员复核后，其他人才能浏览。用「欢迎私聊讨论通勤」测试替换，用「求本学期试卷」测试拦截。管理员可查阅命中日志，查阅操作单独留痕。
5. 在钱包签到和模拟充值。签到与充值额度按北京时间零点重置。演示模式中的学校、人物、内容和历史交易均为示例。演示账号共享同一份本地数据，请勿填写真实个人信息。

## 交易规则

| 操作 | 规则 |
| --- | --- |
| 信息币供给 | 注册 30 币，每日签到 2 币，每日模拟充值不超过 100 币 |
| 商品 | 可免费，付费标价 1～100 整币。付款时保存正文快照，24 小时内可申诉。退款撤回站内阅读权限 |
| 悬赏 | 标价 1～300 整币，发布即托管。通过审核后开始计算 7 天接单期，接单前可撤销。无人接单或接单后 48 小时未交付，全额退还 |
| 验收 | 私密交付后 48 小时内确认或申诉。超时自动付给接单人。普通旁观者看不到交付正文 |
| 争议 | 暂停结算，由未参与该笔交易的管理员裁决。已开始履约的悬赏被下架也会转入仲裁 |
| 平台抽成 | 默认成交额的 5%，在创建订单时锁定。成功结算才从收入中扣除并销毁，退款不扣。没有平台可支配的抽成余额 |

账本以百分之一币为最小单位，抽成四舍五入到该单位。卖家在流水中能分别看到交易收入和平台抽成销毁。可用余额、未结算托管额和已销毁总额之和应等于累计发放额。管理后台显示托管与销毁总量。抽成只减少流通量，不能保证稳定物价。

## 数据和权限

- `public/` 是网页和本地绘制的 SVG 插图。服务仅允许读取指定页面资源。所有业务操作都经由同源的 `POST /api`。
- `server.mjs` 负责请求、会话、限流和到期任务。`src/auth.mjs` 对接 Supabase 邮箱验证码。正式模式没有演示入口和示例数据。
- `src/market.mjs` 在事务内维护订单、余额和流水。`src/views.mjs` 只向买家返回已购正文，区分公开预览、双方交付、审核和仲裁视图。管理员在处理审核、举报、申诉时可读取相关证据。
- `src/db.mjs` 的演示模式使用本地 PGlite，正式模式使用 Supabase PostgreSQL。两种模式使用同一个 SQL schema。为确保单校试点的一致性，每个业务事务使用同一个 PostgreSQL 事务级咨询锁。每分钟、启动时和接口操作时均检查到期记录，停机期间不会实时执行，恢复时补处理。
- `src/safety.mjs` 对商品、悬赏、交付、帖子、评论、昵称、举报和申诉等执行服务端过滤。黑名单和内置红线优先，白名单仅对普通替换生效。涉及导师、实验室等关键词的公开发布和科研实验分类进入人工复核。
- 命中原文用 AES-256-GCM 加密，默认 30 天自动清理。查阅写入管理员操作记录。该期限针对命中原文，订单、审核结论和其他业务数据有独立用途。规则过滤可能有误判或漏判，不能代替人工审核、投诉处理和正式合规评估。

## 目录与备份

项目源码、界面、配置示例、文档和测试均在此目录。为避免上层静态站点公开数据库，默认运行数据独立保存。Windows 使用 `%LOCALAPPDATA%\zhiji-market\`，其他系统使用 `~/.local/share/zhiji-market/`。

- `demo/pg/` 保存演示数据库，`demo/audit.key` 是本地日志密钥。停机时一起备份并限制访问。
- `config.env` 保存可选配置。可用 `CAMPUS_DATA` 指向一个全新的私有目录获得独立演示数据。测试使用内存库。
- 正式账号和数据不会从演示库自动迁移。不要上传密钥、数据库、真实邮箱或生产配置。

## 自动化检查

```powershell
npm ci --ignore-scripts
npm test
npm run ui
```

`npm test` 使用内存 PostgreSQL，覆盖并发购买与抢单、账户余额、退币、到期结算、申诉、日志、审核及 Supabase OTP 请求契约。测试时钟可以直接推进到截止时刻。

`npm run ui` 需要本机的 Chrome、Edge 或 Chromium。可通过环境变量 `BROWSER_PATH` 指定浏览器可执行文件。测试启动临时本机服务，核对 360～1440 像素布局、交易操作、管理员复核和模拟学校邮箱登录，输出在 `test-results/`。正式邮件和远程数据库需要按[接入说明](supabase/SETUP.md)单独联调。

## 首版边界

适用于小规模验证。当前列表和个人流水一次性读取，后台业务使用串行事务。扩大学校规模前需要分页、按订单细化锁、负载测试、告警和独立的到期任务监控。首版没有真实收款、附件、外链、提现、学生证件采集或跨校互通。退款只能撤回站内访问，无法收回买家此前另行保存的内容。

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
