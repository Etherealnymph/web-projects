# InkRun

作者：[Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

中文界面的 Android 文档与代码编辑器。安装包位于 [dist/InkRun-1.0.0.apk](dist/InkRun-1.0.0.apk)，图标源文件位于 [art/inkrun.svg](art/inkrun.svg)。

## 开始使用

- 安装后会打开一份 Python 示例。点右下角的“运行”可验证本地运行环境。
- 点顶部“＋”选择文件类型。选择“自定义”可以输入任意文本文件名和后缀，例如 README、配置.ini 或 notes.log。
- 点文件夹按钮，从系统文件选择器打开文件。长按文件后可多选。左右滑动切换标签栏的可见部分，点右边的数字显示全部标签。
- 点“保存”选择手机中的目录。已关联的文件会写回原位置。需要改名、换目录或转换格式时，在“更多操作”里选择“另存为”。
- 有蓝点的标签仍有未写回原文件的更改。应用在本地记住打开的标签、草稿、选择范围、光标、滚动位置和标准输入。关闭标签时可选择保存或丢弃。卸载或清除应用数据之前，请先保存重要文件。
- 选中文字，打开底部的代码工具，再点“收藏所选代码”。在其他标签的“代码片段”里点片段即可复用。撤销和重做记录只保留在当前编辑会话中。
- 在“更多操作 → 编辑器设置”中调整日间、夜间或跟随系统主题，编辑与界面字号、窗口宽度、缩进、换行、行号与折叠、代码补全和符号栏。窗口宽度指可用屏幕内的工作区最大宽度。

## 编辑与运行

| 文件类型 | 可用功能 |
| --- | --- |
| DOC | 读写 Word 97–2003 二进制文档的正文与段落 |
| DOCX | 读写正文、段落、制表符、加粗、斜体、下划线和文字颜色。设置格式前先选中文字 |
| TXT 和其他文本 | UTF-8、带 BOM 的 UTF-16 LE/BE、GB18030。保留常见换行格式 |
| PY | 本地 Python 3.12.7，提供随包的标准库子集 |
| C、C++ | 本地 Clang，使用 GNU C17 或 GNU C++20 编译到 wasm32-wasi |
| JS、MJS | 本地 JavaScript 片段，支持 console.log、print、stdin、readline() 和顶层 await |
| HTML、HTM、XHTML | 预览当前单页的 HTML、内联 CSS 与脚本。可交给系统支持本地 HTML 的应用打开，点击网页链接可跳转外部浏览器 |
| Java、Kotlin、Rust、SQL、CSS、JSON、Markdown、Shell 等 | 文本编辑与语法高亮。代码中的十六进制颜色值旁会显示色块 |

从手机打开 Word 文档后，首次保存默认另存副本。图片、表格布局、页眉页脚、批注、宏、修订、复杂样式等不会保留。请保留原件。加密文件和任意二进制文件无法作为文本直接编辑。

运行单个代码文件时，点“更多操作 → 运行输入”填写标准输入，每行一项。点击“运行”后，结果和错误会显示在底部。可停止、复制或展开输出。每次运行使用独立环境，无法访问本机项目目录、原生系统接口和另一个标签的文件，也不安装第三方包。建议只运行可信代码。首次使用编译器时需要等待加载。大程序可能受内存限制。

## 兼容性与数据

最低安装版本为 Android 8.0。需要可用且较新的 Android System WebView，建议使用 113 或更新版本。应用未申请网络和全盘文件读写权限。应用内网页预览不联网，打开外部网页后由浏览器负责联网。交给外部应用的是临时只读 HTML 副本。

同时最多保留 24 个标签，一次从选择器读取的文件合计最多 16 MiB。单个文件上限为 8 MiB，正文上限为 2,097,152 个字符。一次运行代码上限为 524,288 个字符，超时 90 秒，显示输出约 128 Ki 字符。正文特别长或格式非常复杂时建议分文件编辑。

## 从源码构建

在 Windows PowerShell 或 PowerShell 7 中进入本目录。需要 JDK 17、Android SDK 平台 34 与 Build Tools 34.0.0、Node.js 22 或更新版本、npm 和 Python 3。设置 JAVA_HOME 和 ANDROID_HOME 指向本机工具。首次构建会根据 package-lock.json 获取依赖。

    .\scripts\build.ps1

首次构建会创建应用专用签名，使用当前 Windows 用户的 DPAPI 保护，保存在本机 .signing 文件夹中。保留该文件夹和对应的 Windows 用户环境才能继续签发可覆盖安装的更新。签名材料不会打入源代码压缩包。使用 -Unsigned 可只生成未签名安装包，便于接入其他签名流程。

    node tests/formats.mjs
    python tests/worker.py
    python tests/screen.py
    python tests/interactions.py
    python tests/repeat.py

浏览器测试需安装本机 Chrome、Python 的 playwright 与 python-docx。测试页只在本机回环地址临时提供。图标已预生成，需要重新栅格化时另安装 Pillow 和 NumPy，再运行 python scripts/icon.py。

Android 端使用[系统文档选择器](https://developer.android.com/training/data-storage/shared/documents-files)。解释器与编译器来自 [Pyodide](https://pyodide.org/en/stable/usage/downloading-and-deploying.html) 和 [clang-wasm](https://github.com/live-codes/clang-wasm)。DOC 读写参考 [Microsoft Word 二进制文档规范](https://learn.microsoft.com/en-us/openspecs/office_file_formats/ms-doc/01d5d8c4-cf9c-4ef9-80fd-439e763cfe01)。应用内“使用说明与许可”列出了第三方组件与开源许可。
