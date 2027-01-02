# 更新与数据保留测试

## ClipNest 1.1.3 · 2027-01-02

Android 14 模拟器覆盖安装后，检查白底桌面图标、暗色启动页、修改旧记录、系统剪贴板粘贴和重启保留。Windows 原生测试检查编辑后资料库及 Markdown 预览。详见[验证记录](../tools/ClipNest/TESTS.md)。

## ClipNest 1.1.0、InkRun 1.5.0 与 FolioNest 1.3.0 · 2027-01-01

ClipNest 运行核心、阅读模式、桌面和移动布局检查，以及 Windows 原生测试。两款阅读器验证中文语音、暂停、续播和中英文混排，InkRun 另测 Markdown 排版、转义、代码块和原文复制。网页更新测试覆盖当前版本、旧版本、产品与日期异常、断网重试和手动打开下载页。

下载中心有 23 款软件。通用版和平板版 PocketArcade 各有一份更新清单，共 24 份。ClipNest 1.1.2 在 Android 14 模拟器上实测了官网、GitHub 备用源和暗色启动图标，更新时前往下载中心。核对 27 个 ZIP 与 15 个独立下载文件的 SHA-256，检查 APK 签名和 Windows 清单签名。移动端界面与长按使用 Chromium 模拟，未作实体设备安装测试。

从首页搜索「剪贴板」并用键盘进入下载中心，验证 320、360、390、768、842、1080 和 1366 像素宽度下的入口与排版。三个应用的 APK 和 ZIP 经浏览器下载后与校验清单逐一匹配。Windows 安装测试在临时目录中验证了 FolioNest 的程序替换和数据保留。ClipNest 的 EXE 与 APK 与迁移前的文件一致。

### 游戏页面长按

在四个仓库同级的工作区，从 `web-projects` 运行 `python -B SuiteKit/game-controls.py`，检查游戏页、单文件版、PocketArcade 两个版本及其指向的本地页面。修改 `web-games/game-controls.js` 后，可以加 `--write` 同步引用和内嵌脚本。

`python -B portal/tests/game_controls.py` 在本地启动测试服务器，阻止外部请求。此次覆盖 61 个页面的 3,506 个按钮和画布，另测动态控件、输入框选择、拖动和可编辑文本。7 次模拟触屏长按持续 820 毫秒。自由航行的左转键在按住期间保持转向，松开后复位。外部站点的游戏由各自站点维护。

## PocketArcade 3.0.0 · 2026-12-29

[远征玩法](../PocketArcade/README_cn.md) · [验证步骤](../PocketArcade/TESTING.md) · [平板版](../PocketArcade/tablet/README_cn.md)

通用版有 104 款离线游戏，平板版有 103 款。在线游戏分别有 55 和 54 个入口。按「本站」「新增」等类别筛选后，应用内和浏览器两种打开方式使用原始序号。测试覆盖四个仓库的本地路径以及外部入口的模拟响应。

三款战役的同局码测试比对通用版和平板版的开局存档，验证牌组隔离、再战、目标成绩与复制失败后的手动选择。Android 14 模拟器检查通用版 2.4.1、平板版 2.4.4 的覆盖升级。尚未在实体手机或鸿蒙平板上验证。

## FolioNest 1.2.0 · 2026-12-28

[中英混读样音](previews/FolioNest-1.2.0.wav) · [英文男声样音](previews/FolioNest-English-M2-1.2.0.wav) · [详细测试](../FolioNest/VERIFICATION.md)

两段 WAV 来自应用实际交给播放队列的 24 kHz 音频。测试时关闭系统朗读，混读样本使用自拟 TXT，男声样本使用设置页的英文试听。另测中文多音词、英文整句与缩写、跨章连续播放、选文范围，以及设备缺少本地语音时的回退。Android 14 模拟器验证英文 PDF 暂停、继续、跨页和停止。Windows 使用隔离书库验证包内资源。

## 2026-12-27

- 核对 26 个当前 ZIP 和 14 个单独下载项。比对 12 个 Android 安装包与 ZIP 中的安装包，另验 DshPetHud 的 MSI 和便携 ZIP。核验 23 份清单的版本、文件大小、哈希与适用签名。
- 在隔离文件夹中运行 updates/check-install.ps1 检查 16 款 Windows 更新，验证替换程序后保留样例设置、笔记及进度。两款三维游戏还运行了 WebView2 自检。
- 在浏览器中通过 updates/test-web.py 检查两款游戏、InkRun 和 FolioNest 的更新入口，覆盖当前版本、旧版本、错误应用、错误日期、网络离线、重试与确认前往下载页。
- 用 Playwright 检查三维探针、场量与采样，完成 7 组电磁和 8 组芯片任务。另用 128 组初始状态核对电路计算，并验证 128 个双语实验可用。Android 14 模拟器检查平板启动器图标及触控。未连接用户手机或鸿蒙平板。

### 本次实测画面

以下均为自制书籍与练习。安装与翻页画面来自 Android 14 模拟器，浏览器与桌面版测试使用 Chrome 和 WebView2。

