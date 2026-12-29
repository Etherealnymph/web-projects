<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress"><img src="../../../.github/readme/guanlan.svg" alt="In progress Skills" width="96"></a>
</p>

<h1 align="center">In progress Skills</h1>

<p align="center">
  <strong>Choose a skill by task and check its inputs and expected result.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../../../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../../../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress"><img src="../../../.github/readme/source-en.svg" alt="View files"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress"><img src="https://img.shields.io/badge/Type-Development%20tools-067998" alt="Development tools"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-8653a4" alt="MIT"></a>
</p>

<div align="center">

[Parent · Matt Pocock’s Skills](../../README_en.md) &nbsp;·&nbsp; [Site index](../../../README_EN.md) &nbsp;·&nbsp; [Home](https://etherealnymph.github.io/web-projects/) &nbsp;·&nbsp; [Subprojects](#children) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

[Source folder](https://github.com/Etherealnymph/web-projects/tree/main/skills-main/skills/in-progress)

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **chief-of-staff** | Track goals, progress and dependencies so long-running work can be handed off. | [中文](chief-of-staff/README_cn.md) · [EN](chief-of-staff/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/chief-of-staff/SKILL.md) |
| **claude-handoff** | Capture the task, key files and remaining checks for a fresh session. | [中文](claude-handoff/README_cn.md) · [EN](claude-handoff/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/claude-handoff/SKILL.md) |
| **loop-me** | Clarify the inputs, outputs and exceptions of a recurring workflow over several interviews. | [中文](loop-me/README_cn.md) · [EN](loop-me/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/loop-me/SKILL.md) |
| **setup-ts-deep-modules** | Define which interfaces one TypeScript package may import from another. | [中文](setup-ts-deep-modules/README_cn.md) · [EN](setup-ts-deep-modules/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/setup-ts-deep-modules/SKILL.md) |
| **software-factory** | Define a shared vocabulary for recurring tasks, execution states and deliverables. | [中文](software-factory/README_cn.md) · [EN](software-factory/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/software-factory/SKILL.md) |
| **writing-beats** | Plan one narrative beat at a time around what the reader needs next. | [中文](writing-beats/README_cn.md) · [EN](writing-beats/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/writing-beats/SKILL.md) |
| **writing-fragments** | Collect examples, details and fragments from an interview while preserving the original voice. | [中文](writing-fragments/README_cn.md) · [EN](writing-fragments/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/writing-fragments/SKILL.md) |
| **writing-shape** | Arrange rough fragments into an article and review the structure paragraph by paragraph. | [中文](writing-shape/README_cn.md) · [EN](writing-shape/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/skills-main/skills/in-progress/writing-shape/SKILL.md) |

<a name="reference"></a>

<details>
<summary>Implementation and usage notes</summary>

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
