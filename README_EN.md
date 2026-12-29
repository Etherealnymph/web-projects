# Guanlan · Web Projects

Keep [web-games](https://github.com/Etherealnymph/web-games), [web-education](https://github.com/Etherealnymph/web-education) and [web-assets](https://github.com/Etherealnymph/web-assets) alongside this checkout. [Publishing guide](docs/SITES.md) · [Downloads](https://github.com/Etherealnymph/web-projects/releases)

[简体中文](README_CN.md) · **English** · [Overview](README.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [Repository](https://github.com/Etherealnymph/web-projects)

Build circuits, compare simulation runs, review coursework and play 3D games in a browser. Start with [Games](portal/docs/sections/games/README_EN.md), [Chip Workbench](portal/docs/sections/workbench/README_EN.md) or [Study & Competitions](portal/docs/sections/learning-quiz/README_EN.md).

[![Guanlan homepage](portal/docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## Run locally

Download the repository with its directory structure intact. Run the following command from the root and open the [homepage](http://127.0.0.1:8123/).

```bash
python ../web-education/courses/serve.py
```

- Open `index.html` to **browse the portal**. Tide Rush and Island Command work offline with WebGL 2 and hardware acceleration.
- Some labs use HTTP to load ES modules, WebAssembly or JSON. To **upload slides or create courses**, use the local course server above.
- Forums, check-ins and online tools link to other sites. The [blog](blog-platform/README_EN.md) and [quote service](stock-quote-api/README_EN.md) need **separate backends**.

Open each game’s `index.html` directly. RailVista, Breakwater, SkyArc, Signal Journey and SimQuest require WebGL. Start SimQuest with [transient analysis](https://etherealnymph.github.io/web-games/simquest/lab.html#tran) and compare three curves in a [parameter sweep](https://etherealnymph.github.io/web-games/simquest/lab.html#step).

For 25v25 in Breakwater, run `npm ci` and `npm start` in `breakwater`, then open the [room host](http://127.0.0.1:8194/). See the [LAN setup](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md) for other devices.

## Project layout

- [Home](index.html) opens the [portal sections](portal/docs/sections/README_EN.md). Each section has an HTML page under `portal/`. The shared catalog and navigation live in [portal/assets](portal/assets/README_EN.md).
- Each project keeps its pages, assets, source and tests together. For example, [Number Sense Trainer](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) includes its build script, and [SEAWAR](https://github.com/Etherealnymph/web-games/blob/main/seawar/README.md) includes its configuration and test harness. [DS-2000](https://etherealnymph.github.io/web-education/ds-2000/index.html) includes an [FFT edition](https://etherealnymph.github.io/web-education/ds-2000/fft.html).
- GitHub Pages and `python ../web-education/courses/serve.py` use the same [legacy paths](portal/assets/legacy.js). Direct file links and a plain static server require the current paths. Bookmarks saved inside the portal follow the new addresses.
- See the [static export guide](docs/PAGES.md) and [Git instructions](docs/DEPLOY.md). On Windows, extract [GitHub Deploy](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/deploy-to-github.zip) in full before launching it.

## Find a project and keep your progress

Press **Ctrl + K** or **⌘ K**, type a name or keyword, use the arrow keys and press Enter. Section filters and the search term are reflected in the URL. Use a card’s bookmark button, then open My Space on the homepage to see favorites and recent visits.

The browser stores theme preferences, bookmarks and progress. Before changing devices, browsers or site addresses, export progress from the [Course Center](https://github.com/Etherealnymph/web-education/blob/main/courses/README_EN.md). Game records and note text have separate storage.

## Downloads

The [Download Center](https://etherealnymph.github.io/web-projects/portal/downloads.html) lists 6 Android apps, 5 cross-platform packages, 11 Windows programs, 3 Codex skill bundles and 4 math practice papers. See the [software list](tools/README.md) and [ZIP checksums](tools/SHA256SUMS).

**Keep your data when updating.** All 22 apps include **Check for updates** in Settings. Install this first release over the existing app. On Android and APK-compatible HarmonyOS devices, download the update in the app or select a local APK. Confirm the upgrade when the system asks. Keep the existing installation if its signing identity differs. On Windows, save your work, choose to install on exit and close the app normally. Web clients refresh after confirmation.

[Update guide](SuiteKit/README.md) · [Upgrade tests](SuiteKit/VERIFICATION.md) · [Static export and size check](docs/PAGES.md) · [Icon gallery](SuiteKit/icons.png)

### FolioNest 1.2.0

[Open library](FolioNest/index.html) · [Windows and Android](https://github.com/Etherealnymph/web-projects/releases/download/packages-068cfcdd8d2e33b5/FolioNest-1-2-0-712b9fd89317647b.zip) · [APK](https://github.com/Etherealnymph/web-projects/releases/download/packages-068cfcdd8d2e33b5/FolioNest-1-2-0-9eed612d9119d949.apk) · [User guide](FolioNest/README.md) · [Verification](FolioNest/VERIFICATION.md)

[Hear a bilingual sample](SuiteKit/previews/FolioNest-1.2.0.wav) or [try the English male voice](SuiteKit/previews/FolioNest-English-M2-1.2.0.wav). FolioNest reads whole English sentences, switches to Mandarin within mixed passages and continues across chapters offline. Choose an English voice, adjust pauses or listen to a selection. Drag to turn pages. Tablets get a compact bookshelf, a single settings page and collapsible whiteboard controls. Add recordings and time bookmarks to notebooks and export them together as ZIP files.

1. Create a library and import a book or lecture. Installed apps verify the destination, parse the book and save its record before attempting to remove the original. You can keep both copies. HarmonyOS tablets that support APKs use the Android build. The web library stores a copy in this browser.
2. Describe a passage in **AI 找书**. Follow the folder trail or jump to the matching page. Search works offline. To use a model, enter a compatible HTTPS endpoint, model and API key under the gear icon. The service receives the question and candidate excerpts. Keys and chats last for the session.
3. Compare passages from two books or open a PDF next to a whiteboard. Correct local OCR results before indexing them. The installed editions save notes next to the book. Export as Markdown, TXT, PDF, PNG or JSON. Legacy DOC and PPT readers focus on text.

### LayerPin

[LayerPin 1.1.1](portal/downloads.html#layerpin) opens URLs in a pinnable WebView2 window. You can also send the current page to your default browser.

### PocketArcade 3.0.0 and Starbloom 2.2.1

[Library](PocketArcade/web/index.html) · [Universal 3.0.0](https://etherealnymph.github.io/web-projects/portal/downloads.html#pocketarcade) · [Starbloom web](https://etherealnymph.github.io/web-games/starbloom/index.html) · [Windows](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/Starbloom-2.2.1.zip)

[Tablet 3.0.0](https://etherealnymph.github.io/web-projects/portal/downloads.html#pocketarcade-tablet) keeps the white launcher icon. Both editions include Mistport, Frostblade and Cloudbanner with nine extra challenges. The universal edition has 104 offline titles and the tablet edition has 103.

Open any of the 55 universal entries or the 54 tablet entries in the app or the default browser. Choose the default in Settings. Starbloom also runs offline. Press M for the atlas, F to ride or read a story, V to change the camera and R to switch between following and steering. On a phone, steer and climb with the left stick and set your speed on the right. Tap the pause button to hover.

### OrbitPix 2.1.1

[Video editor](OrbitPix/app/index.html#video) · [Guide](OrbitPix/使用说明.md) · [Downloads](portal/downloads.html#orbitpix)

Extract Chinese and English text from photos and video frames locally. Review timed captions and export TXT, Markdown, SRT or VTT. Speech transcription requires a compatible service.

Reorder clips, adjust playback speed, insert title cards and export individual cuts as a ZIP. The editor includes Chinese and English captions and five offline voice presets. Connect a compatible service for speech recognition and live subtitle translation.

### InkRun 1.4.0 for Android and the web

[Open in browser](inkrun-online/index.html) · [URL after deployment](https://etherealnymph.github.io/web-projects/inkrun-online/index.html)

Browse filenames in natural A–Z order. Copy a document or individual paragraphs and listen offline in both the editor and the reader. Include the stylesheet, scripts and images with a local HTML file to keep relative links working.

[APK](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.apk) · [Full ZIP with source](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.zip) · [Guide](InkRun/README.md) · [Completion preview](SuiteKit/previews/symbols.png) · [Script types](SuiteKit/previews/scripts.png)

1. Define `areaWidth` and `areaOf` in one file, then type `area`. Select the variable or choose `areaOf()` to put the cursor between the parentheses. Existing arguments stay intact. The editor also recognizes Chinese names.
2. Type an opening bracket or quote to insert its partner, or select text to wrap it. Completion and automatic pairing have separate switches in editor settings. Both work offline.
3. Tap **+** and choose **SH** or **BAT**. New Shell scripts use LF and Windows batch files use CRLF. Opening a script preserves its line endings. Edit and save scripts on Android and run them in the appropriate shell.

## [Campuses and paintings](portal/sights.html)

[Chengdu · UESTC](https://etherealnymph.github.io/web-assets/uestc-campus/index.html) · [Zhuhai No. 1](https://etherealnymph.github.io/web-assets/zhuhai-no1/index.html) · [Wuhan · HUST](https://etherealnymph.github.io/web-assets/hust-coaster/index.html) · [Controls and sources](portal/docs/sections/sights/README_EN.md)

[A Thousand Li of Rivers and Mountains](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan) · [Dwelling in the Fuchun Mountains](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun) · [Nymph of the Luo River](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen) · [Along the River During the Qingming Festival](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming)

**Three campuses, four paintings and 90 stops.** Space starts or pauses the ride. Press G to request or cancel a stop, N to switch between loops and a single lap, Y for weather, I to go indoors and U to launch a drone. Use M for campus directions and O to compare a suggested viewpoint or your own view with the original handscroll. While rowing, drag to look around and press C to follow the boat. Keep [campus-ride](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README.md) alongside the projects for offline WebGL 2 visits.

[North residence halls](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=ride&t=159&play=1) · [Southwest corner](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=ride&t=265&play=1) · [Row in the rain](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun&mode=boat&stop=2&weather=3) · [Handscroll guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md)

## Recent additions

Choose **最近收录** in the homepage directory for the 42 recent additions. The footer counts days, hours, minutes and seconds from **20 November 2026 at 00:00 Beijing time (UTC+8)**. It uses the same start time after a reload or device change.

When opened from a local file, pages that need HTTP point to the [setup guide](portal/local-services.html). With the static server running, the portal opens them directly. Campus Market, Blog Platform and Stock Quote API each require a separate service.

[Three-stage push](https://etherealnymph.github.io/web-games/breakwater/index.html#push) · [Escape over New York](https://etherealnymph.github.io/web-games/skyarc/index.html#escape) · [Gameplay tests (Chinese)](portal/docs/sections/games/scenery-test.md)

[Manual departure](https://etherealnymph.github.io/web-games/railvista/index.html?new=1) · [Platform walk](https://etherealnymph.github.io/web-games/railvista/index.html?route=guinan&train=cr400bf&start=1&view=2&hour=8) · [Steam cab](https://etherealnymph.github.io/web-games/railvista/index.html?route=mist&train=night&view=2&hour=7&start=1) · [Beijing to Shanghai](https://etherealnymph.github.io/web-games/railvista/index.html?route=city&train=cr400bfb&view=2&long=1&hour=9&mode=0) · [Drive test (Chinese)](https://github.com/Etherealnymph/web-games/blob/main/railvista/DRIVE-TEST.md) · [Coastal window seat](https://etherealnymph.github.io/web-games/railvista/index.html?route=sea&train=express&view=3&mode=1) · [Precision stop](https://etherealnymph.github.io/web-games/railvista/index.html?route=mist&train=steam&mode=3&view=2) · [Five-stop service](https://etherealnymph.github.io/web-games/railvista/index.html?mode=4&train=metro) · [Interception](https://etherealnymph.github.io/web-games/skyarc/index.html#intercept) · [Bombing range](https://etherealnymph.github.io/web-games/skyarc/index.html#strike)

Breakwater starts solo play on Easy. Press Esc to change the difficulty during a battle. Try a [night landing](https://etherealnymph.github.io/web-games/breakwater/index.html#beach), [carrier takeoff](https://etherealnymph.github.io/web-games/breakwater/index.html#carrier), [rocket barrage](https://etherealnymph.github.io/web-games/breakwater/index.html#barrage) or [New York flight](https://etherealnymph.github.io/web-games/skyarc/index.html#manhattan). Each preset opens an editable setup. [RailVista, Breakwater and SkyArc tests (Chinese)](portal/docs/sections/games/field-test.md) · [Earlier tests](portal/docs/sections/games/verification.md) · [128 simulation exercises](https://github.com/Etherealnymph/web-games/blob/main/simquest/COMMANDS.md)

| Project | What it does | Entry |
| --- | --- | --- |
| [RailVista](https://etherealnymph.github.io/web-games/railvista/index.html) | Choose from 40 train formations on 20 mainland Chinese routes. Use the same control stand across 12 views, explore platforms and collect 264 station stamps. | [Guide](https://github.com/Etherealnymph/web-games/blob/main/railvista/README.md) |
| [Breakwater](https://etherealnymph.github.io/web-games/breakwater/index.html) | Lead a squad through three objectives. Choose from four difficulty levels in 100v100 solo play or host a 25v25 room on a LAN. | [Guide](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md) |
| [SkyArc](https://etherealnymph.github.io/web-games/skyarc/index.html) | Choose from 149 airports, four aircraft and eight missions. Evade patrols and track bomb drops in a live inset. | [Guide](https://github.com/Etherealnymph/web-games/blob/main/skyarc/README.md) |
| [Signal Journey](https://etherealnymph.github.io/web-games/signal-journey/index.html) | Place components along a PCB trace, check timing, then cross a radio link to a second chip. | [Guide](https://github.com/Etherealnymph/web-games/blob/main/signal-journey/README.md) |
| [SimQuest](https://etherealnymph.github.io/web-games/simquest/index.html) | Explore a 3D PCB and chip, trace faults and tune circuits. The lab includes 128 bilingual exercises. | [Guide](https://github.com/Etherealnymph/web-games/blob/main/simquest/README.md) |
| [UESTC · Qingshuihe](https://etherealnymph.github.io/web-assets/uestc-campus/index.html) | 26 stops · 8.62 km · 05:13 | [Guide](https://github.com/Etherealnymph/web-assets/blob/main/uestc-campus/README.md) |
| [Zhuhai No. 1 High School](https://etherealnymph.github.io/web-assets/zhuhai-no1/index.html) | 14 stops · 2.61 km · 02:33 | [Guide](https://github.com/Etherealnymph/web-assets/blob/main/zhuhai-no1/README.md) |
| [HUST · Main campus](https://etherealnymph.github.io/web-assets/hust-coaster/index.html) | 17 stops · 7.34 km · 03:55 | [Guide](https://github.com/Etherealnymph/web-assets/blob/main/hust-coaster/README.md) |
| [A Thousand Li of Rivers and Mountains](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan) | Blue-green peaks, waterwheel and covered bridge · 7 stops | [Ride](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan&mode=ride&play=1) · [Guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [Dwelling in the Fuchun Mountains](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun) | Reed beds, fishing rafts and riverside cottages · 8 stops | [Ride](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun&mode=ride&play=1) · [Guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [Nymph of the Luo River](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen) | River encounters, cloud chariot and barge · 8 stops | [Ride](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen&mode=ride&play=1) · [Guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [Along the River During the Qingming Festival](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming) | Grain boats, Rainbow Bridge and open shops · 10 stops | [Ride](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming&mode=ride&play=1) · [Guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [WaferLab · 晶圆工坊](https://etherealnymph.github.io/web-education/hemt/index.html) | Fabricate and test a GaN HEMT in a first-person cleanroom. | [WaferLab](https://github.com/Etherealnymph/web-education/blob/main/hemt/README.md) |
| [HumanBench](humanbench/index.html) | Answer 27 questions, view a six-axis chart and review each solution. | [Offline version](humanbench/outputs/20261222-humanbench/Humanbench.html) |
| [FolioNest](FolioNest/index.html) | Listen offline, drag to turn pages, compare sources and add handwritten notes or audio. | [Visit](https://etherealnymph.github.io/web-projects/FolioNest/index.html) · [Guide](FolioNest/README.md) |
| [InkRun](inkrun-online/index.html) | Copy whole documents or paragraphs, listen offline, edit Markdown and run code. | [Visit](https://etherealnymph.github.io/web-projects/inkrun-online/index.html) · [Guide](InkRun/README.md) |
| [LayerPin](portal/downloads.html#layerpin) | Keep a window on top and browse in a separate pinnable WebView2 window. | [Visit](https://etherealnymph.github.io/web-projects/portal/downloads.html#layerpin) · [Guide](tools/README.md) |
| [Starbloom](https://etherealnymph.github.io/web-games/starbloom/index.html) | Ride any of twelve companions through planetary rings, follow their lead or steer with two touch controls. Discover six myths, including three at the Moon Palace. | [Visit](https://etherealnymph.github.io/web-games/starbloom/index.html) · [Guide](https://github.com/Etherealnymph/web-games/blob/main/starbloom/README.md) |
| [Field Drift](https://etherealnymph.github.io/web-education/field-drift/index.html) | Fly through E, D, B and H fields, compare slices and tackle seven missions. | [Visit](https://etherealnymph.github.io/web-education/field-drift/index.html) · [Guide](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) |
| [AI Tools Directory](ai-tools/index.html) | Open 9 Chinese and 4 international AI services by logo, including MiniMax China and GLM. | [Visit](https://etherealnymph.github.io/web-projects/ai-tools/index.html) · [Guide](ai-tools/README.md) |
| [Perilune](https://etherealnymph.github.io/web-games/lunar-descent/index.html) | Land a lunar module and rewind to retry a rescue after a fault. | [Visit](https://etherealnymph.github.io/web-games/lunar-descent/index.html) · [Guide](https://github.com/Etherealnymph/web-games/blob/main/lunar-descent/README.md) |
| [Rune Relay](PocketArcade/web/extra/runes.html) | Switch rune rules to solve eight puzzles. | [Visit](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/runes.html) · [Guide](PocketArcade/README.md) |
| [Hexbloom](PocketArcade/web/extra/hex.html) | Plant seeds on a hex grid and capture flower cores. | [Visit](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/hex.html) · [Guide](PocketArcade/README.md) |
| [Riftwing](https://etherealnymph.github.io/web-games/riftwing/index.html) | Pilot a fighter through planetary rings, intercept torpedoes and take on the flagship. | [Visit](https://etherealnymph.github.io/web-games/riftwing/index.html) · [Guide](https://github.com/Etherealnymph/web-games/blob/main/riftwing/README.md) |
| [Cellarium](https://etherealnymph.github.io/web-games/cellarium/index.html) | Compare cellular automata side by side and rewind their population history. | [Visit](https://etherealnymph.github.io/web-games/cellarium/index.html) · [Guide](https://github.com/Etherealnymph/web-games/blob/main/cellarium/README.md) |
| [OrbitPix](OrbitPix/app/index.html) | Extract text from images and video frames, split and join videos, add title cards, bilingual subtitles and offline voiceovers. Edit images and build multi-angle views. | [Visit](https://etherealnymph.github.io/web-projects/OrbitPix/app/index.html) · [Guide](OrbitPix/README.md) |
| [Download Center](portal/downloads.html) | Find 22 software packages, three skill bundles and four math practice papers by platform and format. | [Visit](https://etherealnymph.github.io/web-projects/portal/downloads.html) · [Guide](tools/README.md) |
| [StreamHarbor](portal/downloads.html#streamharbor) | Download web videos on Windows and Android. | [Visit](https://etherealnymph.github.io/web-projects/portal/downloads.html#streamharbor) · [Guide](streamharbor/README.md) |
| [Invoice Studio](invoice-studio/index.html) | Rename PDF invoices locally, split them by budget and find possible unreimbursed invoices from the paid amount. | [Open](https://etherealnymph.github.io/web-projects/invoice-studio/) · [Guide](invoice-studio/README.md) |
| AnalogIC · Analog integrated circuits | Browse analog IC projects and Cadence pre-simulation reports, search for schematics and papers, and run CircuitJS experiments. | [Visit AnalogIC](https://etherealnymph.github.io/analogic/index.html) |
| GTA Shenzhen | Drive through Shenzhen or fly above the city skyline. | [gtashenzhen.com](https://gtashenzhen.com/?utmsource=threejs.cc&utm_medium=referral&utm_campaign=case_directory) |
| Wander Plan · Shanghai Lujiazui | Explore Lujiazui at full scale and visit Shanghai Tower’s observation deck at 546 metres. | [shanghai.kunkun1023.xyz](https://shanghai.kunkun1023.xyz/?utm_source=threejs.cc&utm_medium=referral&utm_campaign=case_directory) |
| Modu City | Explore the Bund, Lujiazui and Nanjing Road in an open-world Shanghai. | [modu.city](https://modu.city/) |
| tibo.dog | Dodge and dash with a pack of dogs in a 15-minute survival game. | [tibo.dog](https://tibo.dog/) |
| [Virworld Harbor](https://etherealnymph.github.io/web-assets/virworld/index.html) | Explore the waterfront on foot, drive across the bridge or fly to the observation deck. | [Open](https://etherealnymph.github.io/web-assets/virworld/index.html) · [Guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/README.md) |
| [Virworld · Portal to Paintings](https://etherealnymph.github.io/web-assets/virworld/paintings.html) | Explore four paintings by rail, on foot, by boat or by drone. Choose from 33 stops and seven weather settings, then compare a view to its scroll. | [Open](https://etherealnymph.github.io/web-assets/virworld/paintings.html) · [Guide](https://github.com/Etherealnymph/web-assets/blob/main/virworld/README.md) |
| [IC Faculty Directory](https://etherealnymph.github.io/web-education/ic-faculty/index.html) | Search UESTC faculty by name, research interests and courses. Save and compare profiles. | [Open](https://etherealnymph.github.io/web-education/ic-faculty/index.html) |
| [Analog IC Team Recruitment](https://etherealnymph.github.io/web-education/recruitment/index.html) | Review project roles, requirements and recruitment history for the 2027 UESTC student project. | [Open](https://etherealnymph.github.io/web-education/recruitment/index.html) |
| [Island Command model library](https://etherealnymph.github.io/web-games/island-command/models/index.html) | Preview and download 145 GLBs, including animated soldiers, groups, buildings and maps. | [Open](https://etherealnymph.github.io/web-games/island-command/models/index.html) · [Guide](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README_EN.md) |
| [Campus Market](portal/local-services.html#campus-market) | Run the local Node.js demo to compare listings and post requests. | [Setup](https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market) · [Guide](campus-market/README.md) |
| [Blog Platform](portal/local-services.html#blog-platform) | Set up an invite-only blog with Express and MongoDB. | [Setup](https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform) · [Guide](blog-platform/README_EN.md) |
| [Stock Quote API](portal/local-services.html#stock-quote-api) | Run the Python service for the stock simulator and check its health endpoint. | [Setup](https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api) · [Guide](stock-quote-api/README_EN.md) |

## Sections

The 12 sections contain 145 cards. [Site search](portal/search.html) groups them by primary URL into 124 projects. A bookmark follows the same project across sections.

| Section | Cards | What you can do | Page and source |
| --- | --- | --- | --- |
| [Chip Workbench](portal/docs/sections/workbench/README_EN.md) | 6 | Circuit simulation, analog topologies and digital logic | [Visit](https://etherealnymph.github.io/web-projects/portal/workbench.html) · [`portal/workbench.html`](portal/workbench.html) |
| [Personal Projects](portal/docs/sections/personal-projects/README_EN.md) | 2 | Private writing and engineering notes | [Visit](https://etherealnymph.github.io/web-projects/portal/personal-projects.html) · [`portal/personal-projects.html`](portal/personal-projects.html) |
| [Study & Competitions](portal/docs/sections/learning-quiz/README_EN.md) | 5 | Courses, quizzes, competitions, faculty profiles and student projects | [Visit](https://etherealnymph.github.io/web-projects/portal/learning-quiz.html) · [`portal/learning-quiz.html`](portal/learning-quiz.html) |
| [Daily Check-ins](portal/docs/sections/checkin/README_EN.md) | 5 | Check-in pages and service dashboards | [Visit](https://etherealnymph.github.io/web-projects/portal/checkin.html) · [`portal/checkin.html`](portal/checkin.html) |
| [Engineering Community](portal/docs/sections/forum/README_EN.md) | 6 | Electronics forums, discussion boards and course notes | [Visit](https://etherealnymph.github.io/web-projects/portal/forum.html) · [`portal/forum.html`](portal/forum.html) |
| [Local Projects](portal/docs/sections/projects/README_EN.md) | 49 | Labs, tools, downloads, virtual worlds and local services | [Visit](https://etherealnymph.github.io/web-projects/portal/projects.html) · [`portal/projects.html`](portal/projects.html) |
| [Games](portal/docs/sections/games/README_EN.md) | 29 | Rail journeys, global flight, combat, circuit labs, racing and city tours | [Visit](https://etherealnymph.github.io/web-projects/portal/games.html) · [`portal/games.html`](portal/games.html) |
| [Campuses and paintings](portal/docs/sections/sights/README_EN.md) | 7 | Three campuses and four paintings, with loop rides, walks, drones and original scrolls | [Visit](https://etherealnymph.github.io/web-projects/portal/sights.html) · [`portal/sights.html`](portal/sights.html) |
| [Books](portal/docs/sections/books/README_EN.md) | 5 | Personal libraries, reading notes and Chinese book catalogs | [Visit](https://etherealnymph.github.io/web-projects/portal/books.html) · [`portal/books.html`](portal/books.html) |
| [AI Tools & Services](portal/docs/sections/ai/README_EN.md) | 17 | Chat, creative tools and service dashboards | [Visit](https://etherealnymph.github.io/web-projects/portal/ai.html) · [`portal/ai.html`](portal/ai.html) |
| [Electronic Design](portal/docs/sections/eda/README_EN.md) | 11 | Datasheets, simulation models and online tools | [Visit](https://etherealnymph.github.io/web-projects/portal/eda.html) · [`portal/eda.html`](portal/eda.html) |
| [Board & Module Guides](portal/docs/sections/modules/README_EN.md) | 3 | Voice SDKs, board documentation and a technical glossary | [Visit](https://etherealnymph.github.io/web-projects/portal/modules.html) · [`portal/modules.html`](portal/modules.html) |

## Games and assets

[![Games directory preview](portal/docs/guanlan-games.jpg)](https://etherealnymph.github.io/web-projects/portal/games.html)

- [Tide Rush](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_EN.md) · [Race audio](https://etherealnymph.github.io/web-games/tide-rush/previews/sound.wav)
- [Island Command](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_EN.md) · [Exercise audio](https://etherealnymph.github.io/web-games/island-command/previews/sound.wav)
- [Asset import guide](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README_EN.md) · [145 GLB](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/manifest.json) · [ZIP](https://etherealnymph.github.io/web-games/island-command/models.zip)

## Project guides

The page column uses the repository’s GitHub Pages URLs. Run your local checkout to see edits before publication.

| Project | Guides | Page | Description |
| --- | --- | --- | --- |
| **Island Command** | [EN](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_EN.md) · [中文](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_CN.md) | [Open](https://etherealnymph.github.io/web-games/island-command/index.html) | A three-map capture-the-flag exercise with a reusable 3D asset library. |
| **Tide Rush** | [EN](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_EN.md) · [中文](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_CN.md) | [Open](https://etherealnymph.github.io/web-games/tide-rush/index.html) | Jet-boat races, solo practice and aerial rolls. |
| **Course Center** | [EN](https://github.com/Etherealnymph/web-education/blob/main/courses/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/courses/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/courses/index.html) | Browse subjects, manage slides, look up terms and export progress. |
| **Emberfall** | [中文](https://github.com/Etherealnymph/web-games/blob/main/emberfall/README.md) | [Open](https://etherealnymph.github.io/web-games/emberfall/index.html) | Explore twenty fictional cities on foot or in vehicles in this first-person 3D game. |
| **Git collaboration and uploads** | [中文](deploy-to-github/README.md) | [Download page](https://etherealnymph.github.io/web-projects/index.html#git-tool) | A Windows tool for reviewing branch changes, fast-forwarding and uploading selected files. |
| **Invoice Studio** | [Guide](invoice-studio/README.md) | [Open](https://etherealnymph.github.io/web-projects/invoice-studio/) | Process PDFs in the browser or use the local launcher to enter absolute paths. |
| **Digital Filter Lab** | [Source](https://etherealnymph.github.io/web-education/digital-filter-lab/index.html) | [Open](https://etherealnymph.github.io/web-education/digital-filter-lab/) | Compare digital filter responses. |
| **Analog Atlas** / 硅海图谱 | [EN](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/analog-atlas/) | Analog design-space explorer for oscillators, references and PLLs. |
| **Bilingual Dictionary** / 中英双语词典 | [EN](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/bilingual-dictionary/) | 1,684-entry EN⇄ZH dictionary for electronics and CS. |
| **Blog Platform** / 博客平台 | [EN](blog-platform/README_EN.md) · [中文](blog-platform/README_CN.md) | — | Express + MongoDB blog with invite-only accounts (server-side). |
| **Circuit Lab** / 观澜电路 | [EN](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/circuit-lab/) | Real ngspice WebAssembly circuit simulation workbench. |
| **Field Drift** / 场海 | [EN](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/field-drift/) | Fly through E, D, B and H fields, compare slices and tackle seven missions. |
| **Fourier Contour** / 圆上之圆 | [EN](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/fourier-contour/) | Epicycle drawing and image → Fourier parameter documents. |
| **GM/ID Studio** / GM/ID 设计工作台 | [EN](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) | gm/Id transistor sizing workbench on a TSMC 0.18 µm RF model card. |
| **Insight Space** / 体悟集 | [EN](insight-space/README_EN.md) · [中文](insight-space/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/insight-space/) | Private invite-only journal with optional Supabase backend. |
| **Life Guide** / 高性价比人生指南 | [EN](life-guide/README_EN.md) · [中文](life-guide/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) | 767 life recommendations scored by cost, payoff and evidence. |
| **Logic Loom** / 逻辑织机 | [EN](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/logic-loom/) | Build an 8-bit CPU from NAND gates in 20 levels. |
| **Math Competition** / 大学生数学竞赛 | [EN](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/math-competition/web/) | 208 competition problems with full solutions and a projector. |
| **Mini World** / 迷你世界 | [EN](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README_EN.md) · [中文](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README_CN.md) | [Open](https://etherealnymph.github.io/web-games/mini-world/) | Browser 3D voxel sandbox with ten worlds and vehicles. |
| **Number Sense Trainer** / 数感训练场 | [EN](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) | Play seven modes including Make 24 and mental sprints. Collect stars across 12 stops, try a daily challenge and revisit missed problems. |
| **Semiconductor Devices** / 半导体物理与器件 | [EN](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/semiconductor-devices/) | One-page-per-question semiconductor physics final review. |
| **Silicon Notes** / 硅间札记 | [EN](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/silicon-notes/) | Local-first chip-design notebook with evidence tracking. |
| **Tidal Soundscape** / 潮汐声景 | [EN](soundscape/README_EN.md) · [中文](soundscape/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/soundscape/) | 18-layer real-time synthesized soundscape mixer. |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [EN](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README_CN.md) | [Open](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) | BSIM3v3 DC / small-signal / RF device calculator. |
| **Stock Trading Simulator** / 股市训练场 | [EN](stock-trading-simulator/README_EN.md) · [中文](stock-trading-simulator/README_CN.md) | [Open](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) | Simulated A-share trading terminal with optional quote API. |
| **Stock Quote API** / A 股行情后端 | [EN](stock-quote-api/README_EN.md) · [中文](stock-quote-api/README_CN.md) | — | FastAPI + AKShare quote service (server-side). |

## Standalone web projects

| Project | Page | Description |
| --- | --- | --- |
| **[Guanlan Portal](portal/README.md)** | [index.html](https://etherealnymph.github.io/web-projects/index.html) | Browse sections, search across projects and manage bookmarks. |
| **[AI Tools Directory](ai-tools/README.md)** | [ai-tools/index.html](https://etherealnymph.github.io/web-projects/ai-tools/index.html) | Open 9 Chinese and 4 international AI services by logo, including MiniMax China and GLM. |
| **[Neon Rush 3D](https://github.com/Etherealnymph/web-games/blob/main/neon-rush-3d/README.md)** | [neon-rush-3d/index.html](https://etherealnymph.github.io/web-games/neon-rush-3d/index.html) | A neon-styled 3D endless runner built on local Three.js. |
| **[Cat Playground](https://github.com/Etherealnymph/web-games/blob/main/cat-playground/README.md)** | [cat-playground/index.html](https://etherealnymph.github.io/web-games/cat-playground/index.html) | A cat-themed interactive page. |
| **[Cosmic History](https://github.com/Etherealnymph/web-education/blob/main/cosmic-history/README.md)** | [cosmic-history/index.html](https://etherealnymph.github.io/web-education/cosmic-history/index.html) | An interactive lesson on the origin and evolution of the solar system. |
| **[DS-2000 Oscilloscope](https://github.com/Etherealnymph/web-education/blob/main/ds-2000/README.md)** | [ds-2000/index.html](https://etherealnymph.github.io/web-education/ds-2000/index.html) | A simulated digital storage oscilloscope. |
| **[WaveScope · DS-2000 FFT](https://github.com/Etherealnymph/web-education/blob/main/ds-2000/README.md)** | [ds-2000/fft.html](https://etherealnymph.github.io/web-education/ds-2000/fft.html) | The oscilloscope with FFT spectrum analysis. |
| **[Ecosystem Simulator](https://github.com/Etherealnymph/web-education/blob/main/ecosystem-simulator/README.md)** | [ecosystem-simulator/index.html](https://etherealnymph.github.io/web-education/ecosystem-simulator/index.html) | Watch populations, resources and environment change over time. |
| **[EMC Filter Lab](https://github.com/Etherealnymph/web-education/blob/main/emc-filter-lab/README.md)** | [emc-filter-lab/index.html](https://etherealnymph.github.io/web-education/emc-filter-lab/index.html) | Common-mode / differential-mode signals and EMC filters. |
| **[ESP32C3 Panel](https://github.com/Etherealnymph/web-education/blob/main/esp32c3-panel/README.md)** | [esp32c3-panel/index.html](https://etherealnymph.github.io/web-education/esp32c3-panel/index.html) | An interactive control and hardware experiment page for ESP32C3. |
| **Fourier Legacy Lab** | [fourier-contour/legacy.html](https://etherealnymph.github.io/web-education/fourier-contour/legacy.html) | The earlier Fourier experiment page, kept for comparison. |
| **[Light Scattering Lab](https://github.com/Etherealnymph/web-education/blob/main/light-scattering-lab/README.md)** | [light-scattering-lab/index.html](https://etherealnymph.github.io/web-education/light-scattering-lab/index.html) | Rayleigh scattering, Mie scattering and geometric optics. |
| **[PID Control Lab](https://github.com/Etherealnymph/web-education/blob/main/pid-control-lab/README.md)** | [pid-control-lab/index.html](https://etherealnymph.github.io/web-education/pid-control-lab/index.html) | Visualise PID parameters against system response. |
| **[PN Junction Lab](https://github.com/Etherealnymph/web-education/blob/main/pn-junction-lab/README.md)** | [pn-junction-lab/index.html](https://etherealnymph.github.io/web-education/pn-junction-lab/index.html) | PN-junction dynamics, parameters and characteristic curves. |
| **[Vocabulary Quiz 180](https://github.com/Etherealnymph/web-education/blob/main/vocabulary-quiz-180/README.md)** | [vocabulary-quiz-180/index.html](https://etherealnymph.github.io/web-education/vocabulary-quiz-180/index.html) | 180 English vocabulary multiple-choice questions. |
| **Sea War** | [seawar/index.html](https://etherealnymph.github.io/web-games/seawar/index.html) | A Canvas real-time sea-territory strategy game with optional Supabase multiplayer. |
| **[War Simulator](https://github.com/Etherealnymph/web-games/blob/main/war-simulator/README.md)** | [war-simulator/index.html](https://etherealnymph.github.io/web-games/war-simulator/index.html) | A war simulation and strategy game. |
| **[Lucky Slots](https://github.com/Etherealnymph/web-games/blob/main/lucky-slots/README.md)** | [lucky-slots/index.html](https://etherealnymph.github.io/web-games/lucky-slots/index.html) | A lightweight slot-machine game. |
| **[Homework 1](ai-tools/README.md)** | [ai-tools/homework-1.html](https://etherealnymph.github.io/web-projects/ai-tools/homework-1.html) | Course / lab homework page. |
| **[Homework 3](ai-tools/README.md)** | [ai-tools/homework-3.html](https://etherealnymph.github.io/web-projects/ai-tools/homework-3.html) | Course / lab homework page. |

## Maintenance and feedback

The [portal guide](portal/assets/README_EN.md) explains the catalog, navigation and cards. Include the page path, steps to reproduce, browser and a screenshot when reporting a problem.

[Original notes](docs/README_ORIGINAL.md) · [Issues](https://github.com/Etherealnymph/web-projects/issues) · [Etherealnymph](https://github.com/Etherealnymph)
