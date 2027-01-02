<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/inkrun-online/"><img src="art/inkrun.svg" alt="InkRun · 安卓编辑器" width="106"></a>
</p>

<h1 align="center">InkRun · 安卓编辑器</h1>

<p align="center">
  <strong>从一段 Markdown 到一个能运行的网页，手机上就能写完。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/inkrun-online/"><img src="../.github/readme/open-cn.svg" alt="打开网站"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/inkrun-online/"><img src="https://img.shields.io/badge/%E5%8F%91%E5%B8%83%E7%89%88-v1.6.0-296bd7" alt="1.6.0"></a>
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/inkrun-online/"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Web%20%2B%20Android-067998" alt="Web + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/InkRun) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

**InkRun 1.6.0**　从当前屏开始中英朗读，逐段高亮。可选音色、标注多音字、选择文件编码，按 A–Z 上下滑动挑选文件类型。

[APK · ZIP](https://etherealnymph.github.io/web-projects/portal/downloads.html#inkrun)

<details>
<summary>历史版本与其他 Release 附件</summary>

- [InkRun-1.4.0.apk](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.apk)
- [InkRun-1.4.0.zip](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.zip)
- [InkRun-1.3.1.apk](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.3.1.apk)
- [InkRun-1.3.1.zip](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.3.1.zip)

</details>

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/inkrun-online/"><img src="../SuiteKit/previews/inkrun-reader.png" alt="手机阅读与文稿编辑" width="860"></a><br>
  <sub>手机阅读与文稿编辑</sub>
</p>

## 从这里开始

先在网页版运行示例，再用安卓端按文件名整理文档。长按复制段落，阅读长文时可使用离线朗读。

[在线编辑器](../inkrun-online/README_cn.md) · [原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **InkRun 移动端网页界面** | 打开示例文稿，查看输入区、运行输出和文档预览如何配合。 | [中文](app/web/README_cn.md) · [EN](app/web/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/InkRun/app/web/index.html) |
| **InkRun for Android · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/InkRun/tests) |
| **InkRun for Android · 工程工具<br>`scripts`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](scripts/README_cn.md) · [EN](scripts/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/InkRun/scripts) |
| **InkRun for Android · Android 清单<br>`app/src/main`** | 从一段 Markdown 到一个能运行的网页，手机上就能写完。 本目录保存平台入口和相关资源。 | [中文](app/src/main/README_cn.md) · [EN](app/src/main/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/InkRun/app/src/main/AndroidManifest.xml) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

