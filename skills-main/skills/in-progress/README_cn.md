<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress"><img src="../../../.github/readme/guanlan.svg" alt="试验中技能" width="96"></a>
</p>

<h1 align="center">试验中技能</h1>

<p align="center">
  <strong>按任务选择技能，点开说明核对输入与预期结果。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress"><img src="../../../.github/readme/source-cn.svg" alt="查阅资料"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress"><img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-%E5%BC%80%E5%8F%91%E4%B8%8E%E6%9E%84%E5%BB%BA%E5%B7%A5%E5%85%B7-067998" alt="开发与构建工具"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-MIT-8653a4" alt="MIT"></a>
</p>

<div align="center">

[上级 · Matt Pocock 技能库](../../README_cn.md) &nbsp;·&nbsp; [站内目录](../../../README_CN.md) &nbsp;·&nbsp; [观澜首页](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [子项目](#children) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[查看目录](https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **长期任务协调 · chief-of-staff** | 记录长期目标、进度和依赖，让多项工作能按顺序交接。 | [中文](chief-of-staff/README_cn.md) · [EN](chief-of-staff/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/chief-of-staff/SKILL.md) |
| **会话交接 · claude-handoff** | 保留当前任务、重要文件和待验证事项，方便下一次会话继续。 | [中文](claude-handoff/README_cn.md) · [EN](claude-handoff/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/claude-handoff/SKILL.md) |
| **工作流程访谈 · loop-me** | 逐轮澄清重复工作的输入、输出和例外条件。 | [中文](loop-me/README_cn.md) · [EN](loop-me/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/loop-me/SKILL.md) |
| **TypeScript 依赖边界 · setup-ts-deep-modules** | 用依赖规则约束包与包之间可以访问的接口。 | [中文](setup-ts-deep-modules/README_cn.md) · [EN](setup-ts-deep-modules/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/setup-ts-deep-modules/SKILL.md) |
| **软件交付流程 · software-factory** | 为日常任务、运行状态和交付结果建立一致的定义。 | [中文](software-factory/README_cn.md) · [EN](software-factory/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/software-factory/SKILL.md) |
| **文章叙事结构 · writing-beats** | 一次推进一个段落的叙事目标，决定读者接下来需要什么。 | [中文](writing-beats/README_cn.md) · [EN](writing-beats/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/writing-beats/SKILL.md) |
| **写作素材采集 · writing-fragments** | 从访谈提取例子、细节和片段，保留原始表达。 | [中文](writing-fragments/README_cn.md) · [EN](writing-fragments/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/writing-fragments/SKILL.md) |
| **文章结构编辑 · writing-shape** | 把零散片段排成文章，并逐段检查结构选择。 | [中文](writing-shape/README_cn.md) · [EN](writing-shape/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/writing-shape/SKILL.md) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

<p align="center">
</p>

Beta. These skills are public on purpose: try them and tell me what breaks. They're excluded from the plugin and the top-level README until they graduate to a stable bucket, they get no docs pages, and they can change or disappear without warning.

The plugin won't give you these. Install one directly:

```bash
npx skills@latest add mattpocock/skills --skill=<name>
```

- **[loop-me](./loop-me/SKILL.md)**: Grill yourself into implementable workflow specs over multiple sessions, using the current directory as a stateful workspace. User-invoked.
- **[writing-beats](./writing-beats/SKILL.md)**: Shape an article as a journey of beats, choose-your-own-adventure style. Pick a starting beat, write only that beat, then pivot to the next, until the article reaches a natural end.
- **[writing-fragments](./writing-fragments/SKILL.md)**: Grilling session that mines you for fragments (heterogeneous nuggets of writing) and appends them to a single document as raw material for a future article.
- **[writing-shape](./writing-shape/SKILL.md)**: Take a markdown file of raw material and shape it into an article paragraph by paragraph, arguing format choices at each step.
- **[claude-handoff](./claude-handoff/SKILL.md)**: Hand the current conversation off to a fresh background agent that picks up the work immediately, seeded with a handoff summary via `claude --bg`. User-invoked.
- **[setup-ts-deep-modules](./setup-ts-deep-modules/SKILL.md)**: Wire dependency-cruiser into a TypeScript repo so each package is a deep module: implementation hidden in subfolders, reachable only through its entry-point files, tests exercising it through those. User-invoked.
- **[software-factory](./software-factory/SKILL.md)**: Shared language for designing a software factory: the tasks it runs and the services it plugs into. Call it alongside a grilling session. User-invoked.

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

[MIT](../../LICENSE) · Copyright (c) 2026 Matt Pocock

[↑ 回到顶部](#top)