| 功能 | 操作与结果 |
| --- | --- |
| [Field Drift](https://etherealnymph.github.io/web-education/field-drift/docs/beam.jpg) | 在同一点发射正负粒子。切到仅 B 时，两条轨迹弯曲，速率保持不变。 |
| [SimQuest](https://etherealnymph.github.io/web-games/simquest/assets/wire.jpg) | 从 11 条 PCB 网络或 5 条片内网络选择一条，拖动滑杆检查信号，移动探针可中断巡线。 |
| [InkRun 全文复制](previews/inkrun-copy.png) · [阅读](previews/inkrun-reader.png) | 检查编辑和阅读中的段落复制、A–Z 排序、朗读、暂停与继续。 |
| [FolioNest 平板书架](previews/folio-tablet.png) · [手写图层](previews/folio-ink.png) | 屏幕宽 1212 像素时标准封面约 115 像素。[恢复后的录音与收起的工具栏](previews/folio-zip-reopen.png)在 Android 重启应用后仍可用，重复恢复不会多出一份。 |
| [拖到中途](previews/folio-turn.png) · [松手后](previews/folio-after-turn.png) | 在 438 × 934 的手机布局拖动 PDF，第 2 页卷起，松手后到第 3 页，再反向拖回。 |
| [PocketArcade 平板白底图标](previews/tablet-launcher.png) | 覆盖安装 2.4.4 后检查应用抽屉，区分平板与通用包。 |

从仓库根目录运行 python portal/tests/spatial_hud.py 可复测 32 个屏幕尺寸、8 个游戏场景与两档字号。翻页性能和书库测试详见 [FolioNest 验证记录](../FolioNest/VERIFICATION.md)。

## 历史检查

2026-12-26 · Windows x64、Chrome、Android 14 模拟器。所有书籍、笔记、代码、对话和测试账户均为自制样本。

[所有软件](../tools/README_cn.md) · [使用更新](README_cn.md) · [更新清单维护](updates/README_cn.md) · [阅读器测试与检索性能](../FolioNest/VERIFICATION.md)

## Android

- 针对主站公开提交 `b88d509b` 中的 10 个 APK，逐个比对新版的应用标识、签名证书和版本码。10 个新版全都沿用旧签名和包名，且版本码更高。FolioNest 是本次新增的应用。
- 11 个应用均在 Android 14 上完成同签名覆盖安装并实际打开设置中的[更新页面](previews/android-update.png)。另用隔离包在系统安装界面取消、重试，成功更新后读取升级前保存的测试标识。拒绝了低版本、其他应用和签名不匹配的安装包。
- **FolioNest 1.0.0 → 1.0.1**　将一份自制 TXT 从下载目录移动到「我的书房」。核验原书内容后，在第 69 页写笔记并加书签。覆盖安装后首次安装时间不变。原书、Markdown 笔记和结构化副本的 SHA-256 都未变化。点「继续阅读」回到第 69 页，仍可读出原笔记并将第二条[笔记写回原目录](previews/folionest-update.png)。
- **InkRun 1.3.0 → 1.3.1**　先保存文件，再追加一段草稿。升级后安装时间、原文件、工作区和草稿均保留。再次保存时仍可[写回原文件](previews/inkrun-update.png)，已读取文件内容确认。
- Android 的覆盖升级仍需系统同意。不同签名、设备管理限制和系统安装策略可能阻止升级。未在 HarmonyOS 实机测试。

## Windows

15 个应用都用实际发行 ZIP 和嵌入公钥执行了隔离目录升级。检查每个允许写入的运行文件与签名包内对应文件一致，模拟的设置、中文目录笔记、进度和数据库均保持原样。SakuraRoute 额外检查脚本安装方式。检查 DshPetHud 两种发布包的便携版本和 MSI 清单签名、内容摘要及安装载荷，未实际安装 MSI。本次环境无法执行 WiX 的 Windows Installer ICE 检查。

使用独立测试身份验证了[升级窗口](previews/windows-update.png)、原程序仍在运行时拦截、文件被占用时回滚、篡改拒绝和阻止降级。桌面 15 个快捷方式的目标与发行包相符。没有启动权限变更操作或切换个人 Codex 账户。

## 网站

- 在本机用大小写敏感的 `/web-projects/` 前缀检查正式页面、发布清单和 42 个下载路径。7 个网页版分别验证了 360 像素深色和 1330 像素浅色窗口，覆盖当前版本提示和模拟发现新版后的确认刷新。
- 模拟正式域名后，在 Windows Chrome 中分别以 1250 × 810 和 390 × 844 视口打开 73 个本地入口。两轮均通过，分别收到 1,011 和 952 个资源响应。检查非空首屏、未处理的页面异常和站内资源请求。测试屏蔽了外部服务，未验证第三方网站和账户状态。
- 对照独立仓库的远端提交并回读安装包，核验其 SHA-256。主站未推送，主站新网址和在线更新仍需[部署](../docs/PAGES.md)。发布后应重新检查远端 HTTP 内容。
- AI 测试使用模拟兼容接口，未上传个人书籍、密钥或聊天记录。阅读器的速度数据来自本机测试，不能推出相对其他产品的倍率。

## 复测发行文件

在完整开发工作区的根目录执行，使用 PowerShell 7、Windows .NET Framework 编译器、Python 3.11 以上版本、Android SDK 和 JDK。Python 依赖见[更新清单维护](updates/README_cn.md)。第二条命令只将发行包解到独立临时目录。它不会运行任何包内程序，也不会安装 MSI。

```powershell
python SuiteKit/updates/verify.py
pwsh -NoProfile -File SuiteKit/updates/check-install.ps1
python SuiteKit/check-pages.py
python SuiteKit/check-published.py --full
python SuiteKit/check-packages.py tools
```
