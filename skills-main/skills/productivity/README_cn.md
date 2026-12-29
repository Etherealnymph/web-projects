<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity"><img src="../../../.github/readme/guanlan.svg" alt="效率与协作技能" width="96"></a>
</p>

<h1 align="center">效率与协作技能</h1>

<p align="center">
  <strong>按任务选择技能，点开说明核对输入与预期结果。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity"><img src="../../../.github/readme/source-cn.svg" alt="查阅资料"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity"><img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-%E5%BC%80%E5%8F%91%E4%B8%8E%E6%9E%84%E5%BB%BA%E5%B7%A5%E5%85%B7-067998" alt="开发与构建工具"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-MIT-8653a4" alt="MIT"></a>
</p>

<div align="center">

[上级 · Matt Pocock 技能库](../../README_cn.md) &nbsp;·&nbsp; [站内目录](../../../README_CN.md) &nbsp;·&nbsp; [观澜首页](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [子项目](#children) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[查看目录](https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **方案追问 · grill-me** | 逐一澄清设计中的假设与取舍，记录已确认的决定。 | [中文](grill-me/README_cn.md) · [EN](grill-me/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/grill-me/SKILL.md) |
| **需求访谈 · grilling** | 围绕一项计划持续追问边界、目标和验收条件。 | [中文](grilling/README_cn.md) · [EN](grilling/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/grilling/SKILL.md) |
| **任务交接 · handoff** | 把目标、当前进度和下一步压缩成一份可接续的说明。 | [中文](handoff/README_cn.md) · [EN](handoff/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/handoff/SKILL.md) |
| **互动教学 · teach** | 从已有理解出发，用小练习检验一个新概念。 | [中文](teach/README_cn.md) · [EN](teach/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/teach/SKILL.md) |
| **决策问卷 · to-questionnaire** | 把仍缺答案的决定转成能交给相关人员的问卷。 | [中文](to-questionnaire/README_cn.md) · [EN](to-questionnaire/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/to-questionnaire/SKILL.md) |
| **换一种讲法 · wait-what** | 用更直观的例子重新解释刚才没有讲清的内容。 | [中文](wait-what/README_cn.md) · [EN](wait-what/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/wait-what/SKILL.md) |
| **智能体说明写作 · writing-for-agents** | 检查操作文档能否让执行者明确输入、限制和完成条件。 | [中文](writing-for-agents/README_cn.md) · [EN](writing-for-agents/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/writing-for-agents/SKILL.md) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

<p align="center">
</p>

General workflow tools, not code-specific.

## User-invoked

Reachable only when you type them (Claude Code: `disable-model-invocation: true`; Codex: `policy.allow_implicit_invocation: false` in `agents/openai.yaml`).

- **[grill-me](./grill-me/SKILL.md)**: Get relentlessly interviewed about a plan or design until every branch of the design tree is resolved.
- **[handoff](./handoff/SKILL.md)**: Compact the current conversation into a handoff document so another agent can continue the work.
- **[teach](./teach/SKILL.md)**: Teach the user a new skill or concept over multiple sessions, using the current directory as a stateful teaching workspace.
- **[to-questionnaire](./to-questionnaire/SKILL.md)**: Turn a decision you can't answer alone into a Markdown questionnaire for the one person who can (filled in async, or together over a meeting).
- **[wait-what](./wait-what/SKILL.md)**: Fire this the moment a message doesn't land. The agent re-pitches it with the context you're missing, in plain English, using your `GLOSSARY.md` vocabulary.

## Model-invoked

Model- or user-reachable (rich trigger phrasing so the model can reach for them).

- **[grilling](./grilling/SKILL.md)**: Interview the user relentlessly about a plan, decision, or idea until every branch of the design tree is resolved.
- **[writing-for-agents](./writing-for-agents/SKILL.md)**: Writing documents for agents: skills, AGENTS.md/CLAUDE.md, and any doc an agent reaches by a pointer.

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
