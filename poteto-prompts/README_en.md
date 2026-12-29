<a name="top"></a>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts"><img src="../.github/readme/guanlan.svg" alt="Poteto Prompts" width="106"></a>
</p>

<h1 align="center">Poteto Prompts</h1>

<p align="center">
  <strong>Adapt reusable prompts to everyday engineering questions.</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-off.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-on.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts"><img src="../.github/readme/source-en.svg" alt="View files"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts"><img src="https://img.shields.io/badge/Platform-Markdown-067998" alt="Markdown"></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-8653a4" alt="MIT"></a>
</p>

<div align="center">

[Site index](../README_EN.md) &nbsp;·&nbsp; [Download center](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [Files](https://github.com/Etherealnymph/web-projects/tree/main/poteto-prompts) &nbsp;·&nbsp; [Subprojects](#children) · [⭐ Star](#stars)

</div>

## Start here

Pick a template by Lauren Tan and replace the bracketed context. Compare it with the original to check that your goal and constraints are explicit.

[Project notes](#reference)

<a name="children"></a>

## Subprojects and entry points

| Project | Description | README | Entry |
| --- | --- | --- | --- |
| **Selected Matt Pocock Skills** | Ten skills with Chinese prompt examples covering requirements, design, implementation and handoff. | [中文](matt-pocock/README_cn.md) · [EN](matt-pocock/README_en.md) | [Files](https://github.com/Etherealnymph/web-projects/blob/main/poteto-prompts/matt-pocock/README_en.md) |

<a name="reference"></a>

<details>
<summary>Implementation and usage notes</summary>

这里收录 10 条可直接复制到 Codex、Cursor 或其他 AI 对话中的中文模板。用你的项目和需求替换方括号内的内容。文末附有三份从 GitHub 保存的英文技能原件。

作者是 [Lauren Tan（GitHub @poteto）](https://github.com/poteto)，她的 pstack 发布在 [cursor/plugins](https://github.com/cursor/plugins/blob/main/pstack/README.md)。下文的浏览量来自 [2026 年 12 月 6 日的社区存档](https://poteto.fyi/en/sources/)。

## 1. 许愿式编程

下面四个点子出自同一条帖子，存档约 **456 万浏览、3.82 万赞**。目标可以定得很高，最终按测试和实测数据验收。 [X 原帖](https://x.com/poteto/status/2126754224843473374) · [原帖存档](https://nitter.rdrama.net/poteto/status/2126754224843473374)

### 1.1 把它提速 100 倍

原文短句：`make this 100x faster`。

```text
把 [具体页面、流程或函数] 的 [指标，例如 95% 的请求在多久内完成] 提速 100 倍，同时保持对外行为一致。先用代表性输入记录基线并定位瓶颈，再评估能带来数量级改进的方案。用同一套命令、数据和环境测量改前改后，给出原始结果、实际提速倍数和剩余瓶颈。如果离目标还有差距，说明原因。
```

### 1.2 删掉一半代码

原文短句：`delete half the codebase without breaking anything`。

```text
在保持 [模块] 的公开接口、功能和兼容性的前提下，尝试把手写生产代码减少一半。先明确行数口径和必须保持的行为，再找可以合并的重复路径、无效分支和多余抽象。用相同口径报告改前改后的行数，并运行能覆盖主要调用场景的测试。
```

### 1.3 把修过的 Bug 变成属性测试

```text
翻查 [模块] 的已修复 Bug，从每个案例提炼一条适用于一类输入的行为规则。优先把能泛化的规则变成属性测试，用生成的数据覆盖边界和业务组合，并保留有代表性的历史用例。交付 Bug、行为规则与测试的对应关系，说明哪些案例仍适合用固定回归用例。
```

### 1.4 找出隐含不变量

```text
找出 [模块或状态机] 依赖但尚未明文表达的不变量。对每条写明它在哪些状态下成立、依赖什么前提，以及哪些操作可能破坏它。能形式化检查的给出模型和结果。发现反例时，用最小的输入或状态序列说明规则在哪一步失效。列出验证范围内仍未覆盖的情况。
```

## 2. 审计 AGENTS.md、规则和技能说明

原帖存档约 **201 万浏览、1.82 万赞**。下面是可先在本地试跑的中文改写。 [X 原帖](https://x.com/poteto/status/2128595523787431957) · [原帖存档](https://poteto.fyi/en/prompts/)

```text
审计 [仓库] 中提供给 AI 的 AGENTS.md、技能、编辑器规则和架构说明。列出文件、字节数及它们实际影响的任务。逐条标记重复信息、能自动执行的约束，以及仍需人判断的规则。给出适合改成类型、linter、CI 检查或测试的条目。

选 1～2 个有客观验收标准的真实任务，提前写好评分表和保留门槛。对照三种配置：现有全部说明、仅领域说明、仅最小入口说明。每种配置从同一代码基线独立运行三次，唯一变量是提供给 AI 的说明。检查每次实际读了哪些文件，用自动化测试和不知道分组的评估者给产物评分。

给出各组结果、每条说明带来的收益和拟删清单。先在隔离副本中验证配置，把长期修改作为待审阅的建议。
```

## 3. 先用自己的话复述需求（/in-your-own-words）

适合发完长需求或语音描述后，检查 AI 是否理解到位。原帖存档约 **87 万浏览、1.36 万赞**。 [X 原帖](https://x.com/poteto/status/2104744961904394699) · [GitHub 技能](https://github.com/cursor/plugins/blob/main/pstack/skills/in-your-own-words/SKILL.md)

```text
用你自己的话复述我想达成的目标、我正在解决的问题，以及你认为交付完成时应该看到什么。把我已经明确说过的要求和你推断的假设标出来。若某个假设会改变交付结果，先问我最关键的问题。
```

## 4. Be empirical，用实测说话

适合排查问题、比较方案或验证完工，可以接在任何任务提示词后面。原帖存档约 **46 万浏览、9300 赞**。 [X 原帖](https://x.com/poteto/status/2127183911050690606)

```text
Be empirical. 对每个关键结论，找一个能直接验证它的最小实验、测试或测量。写出执行的命令、输入、环境、观察结果和结论。把推断标成推断。遇到无法验证的部分，说明缺少什么证据。
```

## 5. /reframe，把模糊需求换成专业表达

适合感觉明确却说不出术语时，例如「提交后我想让按钮马上有反馈」。作者关于专业词汇的帖子存档约 **122 万浏览**，她在后续回复中推荐了这个技能。 [X 原帖](https://x.com/poteto/status/2128224903812006072) · [GitHub 技能](https://github.com/cursor/plugins/blob/main/pstack/skills/reframe/SKILL.md)

```text
结合我的描述和相关文件，帮我准确命名 [我想要的效果或要解决的问题]。如果有几种合理解释，给出各自的判断依据。教我最有用的专业术语，说明每个词具体对应我描述的哪一部分，并给出能看到这个做法的实例。最后用最贴切的词重写我的需求。
```

## 6. /sharpen，把同一件事做深

适合已有初稿，想提高结果的专业程度。 [GitHub 技能](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md)

```text
在 [原任务] 的范围内把这份需求做深。指出有经验的人会补哪项关键工作、会看哪些一手材料、会用什么方法和工具，以及什么外部证据能确认结果。把这些写进一份可直接发给 AI 的提示词。能用小实验解决的选择就要求先做原型，涉及产品取舍或个人偏好的选择交给我决定。当前只输出改写后的提示词。
```

## 7. 反向采访，把工作经验说清楚

适合把常做的工作交给 AI，或者目标还没成形时。 [作者文章《Automate Anything with Grok Bot》](https://x.com/poteto/status/2123159537016533493) · [中文分享](https://developer.cloud.tencent.com/article/2805425)

```text
我想把 [工作或目标] 交给你，但有些经验还没说清楚。请采访我，一次问一个最能改变结果的问题，逐步弄清我怎么做决定、用哪些信息、怎么验收，以及什么时候需要找我。拿几个常见和例外场景讲一遍你会怎么做，根据我的反馈整理出一份我可以确认的任务说明。
```

## GitHub 英文原件

| 技能 | 本地原件 | GitHub 来源 |
| --- | --- | --- |
| /in-your-own-words | [in-your-own-words.md](in-your-own-words.md) | [SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/in-your-own-words/SKILL.md) |
| /reframe | [reframe.md](reframe.md) | [SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/reframe/SKILL.md) |
| /sharpen | [sharpen.md](sharpen.md) | [SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md) |

这三份英文文件由 Lauren Tan 编写，随附 [MIT 许可证](LICENSE)。

</details>

<a name="stars"></a>

## ⭐ Star history & acknowledgements

If this bilingual guide helped you, [⭐ Star web-projects on GitHub](https://github.com/Etherealnymph/web-projects). See the original credits below.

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

© 2026 Lauren Tan · [MIT](LICENSE). Retain the copyright and license notices. Third-party assets have their own terms.

[↑ Back to top](#top)
