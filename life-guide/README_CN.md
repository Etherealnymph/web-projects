<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="../.github/readme/guanlan.svg" alt="高性价比人生指南 · 检索页" width="106"></a>
</p>

<h1 align="center">高性价比人生指南 · 检索页</h1>

<p align="center">
  <strong>按主题和证据等级查阅中文原书，再回到条目核对出处。</strong>
</p>

<p align="center">
  <a href="README_CN.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_EN.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web-067998" alt="Web"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-CC%20BY%204.0%20%2B%20MIT-8653a4" alt="CC BY 4.0 + MIT"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/life-guide) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/life-guide/"><img src="docs/screenshot.png" alt="高性价比人生指南 · 检索页 · 界面预览" width="860"></a><br>
  <sub>高性价比人生指南 · 检索页 · 界面预览</sub>
</p>

## 从这里开始

在检索页选择一个主题，打开条目查看来源与备注。英文说明介绍本站阅读界面，书的内容以中文原文为准。

[原书目录](README.md) · [生活自查](https://etherealnymph.github.io/web-projects/life-guide/selfcheck.html) · [上游电子版](https://github.com/eternity4719/HowToLiveBetter/releases/tag/epub-latest) · [原项目说明](README.md)

<details>
<summary>详细说明、操作与工程结构</summary>

## 项目简介

一份按性价比组织的可检索生活指南：每条建议都写明花的钱、时间和毅力，换回什么，证据等级，以及期刊或官方来源。它是备选单，不是任务清单。

## 功能

- 每条建议写明成本（金钱 / 时间 / 毅力）、收益、证据等级（A/B/C）与期刊或官方来源。
- 可按成本维度与人生处境筛选，并检索全部 767 条建议。
- 十一章内容，从“不要早死”到法律、金钱、保险、婚恋与出国。
- 生活自查、入门指南、长文、缩写词表与更新订阅。
- `skills/` 下的技能文件让 AI 助手能按书作答。

## 项目结构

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
└─ README.md / README_EN.md / README_CN.md
```

原详细说明：[README.md](README.md)。

## 边界与说明

- 内容按写作时中国大陆的现行规定整理；各地执行有差异，政策也会变化。它只是信息，不构成医疗、法律或投资建议。
- 内容源自上游 HowToLiveBetter 项目——见 `LICENSE` 与 `LICENSE-CODE`。

</details>

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **人生指南 · 章节检索 · life-decision-guide** | 按原书的章节位置定位条目，核对来源和注释。 | [中文](skills/life-decision-guide/README_cn.md) · [EN](skills/life-decision-guide/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/index.html) |
| **人生指南 · 章节检索 · Claude · life-decision-guide · Claude** | 按原书的章节位置定位条目，核对来源和注释。 | [中文](.claude/skills/life-decision-guide/README_cn.md) · [EN](.claude/skills/life-decision-guide/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/index.html) |
| **人生指南 · 自查页** | 按主题阅读自查问题，回到对应章节核对原文。 | [中文](guides/selfcheck/README_cn.md) · [EN](guides/selfcheck/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/selfcheck.html) |
| **Life Guide Reader · 工程工具<br>`tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/life-guide/tools) |
| **人生指南 · 正文章节<br>`guides/chapters`** | 按章节查阅原书，结合来源与备注理解条目。 | [中文](guides/chapters/README_cn.md) · [EN](guides/chapters/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) |

<a name="stars"></a>

## ⭐ Star 趋势与认可

喜欢这份中文与英文导览，可以[⭐ 给 web-projects 点 Star](https://github.com/Etherealnymph/web-projects)。原作者与授权见下方。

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

原书正文采用 [CC BY 4.0](LICENSE)，代码采用 [MIT](LICENSE-CODE)。转载时请保留原作署名。

[↑ 回到顶部](#top)
