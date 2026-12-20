# Etherealnymph 软件与游戏更新

[软件清单与用途](../tools/README.md) · [本地下载中心](../portal/downloads.html) · [作者主页](https://etherealnymph.github.io/web-projects/index.html)

电脑桌面 `Etherealnymph` 下的 Android 文件夹放了 10 个 APK，Packages 放了 20 个 ZIP，Windows 中有 14 个本机快捷方式。复制到其他电脑时请用完整 ZIP。原有快捷方式继续保留。下载中心另有 4 份练习卷。

## InkRun 1.2.0

[Android 安装包](../portal/assets/downloads/InkRun-1.2.0.apk) · [完整包与源码](../tools/InkRun-1.2.0.zip) · [使用和构建说明](../InkRun/README.md)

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
| [Mini World](../mini-world/README.md) → 世界建筑师或模型工坊 | 在沙盒中按 B 或 O。删除会停止剩余建造、取消检索、丢弃临时计划、参考图及消息。已放置的方块和加入工坊的模型保留。 |

每个入口都有新建和切换对话的控件。选中目标对话，按“删除对话”后确认“彻底删除”。删除时取消进行中的请求，迟到的回复不会重新出现。删掉最后一条会得到空白对话。聊天记录只保留在当前窗口中。各工具有单独的清空连接选项，使用前请确认删除范围。Mini World 仍沿用原本的浏览器本地连接设置。服务商的日志和历史需要在对方服务中管理。

[InkRun 删除确认](previews/erase.png) · [图像编辑对话](previews/image-chat.png) · [云端建模删除确认](previews/model-chat.png) · [OrbitPix 横屏设置](previews/orbit.png)

## 其他更新

- [PocketArcade](../PocketArcade/README.md) 2.3.1 有 101 款离线游戏和 38 个在线入口。每张卡片可选择应用内或默认浏览器打开，设置会记住封面的默认操作。[在线封面](../PocketArcade/docs/online-icons.png) 已逐项更换。贪吃蛇可拖动滑杆转向。围棋、Wordle、Chess.com、Lichess 和 Krunker 使用外部服务入口。Baba Is You 与 Sean O’Connor 的 Slay 提供作者或发行方入口。另有可直接游玩的原创游戏 [Rune Relay](../PocketArcade/web/extra/runes.html) 与 [Hexbloom](../PocketArcade/web/extra/hex.html)。
- [Field Drift](../field-drift/index.html) 有七条航线与无尽模式，并保留[物理实验室](../field-drift/lab.html)。[Starbloom](../starbloom/index.html) 2.1 用 WebGL 实时生成无界星海和悬浮花群。按 M 打开星图，F 骑乘或读故事，V 切换骑乘视角，R 切换跟随与自由操控。自由操控时用左滑杆转向和升降，右滑杆调速。PocketArcade 已内置同版。悬浮花园、恒星行星、环绕卫星与月球神话均可在游戏内找到。两者都可离线打开。[航线预览](../field-drift/docs/flight.png) · [星海预览](../starbloom/preview.png)
- [OrbitPix 2.0](../OrbitPix/app/index.html) 支持多角度照片、单图背面估算、尺寸和格式转换、压缩、透明背景、选区修复和放大。单张照片无法恢复被遮挡的真实细节。
- [视频剪辑](../OrbitPix/app/index.html#video) 支持拼接、插页、变速、字幕、离线配音和分段导出。识别和翻译接口的配置见[使用说明](../OrbitPix/使用说明.md)。
- [TaskHarbor](../TaskHarbor/README.md) 可看时长、流量和内存。使用记录需系统授权，驻留进程与确认结束任务需要 [Shizuku](https://shizuku.rikka.app/zh-hans/guide/setup/) 支持。[SakuraRoute](../SakuraRoute/README.md) 提供 Windows、Android 两个版本和按网址查询 IP 属地的入口。
- [GuanlanInsight 1.4.3](../portal/assets/downloads/GuanlanInsight-1.4.3.apk) 修复了加载时文字与图标重叠，增加 Markdown 批量导出通道。网页上的导出按钮依赖同时发布本地 `insight-space` 的更新。[加载画面](previews/book.png)
- [CodexSwitcher](../tools/CodexSwitcher_WinEXE_Builder.zip) 首页支持 main 与 GPT-Plus 桌面快切。首次导入跳过 Junction，此后使用同盘真实目录交换。原始账号目录保留。首页按设置检查 IP，显示余量快照和重置时间。实时查询针对当前账号。可在设置中改回原版首页。切换会关闭相关应用，请先保存工作。测试使用临时目录和模拟进程，没有切换个人账号。

## 发布与验证

已更新的独立仓库包括 [CourseFlow](https://github.com/Etherealnymph/CourseFlow)、[DimScreen](https://github.com/Etherealnymph/DimScreen)、[DimTap](https://github.com/Etherealnymph/DimTap)、[DshPetHud](https://github.com/Etherealnymph/DshPetHud) 和 [GuanlanInsight](https://github.com/Etherealnymph/GuanlanInsight)。本次未推送 web-projects。

部署主站时要保留根目录的 `.nojekyll`、首页、`portal`、`tools`、`PocketArcade/web`、`field-drift`、`starbloom`、`OrbitPix/app`、`mini-world`、`insight-space` 及其依赖和原有游戏目录。文件名的大小写要与链接一致。服务器需要保留 `/web-projects/` 前缀。不要上传临时目录、签名文件和本地配置。

从网页工程根目录运行以下只读检查，均不会提交或发布文件。

```powershell
python SuiteKit/check-pages.py
python SuiteKit/check-packages.py tools
python SuiteKit/check-published.py --full
```

前两项检查路径、Git 忽略规则、压缩包和安装包的一致性。第三项启动临时本地 HTTP 服务，按 GitHub Pages 路径读取实际网页，并逐个比对下载内容的 SHA-256。发布后可使用以下命令核对线上页面、关键脚本和下载大小。追加 `--full` 会下载全部文件进行哈希比对。

```powershell
python SuiteKit/check-published.py --published
```

[发布后下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) · [Starbloom](https://etherealnymph.github.io/web-projects/starbloom/index.html) · [Rune Relay](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/runes.html) · [Hexbloom](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/hex.html)

本次移动端验证使用 Android 14 模拟器，含横竖屏、键盘、快捷字符持久化与 C 程序编译运行。API 对话测试使用模拟服务。没有使用个人 API 密钥或手机上的真实聊天记录。
