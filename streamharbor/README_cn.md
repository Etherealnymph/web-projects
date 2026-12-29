<a name="top"></a>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#streamharbor"><img src="assets/mark.svg" alt="StreamHarbor" width="106"></a>
</p>

<h1 align="center">StreamHarbor</h1>

<p align="center">
  <strong>在电脑和手机上整理可下载的视频与播放列表。</strong>
</p>

<p align="center">
  <a href="README_cn.md"><img src="../.github/readme/cn-on.svg" alt="简体中文"></a> &nbsp; <a href="README_en.md"><img src="../.github/readme/en-off.svg" alt="English"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#streamharbor"><img src="../.github/readme/download-cn.svg" alt="下载中心"></a>
</p>

<p align="center">
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#streamharbor"><img src="https://img.shields.io/badge/%E5%8F%91%E5%B8%83%E7%89%88-v1.0.3-296bd7" alt="1.0.3"></a>
  <a href="https://github.com/Etherealnymph/web-projects"><img src="https://img.shields.io/github/stars/Etherealnymph/web-projects?style=flat" alt="GitHub Stars"></a>
  <a href="https://github.com/Etherealnymph/web-projects/releases"><img src="https://img.shields.io/github/downloads/Etherealnymph/web-projects/total?color=13866f" alt="主站 Releases 总下载量"></a>
  <a href="https://etherealnymph.github.io/web-projects/portal/downloads.html#streamharbor"><img src="https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Win%20%2B%20Android-067998" alt="Win + Android"></a>
  <a href="#license"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF-%E8%A7%81%E8%AF%B4%E6%98%8E-8653a4" alt="见说明"></a>
</p>

<div align="center">

