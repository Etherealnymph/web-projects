<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/blob/main/poteto-prompts/matt-pocock/README_en.md"><img src="../../.github/readme/guanlan.svg" alt="Selected Matt Pocock Skills" width="96"></a>
</p>

<h1 align="center">Selected Matt Pocock Skills</h1>

<p align="center">
  <strong>Ten skills with Chinese prompt examples covering requirements, design, implementation and handoff.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/blob/main/poteto-prompts/matt-pocock/README_en.md"><img src="../../.github/readme/source-en.svg" alt="View files"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/blob/main/poteto-prompts/matt-pocock/README_en.md"><img src="https://img.shields.io/badge/Type-Development%20tools-067998" alt="Development tools"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-8653a4" alt="MIT"></a>
</p>

<div align="center">

[Parent · Poteto Prompts](../README_en.md) &nbsp;·&nbsp; [Site index](../../README_EN.md) &nbsp;·&nbsp; [Home](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [Subprojects](#children) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[README_en.md](#reference) · [Source folder](https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts/matt-pocock)

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **Engineering Skills<br>`matt-pocock/skills/engineering`** | Choose a skill by task and check its inputs and expected result. | [中文](skills/engineering/README_cn.md) · [EN](skills/engineering/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts/matt-pocock/skills/engineering) |
| **Productivity Skills<br>`matt-pocock/skills/productivity`** | Choose a skill by task and check its inputs and expected result. | [中文](skills/productivity/README_cn.md) · [EN](skills/productivity/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts/matt-pocock/skills/productivity) |

<a name="reference"></a>

<details>
<summary>Implementation and usage notes</summary>

<p align="center">
</p>

选自 Matt Pocock 的 [Skills for Real Engineers](https://github.com/mattpocock/skills)。本目录有 10 份英文技能原件、7 份配套参考文件和 7 条中文提示词。英文文件保留了上游的目录结构与 [MIT 许可证](LICENSE)。中文提示词是可直接粘贴到对话中的改写，把方括号替换为你的内容即可。

## 怎么选

| 遇到的问题 | 用哪一条 |
| --- | --- |
| 想法还没想透 | 用 `/grill-me` 梳理决策 |
| 要在现有项目中做新功能 | 用 `/grill-with-docs` 对齐需求、术语和历史决策 |
| 方向已定，需要开始分工 | 用 `/to-spec` 写规格，再用 `/to-tickets` 切出可验收的小任务 |
| 要实现功能或修复普通逻辑问题 | 用 `/tdd` 从失败测试开始 |
| 一个小改动要翻很多文件 | 用 `/improve-codebase-architecture` 找出值得调整的模块 |
| 换会话或换人继续做 | 用 `/handoff` 整理交接 |

完整的工程流程可以看 [Matt 的端到端演示](https://www.youtube.com/watch?v=M6mYodf0dJM&t=503s)。他也和 Lauren Tan 聊过 pstack、如何验证 AI 的改动，以及何时可以把更多工作交给 AI。[Matt 访谈土豆姐](https://www.youtube.com/watch?v=MN9dGgmLyso) · [土豆姐提示词合集](../README_en.md)

## 1. /grill-me，反过来采访我

```text
请追问我的计划：[计划]。把待定事项按决策依赖排好，每轮只问当前前提已经明确的问题。给每道题写出你的推荐答案和简短理由，同一轮问完就等我回复。能从现有资料查到的事实，请先自己查。等主要决策都敲定，给我一份共同理解的摘要，等我确认后再开始执行。
```

## 2. /grill-with-docs，带着项目资料追问需求

```text
我们准备在 [项目] 实现 [功能]。先读相关代码、项目术语表和架构决策记录。找出需求描述里含糊的词、与现有约定冲突的地方，以及只有我能决定的取舍。用具体的正常和例外场景来问我，每轮给出你的推荐答案。对齐后汇总需要补充的术语，挑出值得单独记录的长期决策。
```

## 3. /to-spec，把讨论整理成规格

```text
把已经确认的 [讨论、纪要或需求] 整理成本地 Markdown 规格草稿。包含面向用户的问题、拟议方案、用户故事、已定的接口或行为、如何从公开接口验证，以及范围外事项。指出还没定的决策，标清哪些会影响实现或验收。先给我审阅草稿。
```

## 4. /to-tickets，拆成可以逐个验收的任务

```text
把 [规格] 拆成一组小工单。每张工单要交付一段可以单独演示或测试的端到端行为。写清交付内容、验收条件和真正阻塞它的前置工单。先给出本地工单草案，标出可以立即开工的第一项。
```

## 5. /tdd，从一个会失败的行为测试写起

```text
为 [功能或普通逻辑问题] 做测试驱动开发。先确定通过哪个公开接口可以看到目标行为，并沿用项目原有的测试方式。每轮只选一个可观察行为，先写测试并运行确认它因预期原因失败，再用最小实现让它通过，接着处理下一段行为。测试应能在内部重构后继续验证同样的结果。最终给我关键测试的运行结果。
```

## 6. /improve-codebase-architecture，找值得深挖的模块

```text
审视 [模块或目录]，找出让近期改动难做的代码结构。优先定位必须跨很多文件才能理解的规则、把内部细节暴露给调用方的接口，以及难以通过现有接口测试的行为。给出最多三个候选，逐项说明代码依据、调整方向、可观察的收益和验证方法。先交付评审结果，由我选一项继续。
```

## 7. /handoff，给下一轮会话留交接

```text
围绕下一轮要做的 [目标]，生成一页交接文档。写明交接时间、已完成且有证据的工作、关键决策、仍待解决的问题、下一个可执行动作。对现有规格、测试和改动给路径，提醒接手者复核可能变化的状态。交接文档里省略凭据和不必要的敏感信息。
```

## GitHub 英文原件

| 技能 | 用途 | 来源 |
| --- | --- | --- |
| [grill-me](skills/productivity/grill-me/SKILL.md) | 反向采访计划 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) |
| [grilling](skills/productivity/grilling/SKILL.md) | 按决策依赖分轮提问，供采访技能调用 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) |
| [grill-with-docs](skills/engineering/grill-with-docs/SKILL.md) | 结合项目文档进行需求访谈 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/grill-with-docs/SKILL.md) |
| [domain-modeling](skills/engineering/domain-modeling/SKILL.md) | 统一领域术语，记录关键架构决策 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md) |
| [to-spec](skills/engineering/to-spec/SKILL.md) | 把已确认的需求整理成规格 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md) |
| [to-tickets](skills/engineering/to-tickets/SKILL.md) | 拆分可独立验收的工单 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-tickets/SKILL.md) |
| [tdd](skills/engineering/tdd/SKILL.md) | 用公开接口验证行为 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) |
| [improve-codebase-architecture](skills/engineering/improve-codebase-architecture/SKILL.md) | 找出值得重构的模块 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md) |
| [codebase-design](skills/engineering/codebase-design/SKILL.md) | 设计接口小、封装能力强的模块 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/engineering/codebase-design/SKILL.md) |
| [handoff](skills/productivity/handoff/SKILL.md) | 给下一轮会话写交接 | [GitHub](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md) |

上游的规格和工单技能可以配置 issue tracker。上面的中文版本将产出设为本地或待审阅草稿。作者的完整配置与安装方式见 [官方技能目录](https://www.aihero.dev/skills)。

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

[MIT](LICENSE) · Copyright (c) 2026 Matt Pocock

[↑ Back to top](#top)
