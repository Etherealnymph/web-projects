<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html"><img src="../.github/readme/guanlan.svg" alt="SuiteKit · 软件发布工具" width="106"></a>
</p>

<h1 align="center">SuiteKit · 软件发布工具</h1>

<p align="center">
  <strong>把桌面端、安卓端与网页端的版本记录放在一起核对。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html"><img src="../.github/readme/download-cn.svg" alt="下载中心"></a>
</p>

<p align="center">
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Windows%20%2B%20Android-067998" alt="Windows + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/SuiteKit) &nbsp;·&nbsp; [⭐ Star](#stars)

</div>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html"><img src="icons.png" alt="软件图标一览" width="860"></a><br>
  <sub>软件图标一览</sub>
</p>

## 从这里开始

从软件清单找到应用，对照更新清单、包名和校验值。需要核实升级是否保留数据时，查看验证记录。

[更新机制](updates/README_cn.md) · [验证记录](VERIFICATION.md) · [原项目说明](#reference)

[返回观澜首页](https://etherealnymph.github.io/web-projects/)

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

[软件清单与用途](../tools/README_cn.md) · [本地下载中心](../portal/downloads.html) · [作者主页](https://etherealnymph.github.io/web-projects/index.html)

下载中心列出 23 款软件，提供 13 个 APK 和 17 个 Windows 版本。平板与通用版 PocketArcade 分别打包。当前 ZIP 清单包括 24 个软件包与 3 个技能包。旧版链接继续保留，核对旧版时请用[历史校验清单](../tools/SHA256SUMS-archive)。

## 保留数据更新

在「设置」「显示设置」「偏好设置」或游戏内的设置页点击「检查更新」。只在手动触发时查询，无需提供 API Key。

- **Android 和能安装 APK 的 HarmonyOS**　首次请将本次 APK 直接安装到旧版上。以后用应用内的「检查更新」下载或「选择本地 APK」。安装前核对版本、包名和签名，下载包还须通过大小与 SHA-256 校验。首次更新时按系统提示授权此来源，随后确认安装。退出、拒绝授权或校验失败都会保留现有应用。遇到旧签名不匹配时，请先保留原安装和个人数据。
- **Windows**　程序验证发布清单的签名、安装包的大小和摘要。点击「退出后安装」，请先保存工作并正常退出原应用，含托盘。便携程序只替换允许的程序文件，写入失败时尝试恢复旧文件。DshPetHud 安装版会转交 MSI 向导。管理员模式下请使用普通权限启动再安装。CodexSwitcher 支持 `--no-elevate`。更新清单使用的发布签名与 Windows Authenticode 是独立的。
- **离线更新**　安卓可以选择新 APK。Windows 在「本地更新清单」中选择桌面 `Etherealnymph/Packages/updates` 下对应软件的 JSON。保留上一级的同版 ZIP。联网检查失败时会显示本地清单的结果。
- **网页版**　FolioNest、InkRun、Field Drift 与 SimQuest 的新版提示显示日期、更新内容与下载入口。其他网页客户端以各自设置为准。请先保存内容。换设备、换域名、清理浏览数据或使用隐私模式时，请另行导出数据。

首批独立仓库沿用各自的发布目录。其余应用要等主站发布 `portal/updates`、`portal/assets/downloads`、`tools` 及相应网页后，才能在网上检查新版。未发布时可用离线更新。[更新清单维护](updates/README_cn.md)

[图标一览](icons.png) · [Android 更新入口](previews/android-update.png) · [Windows 验证安装包](previews/windows-update.png) · [升级实测与截图](VERIFICATION.md)

## ClipNest 1.1.0

[下载剪贴板管理器](../portal/downloads.html#clipnest) · [使用说明](../tools/ClipNest/README.md)。从下载中心手动更新 Windows 与 Android 版本。

## FolioNest 1.3.0

[打开图书馆](../FolioNest/index.html) · [Android 安装包](https://github.com/Etherealnymph/web-projects/releases/download/packages-5b0cb9a7a952947a/FolioNest-1-3-0-1f14ec1066720e98.apk) · [Windows 和源码](https://github.com/Etherealnymph/web-projects/releases/download/packages-5b0cb9a7a952947a/FolioNest-1-3-0-2a41ca64af4ee9df.zip) · [使用说明](../FolioNest/README_cn.md) · [实测与限制](../FolioNest/VERIFICATION.md)

[试听中英文混读](previews/FolioNest-1.3.0.wav)。英文按句朗读，普通话用绿豆 TTS 合成，根据语境处理多音字、轻声和变调。中英混排自动切换，可选英文男声或女声、调节句间停顿，也可单独朗读选中的文字。手机支持拖动卷页，平板使用紧凑书架。设置独占一页，白板工具可收起，笔记可附音视频。换设备前可导出含录音和时间标记的 ZIP。

选择图书馆或新建文件夹后导入 TXT、Markdown、EPUB、PDF、Word 或 PowerPoint。安装版按默认选择移动，校验新文件并写入书库记录后才移除原件，浏览器导入保留原件。阅读时可双开、建立白板、批注并导出。扫描件支持本地中英文文字识别。

在「AI 找书」里描述记得的段落。先从本机索引列出候选，再按需用兼容接口辅助筛选。点目录路径可定位书架，点页码可直达原页。API Key 和会话仅在当前会话保留。可对比两本书并将有用的回答另存笔记。关闭网页前请导出需要长期保留的内容。

## InkRun 1.5.0

[Android 安装包](../portal/assets/downloads/InkRun-1.5.0.apk) · [完整包与源码](../tools/InkRun-1.5.0.zip) · [使用和构建说明](../InkRun/README_cn.md)

[在线运行](../inkrun-online/index.html)支持按文件名 A–Z 自然排序、复制全文或段落、绿豆 TTS 离线朗读、Markdown 高亮、下划线、上下标和带资源的网页预览。

1. 进入代码文件，点快捷栏左端的调节按钮。旧版如果隐藏了符号栏，可以从底部编写工具进入“自定义快捷栏”。
2. 在“单个字符”中按顺序输入 `{}:+-*&/\`。在“组合键”中用空格分开 `== ++ != && ->`。最前面显示组合键，横滑浏览更多。可预览、取消、恢复默认或保存。重启后仍保留，最多 64 个自定义键。
3. 输入前缀后点选候选项，外接键盘可用上下键、Tab 和回车。多行模板按文件当前缩进设置排版，点“下一处 ⇥”继续填写。代码补全和自动配对可在“编辑器设置”分别关闭。
4. 点新建，选择相邻的 SH 或 BAT。两者可编辑、补全和保存，新建时分别采用 LF 和 CRLF。脚本需要在对应的系统环境中运行。

| 输入 | 使用场景 | 选择后 |
| --- | --- | --- |
| `area` | 已定义 `areaOf` 和 `areaWidth` | 选择变量可填入原名，选择函数会插入 `areaOf()`，光标停在中间 |
| `(`、`[`、`{` 或引号 | 键盘和快捷栏 | 自动补上另一半。选中文字可包住选区，输入已有右半边可跳过 |
| `%pro`、`call :pri` | BAT 脚本 | 补全已有的变量或标签 |
| `prin` | C 或 C++ | 插入 `printf("");`，光标停在引号中间 |
| `prin` | Python 或 Java | 提供 `print("")` 或 `System.out.println("");` |
| `fo`、`whi`、`if` | 控制语句 | 可插入带缩进的代码块，`fo` 也可只补全 `for` |
| `inc`、`#inc` | C 或 C++ | 直接选头文件，已输入的井号不会重复 |
| `ret`、`imp`、`pub` | 常用关键字 | 按当前语言提供 `return`、`import`、`public` 等选项 |
| `items.ap`、`document.que` | Python、JavaScript | 补常用成员方法，并将光标放在括号内 |

提示由设备上的语言词库、模板和当前文件中的声明生成，不发送代码。成员提示依据前缀，不做完整的类型检查。Java 运行环境面向基础练习，离线转换覆盖有限语法。复杂转换可自行配置兼容的 AI 接口。

[变量与函数](previews/symbols.png) · [中文名称](previews/symbols-zh.png) · [括号配对](previews/paired.png) · [SH 和 BAT](previews/scripts.png)

[自定义快捷栏](previews/shortcuts.png) · [循环候选](previews/for.png) · [跳到下一处](previews/next.png) · [printf 补全](previews/printf.png) · [编译与输出](previews/result.png)

## 对话管理

| 入口 | 操作与保留范围 |
| --- | --- |
| InkRun → AI 编程 | 各对话独立保存本次会话中的问题、答复、草稿、目标语言和附加代码。已另开的代码文件保留。 |
| [OrbitPix](../OrbitPix/使用说明.md) → 图像编辑与云端建模 | 编辑和建模各有独立列表。删除会清理对话对应的图像、选区、撤销历史或模型预览。已导出的文件和作为独立素材使用的内容保留。 |
| [Mini World](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README_CN.md) → 世界建筑师或模型工坊 | 在沙盒中按 B 或 O。删除会停止剩余建造、取消检索、丢弃临时计划、参考图及消息。已放置的方块和加入工坊的模型保留。 |

每个入口都有新建和切换对话的控件。选中目标对话，按“删除对话”后确认“彻底删除”。删除时取消进行中的请求，迟到的回复不会重新出现。删掉最后一条会得到空白对话。聊天记录只保留在当前窗口中。各工具有单独的清空连接选项，使用前请确认删除范围。Mini World 仍沿用原本的浏览器本地连接设置。服务商的日志和历史需要在对方服务中管理。

[InkRun 删除确认](previews/erase.png) · [图像编辑对话](previews/image-chat.png) · [云端建模删除确认](previews/model-chat.png) · [OrbitPix 横屏设置](previews/orbit.png)

## 其他更新

- [PocketArcade 通用版 3.0.0](../PocketArcade/README_cn.md) 有 104 款离线游戏和 55 个在线入口。[平板版 3.0.0](../portal/downloads.html#pocketarcade-tablet) 使用白底图标，含 103 款离线游戏与 54 个在线入口。两版都可玩《雾港行动》《烬雪行》《云海战旗》、九项试炼与六位同局码挑战，并保留 Field Drift 和 SimQuest 三维漫游。每张卡片可选择应用内或默认浏览器打开，设置会记住封面的默认操作。[在线游戏](../PocketArcade/web/index.html)可通过「新增」查看十二个新入口。贪吃蛇可拖动滑杆转向。围棋、Wordle、Chess.com、Lichess 和 Krunker 使用外部服务入口。Baba Is You 与 Sean O’Connor 的 Slay 提供作者或发行方入口。另有可直接游玩的原创游戏 [Rune Relay](../PocketArcade/web/extra/runes.html) 与 [Hexbloom](../PocketArcade/web/extra/hex.html)。
- [SimQuest 2.0.0](https://etherealnymph.github.io/web-games/simquest/index.html) 可在整板与芯片内定位电路故障。按 M 打开任务图谱，或进入[双语实验室](https://etherealnymph.github.io/web-games/simquest/lab.html)。
- [Field Drift 2.0.0](https://etherealnymph.github.io/web-education/field-drift/index.html) 支持三维移动、E/D/B/H 场线与截面采样，并保留[物理实验室](https://etherealnymph.github.io/web-education/field-drift/lab.html)。
- [Starbloom](https://etherealnymph.github.io/web-games/starbloom/index.html) 2.2.1 用 WebGL 实时生成无界星海和悬浮花群。按 M 打开星图，F 骑乘或读故事，V 切换骑乘视角，R 切换跟随与自由操控。自由操控时用左滑杆转向和升降，右滑杆调速。PocketArcade 已内置同版。悬浮花园、恒星行星、环绕卫星与月球神话均可在游戏内找到。游戏均可离线打开。[电磁场预览](https://etherealnymph.github.io/web-education/field-drift/docs/spatial.jpg) · [星海预览](https://etherealnymph.github.io/web-games/starbloom/preview.png)
- [OrbitPix 2.1.1](../OrbitPix/app/index.html) 支持提取照片和视频帧文字、校对字幕和导出。另有多角度照片、单图背面估算、尺寸和格式转换、压缩、透明背景、选区修复和放大。单张照片无法恢复被遮挡的真实细节。
- [视频剪辑](../OrbitPix/app/index.html#video) 支持拼接、插页、变速、字幕、离线配音和分段导出。识别和翻译接口的配置见[使用说明](../OrbitPix/使用说明.md)。
- [TaskHarbor](../TaskHarbor/README_cn.md) 可看时长、流量和内存。使用记录需系统授权，驻留进程与确认结束任务需要 [Shizuku](https://shizuku.rikka.app/zh-hans/guide/setup/) 支持。[SakuraRoute](../SakuraRoute/README_cn.md) 提供 Windows、Android 两个版本和按网址查询 IP 属地的入口。
- [GuanlanInsight 1.4.5](../portal/assets/downloads/GuanlanInsight-1.4.5.apk) 修复了加载时文字与图标重叠，增加 Markdown 批量导出通道。网页上的导出按钮依赖同时发布本地 `insight-space` 的更新。[加载画面](previews/book.png)
- [LayerPin 1.1.1](../tools/LayerPin.zip) 可在内嵌浏览器查看链接，单独置顶、返回、前进或切换到默认浏览器。
- [CodexSwitcher](../tools/CodexSwitcher_WinEXE_Builder.zip) 首页支持 main 与 GPT-Plus 桌面快切。首次导入跳过 Junction，此后使用同盘真实目录交换。原始账号目录保留。首页按设置检查 IP，显示余量快照和重置时间。实时查询针对当前账号。可在设置中改回原版首页。切换会关闭相关应用，请先保存工作。测试使用临时目录和模拟进程，没有切换个人账号。

## 发布与验证

已更新的独立仓库包括 [CourseFlow](https://github.com/Etherealnymph/CourseFlow)、[DimScreen](https://github.com/Etherealnymph/DimScreen)、[DimTap](https://github.com/Etherealnymph/DimTap)、[DshPetHud](https://github.com/Etherealnymph/DshPetHud) 和 [GuanlanInsight](https://github.com/Etherealnymph/GuanlanInsight)。本次未推送 web-projects。

[静态发布说明](../docs/PAGES.md)包含体积预检和导出命令。`python SuiteKit/pages.py` 只计算发布大小。

四站部署时，游戏专区依赖同级 web-games 仓库的 mistport、frostblade、cloudbanner、frontiers 及 simquest/vendor。应用内置的远征资源与在线版共用规则，发布前在 PocketArcade 目录运行 `python -B tools/sync-frontiers.py --check`。

部署主站时要保留根目录的 `.nojekyll`、首页、`portal`、`tools`、`FolioNest/index.html`、`FolioNest/public`、`inkrun-online`、`riftwing`、`InkRun/art`、`SuiteKit/previews`、`PocketArcade/web`、`field-drift`、`starbloom`、`OrbitPix/app`、`mini-world`、`insight-space` 及其依赖和原有游戏目录。文件名的大小写要与链接一致。服务器需要保留 `/web-projects/` 前缀。不要上传临时目录、签名文件和本地配置。

从网页工程根目录运行以下只读检查，均不会提交或发布文件。

```powershell
python SuiteKit/check-pages.py
python SuiteKit/check-packages.py tools
python SuiteKit/updates/test-web.py
python SuiteKit/updates/verify.py
```

前两项检查路径、Git 忽略规则、压缩包和安装包的一致性。第三项用隔离浏览器读取打包网页和更新清单，检查离线、失败重试与新版入口。第四项检查三端版本和签名，使用 Android SDK build-tools、JDK、Python 的 pefile 与 cryptography。发布后可使用以下命令核对线上页面、关键脚本和下载大小。追加 `--full` 会下载全部文件进行哈希比对。

```powershell
python SuiteKit/check-published.py --published
```

[发布后下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) · [Starbloom](https://etherealnymph.github.io/web-games/starbloom/index.html) · [Rune Relay](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/runes.html) · [Hexbloom](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/hex.html)

2026-12-26 的移动端验证使用 Android 14 模拟器，验证了 11 个应用的同签名覆盖安装，另用隔离测试包检查了取消、重试、安装后读回原数据、错误签名和旧版本拒绝。其他测试包括横竖屏、键盘、快捷字符持久化与 C 程序编译运行。API 对话测试使用模拟服务。没有使用个人 API 密钥或手机上的真实聊天记录。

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