[本仓目录](../README_CN.md) &nbsp;·&nbsp; [下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html) &nbsp;·&nbsp; [工程文件](https://github.com/Etherealnymph/web-projects/tree/main/streamharbor) &nbsp;·&nbsp; [下载文件](#packages) &nbsp;·&nbsp; [子项目](#children) · [⭐ Star](#stars)

</div>

<a name="packages"></a>

## 下载

[APK](https://etherealnymph.github.io/web-projects/portal/assets/downloads/StreamHarbor-1.0.3.apk) · [ZIP](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/StreamHarbor-1.0.3-Windows-Android.zip)

[ZIP SHA-256](https://etherealnymph.github.io/web-projects/tools/SHA256SUMS) · [APK / MSI SHA-256](https://etherealnymph.github.io/web-projects/portal/assets/downloads/SHA256SUMS)

## 从这里开始

用自己发布或获准下载的视频检查标题、格式和保存目录。支持 Windows x64 和 Android 10 及以上版本。

[原项目说明](#reference)

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **StreamHarbor 共享组件** | 查阅移动端和桌面端复用的数据传输和链接处理代码。 | [中文](common/README_cn.md) · [EN](common/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/streamharbor/common) |
| **StreamHarbor · Windows 端** | 在电脑和手机上整理可下载的视频与播放列表。 本目录保存平台入口和相关资源。 | [中文](windows/README_cn.md) · [EN](windows/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/streamharbor/windows) |
| **StreamHarbor · 工程工具<br>`tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/streamharbor/tools) |
| **StreamHarbor · Android 端** | 在电脑和手机上整理可下载的视频与播放列表。 本目录保存平台入口和相关资源。 | [中文](android/README_cn.md) · [EN](android/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/streamharbor/android/AndroidManifest.xml) |
| **StreamHarbor · 验证与回归<br>`tests`** | 按文件名查找界面、交互或数据验证用例，结合所属工程的运行说明查看测试前提。 | [中文](tests/README_cn.md) · [EN](tests/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/blob/main/streamharbor/tests/AndroidManifest.xml) |

<a name="reference"></a>

<details>
<summary>工程详解与使用记录</summary>

1.0.3 于 2026-12-26 发布。Windows 和 Android 共用版本与更新日期。设置窗口跟随当前显示器居中，小屏或大字号下可以滚动。

作者：[Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

Windows x64 和 Android 10+ 的本地网页视频下载工具。两个客户端共用网络传输、链接处理、播放列表及哔哩哔哩公开播放信息解析代码。中文使用步骤及兼容范围见 [使用说明](docs/使用说明.txt)。

## 软件更新

在设置中点「检查更新」。Android 版会读取发布清单，确认下载后检查文件、签名、包名和版本，再打开系统安装面板。也可以用「选择本地 APK」导入已下载的包。首次更新时按系统提示允许此来源安装应用。先保存手头的工作，无需卸载旧版。更新不会上传个人数据。

## 开始

- Windows 10 / 11 请完整解压，双击 `Windows/StreamHarbor.exe`。启动器使用随附的 Java 运行环境。
- Android 请安装 `Android/StreamHarbor.apk`，也可以直接从分享菜单传入网址。首次请求通知权限时可自行选择。
- 点击“设置”更改保存位置、主题、字号和默认窗口大小。Android 使用系统目录授权和内容宽度选项。
- 支持公开的视频元素和元数据、媒体直链、未加密的普通 HLS 点播，以及哔哩哔哩普通投稿公开提供的单段 MP4 或分离音视频。仅下载有权保存的内容。

## 工程结构

| 位置 | 用途 |
| --- | --- |
| [common](common) | 解析器、传输、重定向及格式检查、进度和取消 |
| [windows](windows) | Swing / FlatLaf、文件提交、配置、MP4 合并及 Windows 启动器 |
| [android](android) | 原生界面、分享入口、后台服务、系统文件选择器和媒体合并 |
| [assets](assets) | 本项目图标的 SVG、透明 PNG 和多分辨率 ICO |
| [tests](tests) | 本地测试素材生成、内容解析、桌面集成和 Android 仪器测试 |
| [tools](tools) | 依赖校验、构建、图标和打包脚本 |
| [docs](docs) | 用户说明与第三方许可 |

## 构建与校验

从本目录使用 Windows x64、Python 3.10 或更新版本和系统的 .NET Framework 4.x C# 编译器。首次准备依赖会从 Eclipse Temurin、Google Android 仓库及 Maven Central 下载 [固定版本](tools/dependencies.json) 并检查 SHA-256。下载、工具链和临时文件均位于工程内。

```powershell
python tools/prepare.py
python tools/build.py
python tools/package.py
python tools/package.py release/StreamHarbor-1.0.3-Windows-Android.zip
```

- 只更新一个平台时可执行 `python tools/build.py windows` 或 `python tools/build.py android`。发布前仍需运行打包命令。
- 离线且已有依赖缓存时，执行 `python tools/prepare.py --offline`。使用 `--refresh` 可重新解压校验过的依赖。
- 构建工具输出 `release/StreamHarbor/`、`release/StreamHarbor.apk` 和双平台 ZIP。压缩包仅收录分发文件，并包含逐文件哈希清单。
- 首次构建时生成本地 Android 签名文件。保留私有的 `.signing/` 和原 Windows 账户的 DPAPI 环境，日后升级必须使用同一签名。不要发送、提交或打包该目录。若更换设备，请提前安全迁移签名凭据。
- 重绘图标时才需要 Pillow 和 NumPy。执行 `python tools/icon.py`。可以通过环境变量 `ICON_REF` 指定本地图标参照目录，预览输出到 `.work/icons.png`。

## 测试

先完成构建，准备 FFmpeg，放在 PATH 或工程的 `.work/media/` 内。以下测试使用本机回环连接和自行生成的 4 秒测试图与音调，不需要登录任何网站。

```powershell
python tests/fixtures.py
python tests/core.py
python tests/desktop.py
```

桌面测试直接运行发布目录内的 JVM 和应用 JAR。检查中文目录、同名文件、设置持久化、历史记录、深浅主题和字号。核心测试覆盖网页、分 P、播放器 URL、DASH 合并、两种 HLS、无效媒体、加密拒绝和取消。

Android 测试需要 adb 和一台专用测试设备。在一个终端运行 `python tests/fixtures.py --serve`，在另一终端设置 `ANDROID_SERIAL` 为目标设备编号，再执行以下命令。测试程序单独签名打包，只用于测试，不进入发布包。

```powershell
python tests/android.py
adb -s $env:ANDROID_SERIAL reverse tcp:18742 tcp:18742
adb -s $env:ANDROID_SERIAL install -r release/StreamHarbor.apk
adb -s $env:ANDROID_SERIAL install -r .work/DeviceTest.apk
adb -s $env:ANDROID_SERIAL shell am instrument -w app.streamharbor.tests/harbor.DeviceTest
adb -s $env:ANDROID_SERIAL reverse --remove tcp:18742
```

看到 `INSTRUMENTATION_RESULT: result=ok` 即表示分离音视频合并和两个 HLS 示例通过设备端的音视频轨道检查。结束后关闭测试 HTTP 服务。

## 验证范围

Windows 和 Android 15 模拟器均从 [MDN 视频示例页](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video) 解析出了 WebM 与 MP4，分别下载并解码了 MP4 和 WebM。Android 已验证通知、分享、默认目录、自选目录与重启后写入。B 站的公开播放数据结构以本地样例验证，当前网络访问实际投稿时返回 HTTP 412，未完成 B 站实网下载。软件不读取浏览器登录信息，不执行网页脚本，不解密受保护的播放列表。

Android 存储行为参见 [系统文档选择器](https://developer.android.com/training/data-storage/shared/documents-files)。后台任务受 [系统数据同步服务时限](https://developer.android.com/develop/background-work/services/fgs/timeout) 影响。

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