作者 [Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

中文界面的 Android 文档与代码编辑器。自定义名称补全和括号配对均可离线使用。[下载 APK](https://etherealnymph.github.io/web-projects/portal/downloads.html#inkrun) 或打开完整包中的 `dist/InkRun-1.6.0.apk`，图标源文件位于 [art/inkrun.svg](art/inkrun.svg)。

## 文件编码

新建时在 A–Z 列表中上下滑动选择类型。可在编辑器设置中指定默认编码，新建及另存时也能单独选择。点底部文件编码可转换保存编码或按指定编码重新读取原件。打开乱码文件时，通过「更多操作 → 按指定编码打开」选择对应编码。无法无损写入时会提示换用 Unicode。Word 文档保留自身格式。

## 复制和朗读

- 编辑器设置中的「自定义多音字读音」支持每行一个词，如 `单县 shan4 xian4`，轻声用 5。更改后下次播放生效。
- 从源码构建时保留同级 `SuiteKit/lvdou` 和 `FolioNest/src/voice`。

- 顶栏的双页图标复制全文。点 ¶ 复制光标所在段落，标题、列表、引用和代码按实际内容处理。阅读模式也有全文复制与段落复制入口。
- 点扬声器从当前屏的可见文字开始听，朗读时高亮当前段落。选中文字时只读选区。阅读模式还可点选起始段，播放时可暂停、继续和停止。切到后台会停止。
- 文件标签、最近文件、书架按文件名自然排序。例如 A2 排在 A10 前。重命名后会重新排序，当前文件和编辑状态保持不变。
- 中文由[绿豆 TTS](https://github.com/di404/lvdou-tts) 在设备上合成，语音资源随 APK 安装。英文使用内置 tiny-voca 模型，中英混排自动切换。编辑器设置可选中文自然、温厚、清亮三种音色及英文男女声。网页首次朗读需从本站加载相应资源。
- [语音资源说明](../SuiteKit/lvdou/NOTICE.txt)列出了模型与注音组件的来源。绿豆 TTS 的语音与拼音模型仅供非商业使用，再分发时须保留[授权说明与来源](https://github.com/di404/lvdou-tts/blob/69cd1b8e7e2e29ae8621d37aa70061d2e20c455a/MODEL_LICENSE.md)及第三方许可。商用须另行取得授权。

## Markdown 排版

选中文字后，点写作栏里的高亮、下划线、删除线、上标或下标，也可以直接输入 `==重点==`、`++下划线++`、`~~删除线~~`、`x^2^` 和 `H~2~O`。打开阅读模式查看排版。行内代码、代码块和转义的符号保留原样。

## 软件更新

在设置中点「检查更新」。Android 版会读取发布清单，确认下载后检查文件、签名、包名和版本，再打开系统安装面板。也可以用「选择本地 APK」导入已下载的包。首次更新时按系统提示允许此来源安装应用。先保存手头的工作，无需卸载旧版。更新不会上传个人数据。

## 1.6.0 · 2027-01-02

[在浏览器打开 InkRun](https://etherealnymph.github.io/web-projects/inkrun-online/) 或安装安卓包。网页端和安卓端共用编辑器。网页端草稿存放在当前浏览器，请把重要文件另存到设备。不同浏览器的“保存”会弹出系统对话框或下载副本。关闭网页后，重新读取设备上的原文件需要再次选择。网页版和 Android 按所选编码保存。请只运行可信的代码。

- 顶栏的书本按钮打开读书界面，可读 TXT、Markdown、Word 正文等。标签、书架和最近文件按 A–Z 自然排序。可选章节、搜正文、翻页、调纸色和字号，打开的草稿会记住阅读位置。点「写入 MD」保存 Markdown 副本，或直接新建 .md 文件使用排版工具栏。
- 多文件网页先打开 HTML，再从「更多操作 → 关联网页资源」选取样式、脚本、字体和图片。按文件名关联，重名请先区分。只在当前标签本次打开期间使用关联文件。应用内预览会限制网络，外部浏览器预览允许联网。Android 优先使用仅本机可读的临时链接，十分钟失效。动态请求、本地服务端代码及需要完整目录结构的网站请使用原网站。
- 网页版首次运行时按语言加载本地执行环境。实时输入需要 HTTPS 或 localhost 及允许 Service Worker。网页预览运行于独立沙盒。API 功能须使用允许跨域的 HTTPS 接口，留意发送的代码内容。
- 从源码压缩包解压出并列的 InkRun 和 SuiteKit 文件夹，在 InkRun 目录执行 `npm ci` 和 `npm run web` 可生成同级 `inkrun-online/` 站点。用静态服务器发布整个目录，保留 py、sql、clang 及许可清单。无须部署源码或签名文件。

## 开始使用

- 首次打开时，`index.html` 里会显示灰色的湖景明信片示例。点右下角的“运行”，在落日、月夜和晨光之间切换。返回后点示例里的 `<title>`，改掉“你好，世界！”，再运行就能看到新标题。也可以直接点“保存”把这张明信片存到手机。
- 重新打开应用时会恢复已有标签和草稿。升级前如果只打开了未修改的默认 `hello.py`，它会换成 HTML 示例。Python 示例仍可从“更多操作 → 示例文件”打开。
- 点顶部“＋”选择文件类型。选择“自定义”可以输入任意文本文件名和后缀，例如 README、配置.ini 或 notes.log。
- 点文件夹按钮，从系统文件选择器打开文件。长按文件后可多选。左右滑动切换标签栏的可见部分，点右边的数字显示全部标签。
- 点“保存”选择手机中的目录。已关联的文件会写回原位置。需要改名、换目录或转换格式时，在“更多操作”里选择“另存为”。
- 有蓝点的标签仍有未写回原文件的更改。应用在本地记住打开的标签、草稿、选择范围、光标、滚动位置和标准输入。关闭标签时可选择保存或丢弃。卸载或清除应用数据之前，请先保存重要文件。
- 选中文字，打开底部的代码工具，再点“收藏所选代码”。在其他标签的“代码片段”里点片段即可复用。撤销和重做记录只保留在当前编辑会话中。
- 在“更多操作 → 编辑器设置”中调整日间、夜间或跟随系统主题，编辑与界面字号、窗口宽度、缩进、换行、行号与折叠、代码补全、括号与引号自动配对、符号栏。窗口宽度指可用屏幕内的工作区最大宽度。

## 快捷字符和本地补全

- 新安装默认显示底部快捷栏。升级时保留原来的显示偏好。在编写工具中点“显示符号栏”，或用操作区的键盘图标打开。横滑快捷栏可使用缩进、左右移光标和更多字符。
- 点左侧调节按钮，或打开“编辑器设置 → 自定义快捷栏”。单个字符按填写顺序排列，例如 `{}:+-*&/\`。组合键用空格分隔，例如 `== != ++ -> &&`，每组最多 12 个字符，会排在单键前。预览最多 64 个去重后的键，点“保存”后在所有标签生效。“恢复默认”也需要保存后才生效。
- 在 C 或 C++ 中输入 `prin` 后点 `printf("");`，光标会停在引号内。Python 提示 `print("")`，Java 提示 `System.out.println("");`。外接键盘可用上下键选择，Tab 或 Enter 确认，Esc 收起。自动提示使用本地模板和编辑器词库，不需要 API。可以在“编辑器设置”里单独关闭代码补全。
- 输入 ret、imp、pub 等前缀可补全当前语言的关键字。输入 fo、whi、def 等可以选择代码块。模板跟随缩进设置，先填写高亮的位置，点快捷栏临时出现的“下一处 ⇥”，或用外接键盘的 Tab 跳到下一处。输入 #inc 可以直接选择标准头文件。输入 items.ap、document.que 等会提示常见方法。提示依据语言和输入的前缀生成，不会检查对象的实际类型。

### 补全自己写的名字

在同一个文件中试试下面的 C 代码。先写好函数和变量，再在 `main` 中输入 `area`。

```c
int areaOf(int width, int height) {
    return width * height;
}

int main(void) {
    int areaWidth = 8;
    int areaHeight = 6;
    int result = areaOf(areaWidth, areaHeight);
    return result == 48 ? 0 : 1;
}
```

- 候选项旁会标出变量、函数、参数或成员。点 `areaOf()` 会把光标放在括号中间，输入 `areaW` 可以接着补全 `areaWidth`。如果光标右边已经有 `(8, 6)`，只会替换名字，已有参数会保留。
- Python 中定义 `def 计算总价(单价, 件数):` 后，输入 `计算` 也能找到函数。C/C++、Python、Java、JavaScript、TypeScript 等按当前文件的语法和所在位置匹配。语法不完整的代码和部分脚本会使用简化规则。补全不读取其他标签，也不做跨文件类型分析。
- 用键盘或快捷栏输入 `(`、`[`、`{`、单双引号、反引号或中文引号，光标会停在两端之间。选中文字再输入可以包住选区。输入已有的右半边会跳过它，在空配对中按退格会一起删掉两端。`#include <` 可补右尖括号，比较式 `a < b` 不触发。
- 在“更多操作 → 编辑器设置”里，分别控制“代码补全”和“自动配对括号和引号”。两项默认开启。

### Shell 和 Windows 批处理

点顶部“＋”，在“文件类型”中选择 **SH** 或 **BAT**。点灰色示例可直接修改，点“自己写”从空白开始。可以高亮、补全、查找、保存，也能从 AI 对话中另开脚本标签。

| 类型 | 默认文件与格式 | 输入示例 |
| --- | --- | --- |
| SH | `main.sh`，UTF-8、LF | 定义 `project_name` 后输入 `$pro`。调用 Shell 函数时只插入函数名。 |
| BAT | `main.bat`，UTF-8、CRLF | 写下 `set "projectName=InkRun"` 后输入 `%pro` 可补成 `%projectName%`。输入 `call :pri` 可选择已有的 `:printName` 标签。 |

已有脚本打开后保留原换行。另存为另一种脚本格式时使用上表的换行规则。`.bash` 和 `.cmd` 分别沿用 Shell 和 Batch 编辑方式。脚本请在相应的 Shell 或 Windows 环境中执行，Android 端只提供编辑与保存。

## 新建、输入与转换

窄屏时菜单从下方打开，宽屏时居中。新建文件、转换、设置和 AI 对话的操作按钮固定在弹窗底部。键盘打开后可在中间区域上下滑动。

- 灰色示例不计入正文。支持运行的类型可以直接点“运行”试用。点代码可在对应位置修改，点“编辑示例”从开头修改，点“自己写”从空白开始。状态栏按 Unicode 码点统计实际字符，大小参照保存时的换行与编码。Word 文件显示正文估计值。
- 程序调用 input、scanf、cin、Scanner 或 readline 时，可在运行面板输入一行，按回车或发送。可以使用 EOF 结束输入。等待输入不占用运行时间。预填内容会先按行提供。
- 在“更多操作 → 代码转换”里可将常见单文件 C 教学代码转成 Python，也可以去掉 TypeScript 类型注解生成 JavaScript。结果单独打开。涉及指针、平台调用或复杂库时需人工检查或改用 AI 服务。
- 在「更多操作 → AI 编程」中填写 Chat Completions 兼容的 HTTPS 地址、模型和可选密钥。发送前按需勾选当前文件。返回代码可另开标签，运行前先核对代码。

### 对话管理

- 顶部可新建、切换、删除对话。对话、密钥和草稿只在本次打开期间保留。可同时创建 24 条。每次发送仅附上该对话最近 6 轮，内容过长时会减少轮数。AI 转换会另开对话。
- 新建、切换或关闭对话会停止正在生成的回复。再次选择之前的对话可继续编辑原草稿。选择其他文件后需要重新勾选附件。
- 「删除对话 → 彻底删除」会移除所选对话的本地消息、附加代码、草稿和上下文。最后一条删除后会出现空白对话。不会删除原文件或已另存为文档的代码。
- 如需一并清空接口地址、密钥和所有对话，点连接地址，选择「清空连接与对话」。更换服务、密钥或模型前会提示清空已有内容。外部服务已收到的数据和费用由服务商管理。

## 编辑与运行

| 文件类型 | 可用功能 |
| --- | --- |
| DOC | 读写 Word 97–2003 二进制文档的正文与段落 |
| DOCX | 读写正文、段落、制表符、加粗、斜体、下划线和文字颜色。设置格式前先选中文字 |
| TXT 和其他文本 | UTF-8、UTF-8 BOM、UTF-16LE/BE、GB18030、GBK、Big5、Shift_JIS、Windows-1252。保留常见换行格式 |
| PY | 本地 Python 3.12.7，提供随包的标准库子集 |
| C、C++ | 本地 Clang，使用 GNU C17 或 GNU C++20 编译到 wasm32-wasi |
| JS、MJS | 本地 JavaScript 片段，支持 console.log、print、stdin、readline() 和顶层 await |
| HTML、HTM、XHTML | 预览当前单页的 HTML、内联 CSS 与脚本。可交给系统支持本地 HTML 的应用打开，点击网页链接可跳转外部浏览器 |
| Java | 教学子集，通过语法树在隔离的工作线程运行，支持 main、方法、常见数组、集合和 Scanner 等。无完整 JDK、类型检查和外部库，数值、重载、异常等语义可能有差异 |
| TS | 本地转为 JavaScript 执行，不做类型检查 |
| SQL | 本地 SQLite 内存数据库，每次运行从空库开始 |
| SH、BASH、BAT、CMD | Shell 和 Windows 批处理脚本编辑、语法高亮、变量和函数或标签补全 |
| Kotlin、Rust、CSS、JSON、Markdown、Shell 等 | 文本编辑与语法高亮。代码中的十六进制颜色值旁会显示色块 |

从手机打开 Word 文档后，首次保存默认另存副本。图片、表格布局、页眉页脚、批注、宏、修订、复杂样式等不会保留。请保留原件。加密文件和任意二进制文件无法作为文本直接编辑。

运行单个代码文件时，点“更多操作 → 运行输入”填写标准输入，每行一项。点击“运行”后，结果和错误会显示在底部。可停止、复制或展开输出。每次运行使用独立环境，无法访问本机项目目录、原生系统接口和另一个标签的文件，也不安装第三方包。建议只运行可信代码。首次使用编译器时需要等待加载。大程序可能受内存限制。

## 兼容性与数据

最低安装版本为 Android 8.0。需要可用且较新的 Android System WebView，建议使用 113 或更新版本。应用声明网络权限以供主动使用 AI 服务，无需全盘文件读写权限。编辑、转换示例与本地执行可离线使用。应用内网页预览不联网，打开外部网页后由浏览器负责联网。交给外部应用的是临时只读 HTML 副本。

同时最多保留 24 个标签，一次从选择器读取的文件合计最多 16 MiB。单个文件上限为 8 MiB，正文上限为 2,097,152 个字符。一次运行代码上限为 524,288 个字符，超时 90 秒，显示输出约 128 Ki 字符。正文特别长或格式非常复杂时建议分文件编辑。

## 从源码构建

在 Windows PowerShell 或 PowerShell 7 中进入本目录。需要 JDK 17、Android SDK 平台 34 与 Build Tools 34.0.0、Node.js 22 或更新版本、npm 和 Python 3。设置 JAVA_HOME 和 ANDROID_HOME 指向本机工具。首次构建会根据 package-lock.json 获取依赖。

    .\scripts\build.ps1

首次构建会创建应用专用签名，使用当前 Windows 用户的 DPAPI 保护，保存在本机 .signing 文件夹中。保留该文件夹和对应的 Windows 用户环境才能继续签发可覆盖安装的更新。签名材料不会打入源代码压缩包。使用 -Unsigned 可只生成未签名安装包，便于接入其他签名流程。

    node tests/formats.mjs
    node tests/symbols.mjs
    python tests/worker.py
    python tests/screen.py
    python tests/interactions.py
    python tests/repeat.py
    python tests/live.py
    python tests/studio.py
    python tests/popups.py
    python tests/conversations.py
    python tests/shortcuts.py
    python tests/keywords.py
    python tests/identifiers.py
    python tests/pairs.py
    python tests/scripts.py

浏览器测试需安装本机 Chrome、Python 的 playwright 与 python-docx。测试页只在本机回环地址临时提供。图标已预生成，需要重新栅格化时另安装 Pillow 和 NumPy，再运行 python scripts/icon.py。

Android 端使用[系统文档选择器](https://developer.android.com/training/data-storage/shared/documents-files)。解释器与编译器来自 [Pyodide](https://pyodide.org/en/stable/usage/downloading-and-deploying.html) 和 [clang-wasm](https://github.com/live-codes/clang-wasm)。DOC 读写参考 [Microsoft Word 二进制文档规范](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-doc/01d5d8c4-cf9c-4ef9-80fd-439e763cfe01)。应用内“使用说明与许可”列出了第三方组件与开源许可。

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
