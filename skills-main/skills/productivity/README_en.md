<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity"><img src="../../../.github/readme/guanlan.svg" alt="Productivity Skills" width="96"></a>
</p>

<h1 align="center">Productivity Skills</h1>

<p align="center">
  <strong>Choose a skill by task and check its inputs and expected result.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity"><img src="../../../.github/readme/source-en.svg" alt="View files"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity"><img src="https://img.shields.io/badge/Type-Development%20tools-067998" alt="Development tools"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-8653a4" alt="MIT"></a>
</p>

<div align="center">

[Parent · Matt Pocock’s Skills](../../README_en.md) &nbsp;·&nbsp; [Site index](../../../README_EN.md) &nbsp;·&nbsp; [Home](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [Subprojects](#children) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[Source folder](https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/productivity)

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **grill-me** | Question design assumptions and track which trade-offs have been resolved. | [中文](grill-me/README_cn.md) · [EN](grill-me/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/grill-me/SKILL.md) |
| **grilling** | Interview the author of a plan about scope, goals and acceptance criteria. | [中文](grilling/README_cn.md) · [EN](grilling/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/grilling/SKILL.md) |
| **handoff** | Summarize goals, current progress and next steps for the next session. | [中文](handoff/README_cn.md) · [EN](handoff/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/handoff/SKILL.md) |
| **teach** | Build on prior knowledge and check a new concept with a short exercise. | [中文](teach/README_cn.md) · [EN](teach/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/teach/SKILL.md) |
| **to-questionnaire** | Turn unresolved decisions into questions for the people who can answer them. | [中文](to-questionnaire/README_cn.md) · [EN](to-questionnaire/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/to-questionnaire/SKILL.md) |
| **wait-what** | Explain a difficult point again through a more concrete example. | [中文](wait-what/README_cn.md) · [EN](wait-what/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/wait-what/SKILL.md) |
| **writing-for-agents** | Check whether an instruction document makes inputs, constraints and completion criteria clear. | [中文](writing-for-agents/README_cn.md) · [EN](writing-for-agents/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/productivity/writing-for-agents/SKILL.md) |

<a name="reference"></a>

<details>
<summary>Implementation and usage notes</summary>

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

[MIT](../../LICENSE) · Copyright (c) 2026 Matt Pocock

[↑ Back to top](#top)
