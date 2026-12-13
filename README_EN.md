# Guanlan · Web Projects

[简体中文](README_CN.md) · **English** · [Overview](README.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [Repository](https://github.com/Etherealnymph/web-projects)

Build circuits, compare simulation runs, review coursework and play 3D games in a browser. Start with [Games](docs/sections/games/README_EN.md), [Chip Workbench](docs/sections/workbench/README_EN.md) or [Study & Competitions](docs/sections/learning-quiz/README_EN.md).

[![Guanlan homepage](docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## Run locally

Download the repository with its directory structure intact. Run the following command from the root and open the [homepage](http://127.0.0.1:8123/).

```bash
python -m http.server 8123 --bind 127.0.0.1
```

- Open `index.html` to **browse the portal**. Tide Rush and Island Command work offline with WebGL 2 and hardware acceleration.
- Some labs use HTTP to load ES modules, WebAssembly or JSON. To **upload slides or create courses**, stop the static server on port 8123 and run `python courses/serve.py`.
- Forums, check-ins and online tools link to other sites. The [blog](blog-platform/README_EN.md) and [quote service](stock-quote-api/README_EN.md) need **separate backends**.

## Find a project and keep your progress

Press **Ctrl + K** or **⌘ K**, type a name or keyword, use the arrow keys and press Enter. Section filters and the search term are reflected in the URL. Use a card’s bookmark button, then open My Space on the homepage to see favorites and recent visits.

The browser stores theme preferences, bookmarks and progress. Before changing devices, browsers or site addresses, export progress from the [Course Center](courses/README_EN.md). Game records and note text have separate storage.

## Recent additions

Choose **最近收录** in the homepage directory for the 14 recent additions. The footer counts days, hours, minutes and seconds from **20 November 2026 at 00:00 Beijing time (UTC+8)**. It uses the same start time after a reload or device change.

When opened from a local file, pages that need HTTP point to the [setup guide](local-services.html). With the static server running, the portal opens them directly. Campus Market, Blog Platform and Stock Quote API each require a separate service.

| Project | What it does | Entry |
| --- | --- | --- |
| AnalogIC · Analog integrated circuits | Browse analog IC projects and Cadence pre-simulation reports, search for schematics and papers, and run CircuitJS experiments. | [Visit AnalogIC](https://etherealnymph.github.io/analogic/index.html) |
| GTA Shenzhen | Drive through Shenzhen or fly above the city skyline. | [gtashenzhen.com](https://gtashenzhen.com/?utmsource=threejs.cc&utm_medium=referral&utm_campaign=case_directory) |
| Wander Plan · Shanghai Lujiazui | Explore Lujiazui at full scale and visit Shanghai Tower’s observation deck at 546 metres. | [shanghai.kunkun1023.xyz](https://shanghai.kunkun1023.xyz/?utm_source=threejs.cc&utm_medium=referral&utm_campaign=case_directory) |
| Modu City | Explore the Bund, Lujiazui and Nanjing Road in an open-world Shanghai. | [modu.city](https://modu.city/) |
| tibo.dog | Dodge and dash with a pack of dogs in a 15-minute survival game. | [tibo.dog](https://tibo.dog/) |
| [OpenCircuit EDA 3.0](opencircuit-eda/index.html) | Build hierarchical schematics, edit netlists and measure waveforms with ngspice. | [Open](https://etherealnymph.github.io/web-projects/opencircuit-eda/index.html) · [Guide](opencircuit-eda/README.md) |
| [Virworld Harbor](virworld/index.html) | Explore the waterfront on foot, drive across the bridge or fly to the observation deck. | [Open](https://etherealnymph.github.io/web-projects/virworld/index.html) · [Guide](virworld/README.md) |
| [Virworld · Portal to Paintings](virworld/paintings.html) | Travel through four landscapes inspired by Chinese scroll paintings and collect twelve stamps. | [Open](https://etherealnymph.github.io/web-projects/virworld/paintings.html) · [Guide](virworld/README.md) |
| [IC Faculty Directory](IC.html) | Search UESTC faculty by name, research interests and courses. Save and compare profiles. | [Open](https://etherealnymph.github.io/web-projects/IC.html) |
| [Analog IC Team Recruitment](recruitment.html) | Review project roles, requirements and recruitment history for the 2027 UESTC student project. | [Open](https://etherealnymph.github.io/web-projects/recruitment.html) |
| [Island Command model library](island-command/models/index.html) | Preview and download 145 GLBs, including animated soldiers, groups, buildings and maps. | [Open](https://etherealnymph.github.io/web-projects/island-command/models/index.html) · [Guide](island-command/models/README_EN.md) |
| [Campus Market](local-services.html#campus-market) | Run the local Node.js demo to compare listings and post requests. | [Setup](https://etherealnymph.github.io/web-projects/local-services.html#campus-market) · [Guide](campus-market/README.md) |
| [Blog Platform](local-services.html#blog-platform) | Set up an invite-only blog with Express and MongoDB. | [Setup](https://etherealnymph.github.io/web-projects/local-services.html#blog-platform) · [Guide](blog-platform/README_EN.md) |
| [Stock Quote API](local-services.html#stock-quote-api) | Run the Python service for the stock simulator and check its health endpoint. | [Setup](https://etherealnymph.github.io/web-projects/local-services.html#stock-quote-api) · [Guide](stock-quote-api/README_EN.md) |

## Sections

The 11 sections contain 114 cards. [Site search](search.html) groups them by primary URL into 99 projects. A bookmark follows the same project across sections.

| Section | Cards | What you can do | Page and source |
| --- | --- | --- | --- |
| [Chip Workbench](docs/sections/workbench/README_EN.md) | 6 | Circuit simulation, OpenCircuit EDA, analog topologies and digital logic | [Visit](https://etherealnymph.github.io/web-projects/workbench.html) · [`workbench.html`](workbench.html) |
| [Personal Projects](docs/sections/personal-projects/README_EN.md) | 2 | Private writing and engineering notes | [Visit](https://etherealnymph.github.io/web-projects/personal-projects.html) · [`personal-projects.html`](personal-projects.html) |
| [Study & Competitions](docs/sections/learning-quiz/README_EN.md) | 6 | Courses, quizzes, competitions, faculty profiles and student projects | [Visit](https://etherealnymph.github.io/web-projects/learning-quiz.html) · [`learning-quiz.html`](learning-quiz.html) |
| [Daily Check-ins](docs/sections/checkin/README_EN.md) | 5 | Check-in pages and service dashboards | [Visit](https://etherealnymph.github.io/web-projects/checkin.html) · [`checkin.html`](checkin.html) |
| [Engineering Community](docs/sections/forum/README_EN.md) | 6 | Electronics forums, discussion boards and course notes | [Visit](https://etherealnymph.github.io/web-projects/forum.html) · [`forum.html`](forum.html) |
| [Local Projects](docs/sections/projects/README_EN.md) | 37 | Labs, tools, virtual worlds, 3D assets and local services | [Visit](https://etherealnymph.github.io/web-projects/projects.html) · [`projects.html`](projects.html) |
| [Games](docs/sections/games/README_EN.md) | 18 | Racing, capture the flag, sandboxes, city tours and painted landscapes | [Visit](https://etherealnymph.github.io/web-projects/games.html) · [`games.html`](games.html) |
| [Books](docs/sections/books/README_EN.md) | 3 | Chinese book search and reading portals | [Visit](https://etherealnymph.github.io/web-projects/books.html) · [`books.html`](books.html) |
| [AI Tools & Services](docs/sections/ai/README_EN.md) | 16 | Chat, creative tools and service dashboards | [Visit](https://etherealnymph.github.io/web-projects/ai.html) · [`ai.html`](ai.html) |
| [Electronic Design](docs/sections/eda/README_EN.md) | 12 | OpenCircuit EDA, datasheets, simulation models and online tools | [Visit](https://etherealnymph.github.io/web-projects/eda.html) · [`eda.html`](eda.html) |
| [Board & Module Guides](docs/sections/modules/README_EN.md) | 3 | Voice SDKs, board documentation and a technical glossary | [Visit](https://etherealnymph.github.io/web-projects/modules.html) · [`modules.html`](modules.html) |

## Games and assets

[![Games directory preview](docs/guanlan-games.jpg)](https://etherealnymph.github.io/web-projects/games.html)

- [Tide Rush](tide-rush/README_EN.md) · [Race audio](tide-rush/previews/sound.wav)
- [Island Command](island-command/README_EN.md) · [Exercise audio](island-command/previews/sound.wav)
- [Asset import guide](island-command/models/README_EN.md) · [145 GLB](island-command/models/manifest.json) · [ZIP](island-command/models.zip)

## Project guides

The page column uses the repository’s GitHub Pages URLs. Run your local checkout to see edits before publication.

| Project | Guides | Page | Description |
| --- | --- | --- | --- |
| **Island Command** | [EN](island-command/README_EN.md) · [中文](island-command/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/island-command/index.html) | A three-map capture-the-flag exercise with a reusable 3D asset library. |
| **Tide Rush** | [EN](tide-rush/README_EN.md) · [中文](tide-rush/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/tide-rush/index.html) | Jet-boat races, solo practice and aerial rolls. |
| **11th CICIEC** | [EN](ciciec/README_EN.md) · [中文](ciciec/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/ciciec/11ciciecindex.html) | Track directories, briefs, selection notes and sponsor profiles. |
| **Course Center** | [EN](courses/README_EN.md) · [中文](courses/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/courses/index.html) | Browse subjects, manage slides, look up terms and export progress. |
| **Emberfall** | [中文](emberfall/README.md) | [Open](https://etherealnymph.github.io/web-projects/emberfall/index.html) | Explore twenty fictional cities on foot or in vehicles in this first-person 3D game. |
| **Git collaboration and uploads** | [中文](deploy-to-github/README.md) | [Download page](https://etherealnymph.github.io/web-projects/index.html#git-tool) | A Windows tool for reviewing branch changes, fast-forwarding and uploading selected files. |
| **Digital Filter Lab** | [Source](digital-filter-lab/index.html) | [Open](https://etherealnymph.github.io/web-projects/digital-filter-lab/) | Compare digital filter responses. |
| **Analog Atlas** / 硅海图谱 | [EN](analog-atlas/README_EN.md) · [中文](analog-atlas/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/analog-atlas/) | Analog design-space explorer for oscillators, references and PLLs. |
| **Bilingual Dictionary** / 中英双语词典 | [EN](bilingual-dictionary/README_EN.md) · [中文](bilingual-dictionary/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/bilingual-dictionary/) | 1,684-entry EN⇄ZH dictionary for electronics and CS. |
| **Blog Platform** / 博客平台 | [EN](blog-platform/README_EN.md) · [中文](blog-platform/README_CN.md) | — | Express + MongoDB blog with invite-only accounts (server-side). |
| **Circuit Lab** / 观澜电路 | [EN](circuit-lab/README_EN.md) · [中文](circuit-lab/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/circuit-lab/) | Real ngspice WebAssembly circuit simulation workbench. |
| **Field Drift** / 场海 | [EN](field-drift/README_EN.md) · [中文](field-drift/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/field-drift/) | Electromagnetic drifting game, nine physics labs and a field studio. |
| **Fourier Contour** / 圆上之圆 | [EN](fourier-contour/README_EN.md) · [中文](fourier-contour/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/fourier-contour/) | Epicycle drawing and image → Fourier parameter documents. |
| **GM/ID Studio** / GM/ID 设计工作台 | [EN](gm-id-studio/README_EN.md) · [中文](gm-id-studio/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/gm-id-studio/dist/GM-ID-Studio.html) | gm/Id transistor sizing workbench on a TSMC 0.18 µm RF model card. |
| **Insight Space** / 体悟集 | [EN](insight-space/README_EN.md) · [中文](insight-space/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/insight-space/) | Private invite-only journal with optional Supabase backend. |
| **Life Guide** / 高性价比人生指南 | [EN](life-guide/README_EN.md) · [中文](life-guide/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) | 767 life recommendations scored by cost, payoff and evidence. |
| **Logic Loom** / 逻辑织机 | [EN](logic-loom/README_EN.md) · [中文](logic-loom/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/logic-loom/) | Build an 8-bit CPU from NAND gates in 20 levels. |
| **Math Competition** / 大学生数学竞赛 | [EN](math-competition/README_EN.md) · [中文](math-competition/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/math-competition/web/) | 208 competition problems with full solutions and a projector. |
| **Mini World** / 迷你世界 | [EN](mini-world/README_EN.md) · [中文](mini-world/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/mini-world/) | Browser 3D voxel sandbox with ten worlds and vehicles. |
| **Number Sense Trainer** / 数感训练场 | [EN](number-sense-trainer.src/README_EN.md) · [中文](number-sense-trainer.src/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/number-sense-trainer.html) |  |
| **OpenCircuit EDA** / 开源电路 EDA | [中文](opencircuit-eda/README.md) | [Open](https://etherealnymph.github.io/web-projects/opencircuit-eda/) | Build hierarchical schematics, edit netlists and measure waveforms with ngspice. |
| **Semiconductor Devices** / 半导体物理与器件 | [EN](semiconductor-devices/README_EN.md) · [中文](semiconductor-devices/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/semiconductor-devices/) | One-page-per-question semiconductor physics final review. |
| **Silicon Notes** / 硅间札记 | [EN](silicon-notes/README_EN.md) · [中文](silicon-notes/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/silicon-notes/) | Local-first chip-design notebook with evidence tracking. |
| **Tidal Soundscape** / 潮汐声景 | [EN](soundscape/README_EN.md) · [中文](soundscape/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/soundscape/) | 18-layer real-time synthesized soundscape mixer. |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [EN](spice-rf-calculator/README_EN.md) · [中文](spice-rf-calculator/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/spice-rf-calculator/spice-rf-calculator.html) | BSIM3v3 DC / small-signal / RF device calculator. |
| **Stock Trading Simulator** / 股市训练场 | [EN](stock-trading-simulator/README_EN.md) · [中文](stock-trading-simulator/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) | Simulated A-share trading terminal with optional quote API. |
| **Stock Quote API** / A 股行情后端 | [EN](stock-quote-api/README_EN.md) · [中文](stock-quote-api/README_CN.md) | — | FastAPI + AKShare quote service (server-side). |

## Single-page projects

| Project | Page | Description |
| --- | --- | --- |
| **Guanlan Portal** | [index.html](https://etherealnymph.github.io/web-projects/index.html) | Browse sections, search across projects and manage bookmarks. |
| **AI Tools Directory** | [ai-tools.html](https://etherealnymph.github.io/web-projects/ai-tools.html) | A curated directory of AI tools and services. |
| **Neon Rush 3D** | [neon-rush-3d.html](https://etherealnymph.github.io/web-projects/neon-rush-3d.html) | A neon-styled 3D endless runner built on local Three.js. |
| **Cat Playground** | [cat-playground.html](https://etherealnymph.github.io/web-projects/cat-playground.html) | A cat-themed interactive page. |
| **Cosmic History** | [cosmic-history.html](https://etherealnymph.github.io/web-projects/cosmic-history.html) | An interactive lesson on the origin and evolution of the solar system. |
| **DS-2000 Oscilloscope** | [ds-2000-oscilloscope.html](https://etherealnymph.github.io/web-projects/ds-2000-oscilloscope.html) | A simulated digital storage oscilloscope. |
| **DS-2000 Oscilloscope FFT** | [ds-2000-oscilloscope-fft.html](https://etherealnymph.github.io/web-projects/ds-2000-oscilloscope-fft.html) | The oscilloscope with FFT spectrum analysis. |
| **WaveScope** | [wave-scope.html](https://etherealnymph.github.io/web-projects/wave-scope.html) | View and inspect analog waveforms. |
| **Ecosystem Simulator** | [ecosystem-simulator.html](https://etherealnymph.github.io/web-projects/ecosystem-simulator.html) | Watch populations, resources and environment change over time. |
| **EMC Filter Lab** | [emc-filter-lab.html](https://etherealnymph.github.io/web-projects/emc-filter-lab.html) | Common-mode / differential-mode signals and EMC filters. |
| **ESP32C3 Panel** | [esp32c3-panel.html](https://etherealnymph.github.io/web-projects/esp32c3-panel.html) | An interactive control and hardware experiment page for ESP32C3. |
| **Fourier Legacy Lab** | [fourier-legacy.html](https://etherealnymph.github.io/web-projects/fourier-legacy.html) | The earlier Fourier experiment page, kept for comparison. |
| **Light Scattering Lab** | [light-scattering-lab.html](https://etherealnymph.github.io/web-projects/light-scattering-lab.html) | Rayleigh scattering, Mie scattering and geometric optics. |
| **PID Control Lab** | [pid-control-lab.html](https://etherealnymph.github.io/web-projects/pid-control-lab.html) | Visualise PID parameters against system response. |
| **PN Junction Lab** | [pn-junction-lab.html](https://etherealnymph.github.io/web-projects/pn-junction-lab.html) | PN-junction dynamics, parameters and characteristic curves. |
| **Vocabulary Quiz 180** | [vocabulary-quiz-180.html](https://etherealnymph.github.io/web-projects/vocabulary-quiz-180.html) | 180 English vocabulary multiple-choice questions. |
| **Sea War** | [seawar.html](https://etherealnymph.github.io/web-projects/seawar.html) | A Canvas real-time sea-territory strategy game with optional Supabase multiplayer. |
| **War Simulator** | [war-simulator.html](https://etherealnymph.github.io/web-projects/war-simulator.html) | A war simulation and strategy game. |
| **Lucky Slots** | [lucky-slots.html](https://etherealnymph.github.io/web-projects/lucky-slots.html) | A lightweight slot-machine game. |
| **Homework 1** | [homework-1.html](https://etherealnymph.github.io/web-projects/homework-1.html) | Course / lab homework page. |
| **Homework 3** | [homework-3.html](https://etherealnymph.github.io/web-projects/homework-3.html) | Course / lab homework page. |

## Maintenance and feedback

The [portal guide](assets/portal/README_EN.md) explains the catalog, navigation and cards. Include the page path, steps to reproduce, browser and a screenshot when reporting a problem.

[Original notes](README_ORIGINAL.md) · [Issues](https://github.com/Etherealnymph/web-projects/issues) · [Etherealnymph](https://github.com/Etherealnymph) · [2115487769@qq.com](mailto:2115487769@qq.com)
